const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const router = express.Router();

const Customer = require('../model/Model');
const Employee = require('../model/employeeSchema');
const Maintenance = require('../model/maintenanceSchema');
const Project = require('../model/projectSchema');
const Quotation = require('../model/quotationSchema');
const Invoice = require('../model/invoiceSchema');
const DeliveryNote = require('../model/deliveryNoteSchema');
const Notification = require('../model/notificationSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const { sendZaynMessage, normalizePhoneNumber } = require('../services/cloudWhatsAppService');
const {
  DEFAULT_TENANT_ID,
  normalizeTenantId,
  getCurrentTenantId,
  runWithTenant,
  emitToTenant,
} = require('../utils/tenantContext');

/**
 * Rule 228: Zayn AI Bridge is locked exclusively to the primary Global Gate SARL tenant (`global-gate-sarl`).
 * Any request carrying or resolving to a different tenantId is immediately rejected with HTTP 403.
 */
function enforceZaynPrimaryTenant(req, res, next) {
  const candidates = [
    req.headers?.['x-tenant-id'],
    req.query?.tenantId,
    req.body?.tenantId,
    req.tenantId,
    req.user?.tenantId,
  ].filter((v) => v !== undefined && v !== null && String(v).trim() !== '');

  for (const raw of candidates) {
    if (normalizeTenantId(raw) !== DEFAULT_TENANT_ID) {
      return res.status(403).json({
        success: false,
        code: 'ZAYN_PRIMARY_TENANT_ONLY',
        error: `Forbidden: Zayn AI integration is restricted exclusively to ${DEFAULT_TENANT_ID}.`,
      });
    }
  }

  const activeCtxTenant = getCurrentTenantId();
  if (activeCtxTenant && normalizeTenantId(activeCtxTenant) !== DEFAULT_TENANT_ID) {
    return res.status(403).json({
      success: false,
      code: 'ZAYN_PRIMARY_TENANT_ONLY',
      error: `Forbidden: Zayn AI integration is restricted exclusively to ${DEFAULT_TENANT_ID}.`,
    });
  }

  req.tenantId = DEFAULT_TENANT_ID;
  return runWithTenant({ tenantId: DEFAULT_TENANT_ID, isSuperAdmin: false, bypassTenant: false }, () => next());
}

router.use(enforceZaynPrimaryTenant);

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function verifyZaynSecret(req, res, next) {
  const expected = process.env.ZAYN_WEBHOOK_SECRET;
  if (!expected) {
    return res.status(503).json({ success: false, error: 'ZAYN_WEBHOOK_SECRET is not configured on server.' });
  }
  const provided = req.headers['x-gg-webhook-secret'];
  if (!provided || !safeEqual(provided, expected)) {
    return res.status(401).json({ success: false, error: 'Unauthorized: invalid X-GG-Webhook-Secret.' });
  }
  return next();
}

function phoneMatches(storedRaw, targetDigits) {
  if (!storedRaw || !targetDigits) return false;
  const tokens = String(storedRaw).split(/[,;/|]+/).map(t => normalizePhoneNumber(t)).filter(Boolean);
  return tokens.some(tok => tok === targetDigits);
}

function buildLast9Regex(targetDigits) {
  const last9 = String(targetDigits || '').slice(-9);
  if (last9.length < 9) return null;
  return new RegExp(last9.split('').join('[^0-9]*'));
}

function buildClientMatchFilter(cust) {
  const idStr = String(cust._id);
  const custKey = String(cust.Customer || '').trim();
  const custFull = String(cust.customerFullName || '').trim();
  const placeholders = new Set(['na', 'n/a', 'none', 'null', 'undefined', 'individual', 'unknown', '-', '.']);

  const orClauses = [
    { 'customerName._id': idStr },
    { 'customerName.id': idStr },
    { customerId: idStr },
    { customerName: idStr }
  ];
  if (mongoose.Types.ObjectId.isValid(idStr)) {
    const objId = new mongoose.Types.ObjectId(idStr);
    orClauses.push({ 'customerName._id': objId });
    orClauses.push({ 'customerName.id': objId });
    orClauses.push({ customerId: objId });
  }

  // Legacy name fallback ONLY when document has no customerName._id
  const legacyMatches = [];
  if (custKey && custKey.length >= 2 && !placeholders.has(custKey.toLowerCase())) {
    const exactKey = new RegExp(`^${escapeRegex(custKey)}$`, 'i');
    legacyMatches.push({ 'customerName.Customer': exactKey });
    legacyMatches.push({ 'customerName.customerName': exactKey });
    legacyMatches.push({ customerName: exactKey });
  }
  if (custFull && custFull.length >= 2 && !placeholders.has(custFull.toLowerCase())) {
    const exactFull = new RegExp(`^${escapeRegex(custFull)}$`, 'i');
    legacyMatches.push({ 'customerName.customerName': exactFull });
  }
  if (legacyMatches.length > 0) {
    orClauses.push({
      $and: [
        { $or: [{ 'customerName._id': { $exists: false } }, { 'customerName._id': null }, { 'customerName._id': '' }] },
        { $or: legacyMatches }
      ]
    });
  }
  return { $or: orClauses };
}

function sanitizeMaintenanceForTechnician(m) {
  const rawCust = m.customerName;
  const customerName = typeof rawCust === 'string'
    ? rawCust
    : (rawCust?.Customer || rawCust?.customerName || rawCust?.companyName || '');

  return {
    serviceNumber: m.serviceNumber,
    serviceName: m.serviceName,
    serviceDate: m.serviceDate,
    visitDate: m.visitDate,
    status: m.status,
    customerName,
    itemDescriptionInfo: m.itemDescriptionInfo || '',
    brand: m.brand || '',
    model: m.model || '',
    serialNo: m.serialNo || '',
    warranty: m.warranty || '',
    defectDescription: m.defectDescription || '',
    action: m.action || '',
    items: Array.isArray(m.items)
      ? m.items.map(i => ({
          name: typeof i?.itemName === 'string'
            ? i.itemName
            : (i?.itemName?.itemName || i?.name || ''),
          qty: Number(i?.qty ?? i?.quantity ?? i?.itemQty ?? 0)
        }))
      : []
  };
}

function sanitizeProjectForZayn(p) {
  const rawCust = p.customerName;
  const customerName = typeof rawCust === 'string'
    ? rawCust
    : (rawCust?.Customer || rawCust?.customerName || rawCust?.companyName || '');

  const assignedTechnicians = Array.isArray(p.assignedTechnicians)
    ? p.assignedTechnicians
        .filter((t) => t && (t.employeeId || t.employeeName))
        .map((t) => ({
          employeeId: String(t.employeeId || '').trim(),
          employeeName: String(t.employeeName || '').trim()
        }))
    : [];

  return {
    projectId: String(p._id || ''),
    projectNumber: p.projectNumber,
    projectCode: p.projectNumber != null ? `P-${String(p.projectNumber).padStart(6, '0')}` : '',
    projectName: p.projectName || '',
    status: p.status || '',
    customerName,
    visitDate: p.visitDate || null,
    startDate: p.startDate || null,
    description: p.description || '',
    branchId: p.branchId || 'HQ',
    assignedTechnicians
  };
}

// 1. Send approved reply or official PDF out via +243 827 722 222
router.post('/send-message', verifyZaynSecret, async (req, res) => {
  try {
    const { toPhone, text, pdfBase64, fileName, mediaBase64, mimeType, caption } = req.body || {};
    if (!toPhone) {
      return res.status(400).json({ success: false, error: 'toPhone is required.' });
    }
    const result = await sendZaynMessage({ toPhone, text, pdfBase64, fileName, mediaBase64, mimeType, caption });
    return res.json(result);
  } catch (err) {
    console.error('[ZaynBridge] send-message error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Strict Sender-Phone Identity & Zero-Leak ERP Lookup
router.get('/verify-sender', verifyZaynSecret, async (req, res) => {
  try {
    const targetDigits = normalizePhoneNumber(req.query.phone);
    if (!targetDigits || targetDigits.length < 9) {
      return res.json({ role: 'UNREGISTERED', registered: false, phone: '' });
    }

    const last9Regex = buildLast9Regex(targetDigits);

    // A. Check Employees FIRST (strict EMPLOYED status lock)
    const candidateEmployees = await Employee.find({
      employeePhone: { $regex: last9Regex }
    }).lean();

    const matchedEmployee = candidateEmployees.find(e => phoneMatches(e.employeePhone, targetDigits));
    if (matchedEmployee) {
      const empStatus = String(matchedEmployee.status || '').trim().toUpperCase();
      if (empStatus !== 'EMPLOYED') {
        return res.json({
          role: 'FORMER_EMPLOYEE',
          registered: false,
          access: 'DENIED',
          phone: targetDigits
        });
      }

      const roleText = `${matchedEmployee.employeeRole || ''} ${matchedEmployee.department || ''}`;
      const isTechnician = /tech|maint/i.test(roleText);

      let maintenanceOrders = [];
      let assignedProjects = [];
      if (isTechnician) {
        const techMatchers = [];
        const projTechMatchers = [];
        if (matchedEmployee.employeeName) {
          const exactNameRegex = new RegExp(`^${escapeRegex(matchedEmployee.employeeName.trim())}$`, 'i');
          techMatchers.push({ technicianAssign: exactNameRegex });
          projTechMatchers.push({ 'assignedTechnicians.employeeName': exactNameRegex });
        }
        if (matchedEmployee.employeeId) {
          const exactEmpIdRegex = new RegExp(`^${escapeRegex(matchedEmployee.employeeId.trim())}$`, 'i');
          techMatchers.push({ technicianAssign: exactEmpIdRegex });
          projTechMatchers.push({ 'assignedTechnicians.employeeId': String(matchedEmployee.employeeId).trim() });
        }
        if (matchedEmployee._id) {
          projTechMatchers.push({ 'assignedTechnicians.employeeId': String(matchedEmployee._id) });
        }
        if (techMatchers.length > 0) {
          const orders = await Maintenance.find({
            $or: techMatchers,
            status: { $regex: /^(open|pending)$/i }
          }).sort({ serviceDate: -1 }).lean();

          maintenanceOrders = orders.map(sanitizeMaintenanceForTechnician);
        }
        if (projTechMatchers.length > 0) {
          const projs = await Project.find({
            $or: projTechMatchers,
            status: { $regex: /^(on-going|ongoing|pending)$/i }
          })
            .select('_id projectNumber projectName status customerName visitDate startDate description branchId assignedTechnicians')
            .sort({ projectNumber: -1 })
            .lean();

          assignedProjects = projs.map(sanitizeProjectForZayn);
        }
      }

      return res.json({
        role: 'EMPLOYEE',
        registered: true,
        phone: targetDigits,
        employeeId: matchedEmployee.employeeId || String(matchedEmployee._id),
        employeeName: matchedEmployee.employeeName,
        employeeRole: matchedEmployee.employeeRole,
        department: matchedEmployee.department,
        status: matchedEmployee.status,
        isTechnician,
        maintenanceOrders,
        assignedProjects
      });
    }

    // B. Check Customers (customerCompanyPhone or customerPhone)
    const candidateCustomers = await Customer.find({
      $or: [
        { customerCompanyPhone: { $regex: last9Regex } },
        { customerPhone: { $regex: last9Regex } }
      ]
    }).lean();

    const matchedCustomer = candidateCustomers.find(c =>
      phoneMatches(c.customerCompanyPhone, targetDigits) || phoneMatches(c.customerPhone, targetDigits)
    );

    if (matchedCustomer) {
      const clientFilter = buildClientMatchFilter(matchedCustomer);

      const [quotations, invoices, deliveryNotes, maintenance] = await Promise.all([
        Quotation.find({
          ...clientFilter,
          status: { $in: ['Sent', 'SENT', 'Converted', 'CONVERTED'] }
        })
          .select('quotationNumber quotationName estimateNumber estimateName quotationDate quotationSubject estimateSubject status totalInvoice total balanceDue CheckTvA tax')
          .sort({ quotationDate: -1 })
          .lean(),
        Invoice.find({
          ...clientFilter,
          status: { $in: ['Sent', 'SENT', 'Partially-Paid', 'PARTIALLY-PAID', 'Converted', 'CONVERTED'] }
        })
          .select('invoiceNumber invoiceName invoiceDate invoiceDueDate invoiceSubject status totalInvoice total balanceDue CheckTvA tax ReferenceName')
          .sort({ invoiceDate: -1 })
          .lean(),
        DeliveryNote.find({
          ...clientFilter,
          status: { $in: ['Delivered', 'DELIVERED'] }
        })
          .select('deliveryNumber deliveryName deliveryDate reason reference status deliveryAddress')
          .sort({ deliveryDate: -1 })
          .lean(),
        Maintenance.find({
          ...clientFilter,
          status: { $in: ['Open', 'OPEN', 'Pending', 'PENDING', 'Close', 'CLOSE', 'CLOSED', 'Converted', 'CONVERTED', 'Reschedule', 'RESCHEDULE', 'Cancel', 'CANCEL'] }
        })
          .select('serviceNumber serviceName serviceDate visitDate status itemDescriptionInfo defectDescription Converted ReferenceName')
          .sort({ serviceDate: -1 })
          .lean()
      ]);

      const sanitizedMaintenance = await Promise.all(
        maintenance.map(async (m) => {
          const entry = {
            serviceNumber: m.serviceNumber,
            serviceName: m.serviceName,
            serviceDate: m.serviceDate,
            visitDate: m.visitDate,
            status: m.status,
            itemDescriptionInfo: m.itemDescriptionInfo || '',
            defectDescription: m.defectDescription || ''
          };
          if (String(m.status || '').trim().toUpperCase() === 'CONVERTED' || m.Converted === true) {
            const linkedInv = invoices.find(inv =>
              (inv.ReferenceName && (String(inv.ReferenceName) === String(m._id) || String(inv.ReferenceName) === String(m.serviceName)))
            ) || await Invoice.findOne({
              ...clientFilter,
              $or: [
                { ReferenceName: String(m._id) },
                { ReferenceName: String(m.serviceName || '') }
              ]
            }).select('invoiceNumber invoiceName status').lean();

            if (linkedInv) {
              entry.linkedInvoice = {
                invoiceNumber: linkedInv.invoiceNumber,
                invoiceName: linkedInv.invoiceName,
                status: linkedInv.status
              };
            }
          }
          return entry;
        })
      );

      return res.json({
        role: 'CLIENT',
        registered: true,
        phone: targetDigits,
        clientId: String(matchedCustomer._id),
        registeredClientName: matchedCustomer.customerFullName || matchedCustomer.companyName || matchedCustomer.Customer || '',
        quotations,
        invoices: invoices.map(({ ReferenceName, ...inv }) => inv),
        deliveryNotes,
        maintenanceOrders: sanitizedMaintenance
      });
    }

    // C. Unregistered
    return res.json({ role: 'UNREGISTERED', registered: false, phone: targetDigits });
  } catch (err) {
    console.error('[ZaynBridge] verify-sender error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Technician Maintenance Update & Closure Endpoint
router.post('/maintenance-update', verifyZaynSecret, async (req, res) => {
  try {
    const {
      employeeId,
      phone,
      maintenanceId,
      serviceNumber,
      serviceName,
      status,
      actionTaken,
      note,
      beforePhotos = [],
      afterPhotos = []
    } = req.body || {};

    // Verify technician is still EMPLOYED
    let emp = null;
    if (employeeId) {
      emp = await Employee.findOne({
        $or: [
          ...(toSafeObjectId(employeeId) ? [{ _id: toSafeObjectId(employeeId) }] : []),
          { employeeId: String(employeeId).trim() }
        ]
      }).lean();
    } else if (phone) {
      const targetDigits = normalizePhoneNumber(phone);
      const last9Regex = buildLast9Regex(targetDigits);
      if (last9Regex) {
        const candidates = await Employee.find({ employeePhone: { $regex: last9Regex } }).lean();
        emp = candidates.find(e => phoneMatches(e.employeePhone, targetDigits)) || null;
      }
    }

    if (!emp || String(emp.status || '').trim().toUpperCase() !== 'EMPLOYED') {
      return res.status(403).json({ success: false, error: 'Access denied: employee is not EMPLOYED.' });
    }

    const isTechnician = /tech|maint/i.test(`${emp.employeeRole || ''} ${emp.department || ''}`);
    if (!isTechnician) {
      return res.status(403).json({ success: false, error: 'Access denied: employee is not a technician.' });
    }

    // Locate Maintenance Order
    const safeMaintId = toSafeObjectId(maintenanceId);
    const maintQuery = safeMaintId
      ? { _id: safeMaintId }
      : serviceName
        ? { serviceName: String(serviceName).trim() }
        : serviceNumber !== undefined
          ? { serviceNumber: Number(serviceNumber) }
          : null;

    if (!maintQuery) {
      return res.status(400).json({ success: false, error: 'maintenanceId, serviceName, or serviceNumber is required.' });
    }

    const order = await Maintenance.findOne(maintQuery);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Maintenance order not found.' });
    }

    // Verify assignment & Open/Pending status
    const assigned = String(order.technicianAssign || '').trim().toLowerCase();
    const matchesTech = assigned && (
      assigned === String(emp.employeeName || '').trim().toLowerCase() ||
      (emp.employeeId && assigned === String(emp.employeeId).trim().toLowerCase())
    );
    if (!matchesTech) {
      return res.status(403).json({ success: false, error: 'Maintenance order is not assigned to this technician.' });
    }

    if (!/^(open|pending)$/i.test(String(order.status || '').trim())) {
      return res.status(409).json({ success: false, error: `Cannot update maintenance order with status '${order.status}'.` });
    }

    const updateFields = {};
    if (status) {
      const upper = String(status).trim().toUpperCase();
      if (!['OPEN', 'PENDING', 'CLOSE', 'CLOSED', 'RESCHEDULE'].includes(upper)) {
        return res.status(400).json({ success: false, error: `Unsupported target status '${status}'.` });
      }
      updateFields.status = upper === 'CLOSED' ? 'Close' : status;
    }
    if (actionTaken !== undefined) {
      updateFields.actionTaken = String(actionTaken).trim();
    }

    const photoLines = [];
    if (Array.isArray(beforePhotos) && beforePhotos.length > 0) {
      photoLines.push(`Before Photos: ${beforePhotos.join(', ')}`);
    }
    if (Array.isArray(afterPhotos) && afterPhotos.length > 0) {
      photoLines.push(`After Photos: ${afterPhotos.join(', ')}`);
    }
    if (note !== undefined || photoLines.length > 0) {
      const parts = [];
      if (note && String(note).trim()) parts.push(String(note).trim());
      if (photoLines.length > 0) parts.push(photoLines.join(' | '));
      updateFields.note = parts.join('\n');
    }

    const updatedOrder = await Maintenance.findByIdAndUpdate(
      order._id,
      { $set: updateFields },
      { new: true }
    ).lean();

    // Log internal notification for Branch Manager (Junior)
    const notif = await Notification.create({
      idInfo: String(updatedOrder._id),
      person: `${emp.employeeName} (Tech WhatsApp Update)`,
      reason: `Technician ${emp.employeeName} updated Maintenance ${updatedOrder.serviceName} (#${updatedOrder.serviceNumber}) to ${updatedOrder.status} via Zayn Bridge`,
      branchId: updatedOrder.branchId || emp.branchId || 'HQ'
    });

    const io = req.io || req.app?.get('io');
    if (io) {
      emitToTenant(io, DEFAULT_TENANT_ID, 'newNotification', notif);
    }

    return res.json({
      success: true,
      order: sanitizeMaintenanceForTechnician(updatedOrder),
      notificationId: String(notif._id)
    });
  } catch (err) {
    console.error('[ZaynBridge] maintenance-update error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 4. List Projects with Assigned Technicians (Global Gate SARL only via enforceZaynPrimaryTenant)
router.get('/projects', verifyZaynSecret, async (req, res) => {
  try {
    const { employeeId, employeeName, status } = req.query || {};
    const filter = {};

    if (status && String(status).trim().toUpperCase() !== 'ALL') {
      filter.status = new RegExp(`^${escapeRegex(String(status).trim())}$`, 'i');
    } else {
      filter.status = { $regex: /^(on-going|ongoing|pending)$/i };
    }

    const techOr = [];
    if (employeeId && String(employeeId).trim()) {
      techOr.push({ 'assignedTechnicians.employeeId': String(employeeId).trim() });
    }
    if (employeeName && String(employeeName).trim()) {
      techOr.push({ 'assignedTechnicians.employeeName': new RegExp(`^${escapeRegex(String(employeeName).trim())}$`, 'i') });
    }
    if (techOr.length > 0) {
      filter.$or = techOr;
    }

    const projects = await Project.find(filter)
      .select('_id projectNumber projectName status customerName visitDate startDate description branchId assignedTechnicians')
      .sort({ projectNumber: -1 })
      .limit(200)
      .lean();

    return res.json({
      success: true,
      count: projects.length,
      projects: projects.map(sanitizeProjectForZayn)
    });
  } catch (err) {
    console.error('[ZaynBridge] projects error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.enforceZaynPrimaryTenant = enforceZaynPrimaryTenant;
module.exports = router;
