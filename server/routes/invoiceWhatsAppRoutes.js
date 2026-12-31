const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const axios = require('axios');
const InvoiceWhatsAppTemplate = require('../model/invoiceWhatsAppTemplateSchema');
const InvoiceWhatsAppHistory = require('../model/invoiceWhatsAppHistorySchema');
const GrantAccess = require('../model/grantAccessSchema');
const cloudWhatsAppService = require('../services/cloudWhatsAppService');
const { isValidObjectId } = require('../utils/objectIdUtils');
const { DEFAULT_TENANT_ID } = require('../utils/tenantContext');
const { resolveTenantIntegrations } = require('../model/socialIntegrationSchema');
const CompanyProfile = require('../model/companyProfileSchema');

function isDefaultTenantReq(req) {
  return String(req?.tenantId || DEFAULT_TENANT_ID).trim().toLowerCase() === DEFAULT_TENANT_ID;
}

function buildWaMeFallbackLinks(items = [], docType = 'invoice', templateMessage = '', phoneOverrides = {}) {
  return (Array.isArray(items) ? items : []).map((doc) => {
    const id = String(doc?._id || doc?.id || '').trim();
    const rawPhone =
      (id && phoneOverrides && phoneOverrides[id]) ||
      doc?.customerPhone ||
      doc?.customerName?.customerPhone ||
      doc?.customerName?.customerCompanyPhone ||
      '';
    const digits = String(rawPhone || '').replace(/[^\d]/g, '');
    const clientName =
      doc?.customerName?.Customer ||
      doc?.customerName?.customerName ||
      doc?.customerName?.companyName ||
      (typeof doc?.customerName === 'string' ? doc.customerName : '') ||
      'Valued Client';
    const docNum =
      docType === 'quotation'
        ? `Q-${String(doc?.estimateNumber || '').padStart(6, '0')}`
        : docType === 'payment'
        ? `PAY-${String(doc?.paymentNumber || '').padStart(6, '0')}`
        : `INV-${String(doc?.invoiceNumber || '').padStart(6, '0')}`;
    const text = `${templateMessage}\n\nRef: ${docNum} — ${clientName}`.trim();
    return {
      id,
      docNumber: docNum,
      clientName,
      phone: rawPhone,
      status: digits ? 'wa_me_ready' : 'missing_phone',
      waMeUrl: digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : '',
    };
  });
}

async function resolveDefaultTemplateForTenant(req, docType, ggDefault) {
  if (isDefaultTenantReq(req)) return ggDefault;
  try {
    const prof = await CompanyProfile.findOne({}).select('companyName').lean();
    const name = String(prof?.companyName || 'Our Company').trim();
    if (docType === 'payment') {
      return `Dear Valued Client,\nThank you for your payment! Please find attached your official Payment Receipt from ${name}.\nWe truly appreciate your business.`;
    }
    if (docType === 'quotation') {
      return `Dear Valued Client,\nPlease find attached your official Quotation from ${name}.\nFeel free to reply to this message if you have any questions.`;
    }
    return `Dear Valued Client,\nPlease find attached your official Invoice from ${name}.\nThank you for your business.`;
  } catch (_) {
    return ggDefault.replace(/Global Gate General Services SARL/gi, 'Our Company');
  }
}

/**
 * Rule 206: Hydrates authoritative document fields, full Customer billing address/city/type,
 * and catalog Item `unit`s from MongoDB before generating Invoice, Quotation, or Payment WhatsApp PDFs.
 */
async function hydrateDocumentsForWhatsApp(docs, docType = 'invoice') {
  if (!Array.isArray(docs) || docs.length === 0) return docs;
  try {
    const itemSchema = require('../model/itemSchema');
    const customerSchema = require('../model/Model');

    const ids = docs
      .map((d) => String(d?._id || d?.id || '').trim())
      .filter((id) => isValidObjectId(id));

    // 1. Hydrate full parent document (Invoice, Quotation, or Payment) when client sent summary payload
    if (ids.length > 0 && (docType === 'invoice' || docType === 'quotation' || docType === 'payment')) {
      const ParentModel = docType === 'quotation'
        ? require('../model/estimationSchema')
        : (docType === 'payment' ? require('../model/paymentSchema') : require('../model/invoiceSchema'));
      const dbDocs = await ParentModel.find({ _id: { $in: ids } }).lean();
      const dbMap = new Map(dbDocs.map((d) => [String(d._id), d]));
      for (const doc of docs) {
        const dbDoc = dbMap.get(String(doc?._id || doc?.id || '').trim());
        if (!dbDoc) continue;
        if (docType === 'payment') {
          if (!Array.isArray(doc.TotalAmount) || doc.TotalAmount.length === 0) doc.TotalAmount = dbDoc.TotalAmount || [];
          if (!doc.description && dbDoc.description) doc.description = dbDoc.description;
          if (!doc.modes && dbDoc.modes) doc.modes = dbDoc.modes;
          if (!doc.reason && dbDoc.reason) doc.reason = dbDoc.reason;
          if (!doc.status && dbDoc.status) doc.status = dbDoc.status;
          if (doc.AmountPaidFC === undefined && dbDoc.AmountPaidFC !== undefined) doc.AmountPaidFC = dbDoc.AmountPaidFC;
          if (doc.PaymentReceived === undefined && dbDoc.PaymentReceived !== undefined) doc.PaymentReceived = dbDoc.PaymentReceived;
          if (doc.remaining === undefined && dbDoc.remaining !== undefined) doc.remaining = dbDoc.remaining;
          if (!doc.branchId && dbDoc.branchId) doc.branchId = dbDoc.branchId;
          if (dbDoc.customerName && typeof dbDoc.customerName === 'object') {
            doc.customerName = {
              ...dbDoc.customerName,
              ...(typeof doc.customerName === 'object' ? doc.customerName : {}),
            };
          }
          continue;
        }
        if (!Array.isArray(doc.items) || doc.items.length === 0) doc.items = dbDoc.items || [];
        if (docType === 'invoice') {
          if (!doc.invoiceDefect && dbDoc.invoiceDefect) doc.invoiceDefect = dbDoc.invoiceDefect;
          if (!doc.invoiceSubject && dbDoc.invoiceSubject) doc.invoiceSubject = dbDoc.invoiceSubject;
          if (!doc.actionTaken && dbDoc.actionTaken) doc.actionTaken = dbDoc.actionTaken;
        } else {
          if (!doc.estimateDefect && dbDoc.estimateDefect) doc.estimateDefect = dbDoc.estimateDefect;
          if (!doc.estimateSubject && dbDoc.estimateSubject) doc.estimateSubject = dbDoc.estimateSubject;
          if (!doc.estimateNote && dbDoc.estimateNote) doc.estimateNote = dbDoc.estimateNote;
        }
        if (!doc.branchId && dbDoc.branchId) doc.branchId = dbDoc.branchId;
        if (!doc.noteInfo && dbDoc.noteInfo) doc.noteInfo = dbDoc.noteInfo;
        if (!doc.terms && dbDoc.terms) doc.terms = dbDoc.terms;
        if (!doc.note && dbDoc.note) doc.note = dbDoc.note;
        if (!doc.totalW && dbDoc.totalW) doc.totalW = dbDoc.totalW;
        if (doc.subTotal === undefined && dbDoc.subTotal !== undefined) doc.subTotal = dbDoc.subTotal;
        if (doc.tax === undefined && dbDoc.tax !== undefined) doc.tax = dbDoc.tax;
        if (doc.CheckTvA === undefined && dbDoc.CheckTvA !== undefined) doc.CheckTvA = dbDoc.CheckTvA;
        if (doc.shipping === undefined && dbDoc.shipping !== undefined) doc.shipping = dbDoc.shipping;
        if (doc.adjustmentNumber === undefined && dbDoc.adjustmentNumber !== undefined) doc.adjustmentNumber = dbDoc.adjustmentNumber;
        if (!doc.adjustment && dbDoc.adjustment) doc.adjustment = dbDoc.adjustment;
        if (doc.includeLetter === undefined && dbDoc.includeLetter !== undefined) doc.includeLetter = Boolean(dbDoc.includeLetter);
        if (!doc.attachedLetter && dbDoc.attachedLetter) doc.attachedLetter = dbDoc.attachedLetter;
        if (docType === 'invoice') {
          if (!doc.ReferenceName && dbDoc.ReferenceName) doc.ReferenceName = dbDoc.ReferenceName;
          if (!doc.Position && dbDoc.Position) doc.Position = dbDoc.Position;
          if (doc.includeAssetControl === undefined && dbDoc.includeAssetControl !== undefined) {
            doc.includeAssetControl = Boolean(dbDoc.includeAssetControl);
          }
          if ((!doc.assetControlReport || !Array.isArray(doc.assetControlReport.units) || doc.assetControlReport.units.length === 0) && dbDoc.assetControlReport) {
            doc.assetControlReport = dbDoc.assetControlReport;
          }
        }
        if (dbDoc.customerName && typeof dbDoc.customerName === 'object') {
          doc.customerName = {
            ...dbDoc.customerName,
            ...(typeof doc.customerName === 'object' ? doc.customerName : {}),
          };
        }
      }
    }

    // 1b. Rule 252: For Invoices without an embedded Asset Control Report (and not explicitly unchecked),
    // safely hydrate from linked Maintenance Order so Download PDF & Send by WhatsApp include the schedule.
    if (docType === 'invoice') {
      try {
        const maintenanceSchema = require('../model/maintenanceSchema');
        const { toSafeObjectId } = require('../utils/objectIdUtils');
        for (const doc of docs) {
          if (!doc || doc.includeAssetControl === false) continue;
          const hasEmbeddedUnits = Boolean(
            doc.includeAssetControl &&
            doc.assetControlReport &&
            Array.isArray(doc.assetControlReport.units) &&
            doc.assetControlReport.units.length > 0
          );
          if (hasEmbeddedUnits) continue;

          const invIdStr = String(doc._id || doc.id || '').trim();
          const refStr = String(doc.ReferenceName || '').trim();
          const invNameStr = String(doc.invoiceName || '').trim();
          const maintOr = [];
          if (isValidObjectId(refStr)) maintOr.push({ _id: toSafeObjectId(refStr) });
          if (isValidObjectId(invIdStr)) {
            maintOr.push({ ReferenceName: invIdStr });
            maintOr.push({ ReferenceName: toSafeObjectId(invIdStr) });
          }
          if (invNameStr) maintOr.push({ ReferenceName: invNameStr });
          if (maintOr.length === 0) continue;

          const linkedMaint = await maintenanceSchema
            .findOne({ $or: maintOr, includeAssetControl: true })
            .select('includeAssetControl assetControlReport serviceName serviceNumber visitDate serviceDate technicianAssign')
            .lean();
          if (linkedMaint?.assetControlReport && Array.isArray(linkedMaint.assetControlReport.units) && linkedMaint.assetControlReport.units.length > 0) {
            doc.includeAssetControl = true;
            doc.assetControlReport = linkedMaint.assetControlReport;
            doc._assetControlDefaults = {
              defaultDate: linkedMaint.visitDate || linkedMaint.serviceDate || doc.invoiceDate,
              defaultRefNo: linkedMaint.serviceName || (linkedMaint.serviceNumber ? `M-${String(linkedMaint.serviceNumber).padStart(6, '0')}` : invNameStr),
              defaultTechnician: linkedMaint.technicianAssign || '',
            };
          }
        }
      } catch (assetErr) {
        console.warn('[InvoiceWhatsApp] Asset control hydration skipped:', assetErr.message);
      }
    }

    // 2. Hydrate full Customer billingAddress / billingCity / billingCountry / customerType
    const custIds = Array.from(new Set(
      docs
        .map((d) => String(d?.customerName?._id || d?.customerId || '').trim())
        .filter((id) => isValidObjectId(id))
    ));
    if (custIds.length > 0) {
      const custDocs = await customerSchema
        .find({ _id: { $in: custIds } })
        .select('Customer customerName customerFullName companyName customerType billingAddress billingCity billingCountry')
        .lean();
      const custMap = new Map(custDocs.map((c) => [String(c._id), c]));
      for (const doc of docs) {
        const cid = String(doc?.customerName?._id || doc?.customerId || '').trim();
        const dbCust = custMap.get(cid);
        if (dbCust) {
          doc.customerName = {
            ...(typeof doc.customerName === 'object' ? doc.customerName : { customerName: doc.customerName }),
            Customer: doc.customerName?.Customer || dbCust.Customer || dbCust.customerName,
            companyName: doc.customerName?.companyName || dbCust.companyName,
            customerType: doc.customerName?.customerType || dbCust.customerType,
            billingAddress: doc.customerName?.billingAddress || dbCust.billingAddress,
            billingCity: doc.customerName?.billingCity || dbCust.billingCity,
            billingCountry: doc.customerName?.billingCountry || dbCust.billingCountry,
          };
        }
      }
    }

    // 3. Hydrate catalog Item `unit` (e.g., BOX, EACH, PCS, M) onto every line item
    const itemIds = new Set();
    for (const doc of docs) {
      for (const line of (Array.isArray(doc?.items) ? doc.items : [])) {
        if (line?.unit) continue;
        const iid = String(line?.itemName?._id || (typeof line?.itemName === 'string' ? line.itemName : '') || '').trim();
        if (isValidObjectId(iid)) itemIds.add(iid);
      }
    }
    if (itemIds.size > 0) {
      const catItems = await itemSchema.find({ _id: { $in: Array.from(itemIds) } }).select('unit').lean();
      const unitMap = new Map(catItems.map((it) => [String(it._id), it.unit || '']));
      for (const doc of docs) {
        for (const line of (Array.isArray(doc?.items) ? doc.items : [])) {
          if (line?.unit) continue;
          const iid = String(line?.itemName?._id || (typeof line?.itemName === 'string' ? line.itemName : '') || '').trim();
          const foundUnit = unitMap.get(iid);
          if (foundUnit) line.unit = foundUnit;
        }
      }
    }

    // 4. Hydrate live Company Profile (for clean RCCM / ID NAT / Logo / Bank Details)
    try {
      const companyProfileSchema = require('../model/companyProfileSchema');
      const companyProfile = await companyProfileSchema.findOne({}).lean();
      if (companyProfile) {
        for (const doc of docs) {
          if (!doc._companyProfile) doc._companyProfile = companyProfile;
        }
      }
    } catch (_) {}

    // 5. Hydrate uploaded document attachments (receipt images & attached PDFs) so Download & WhatsApp PDFs include them
    if (ids.length > 0) {
      try {
        const attachmentSchema = require('../model/attachmentSchema');
        const allAtts = await attachmentSchema
          .find({ documentId: { $in: ids } })
          .sort({ createdAt: 1 })
          .lean();
        const attMap = new Map();
        for (const a of allAtts) {
          const key = String(a.documentId || '').trim();
          if (!attMap.has(key)) attMap.set(key, []);
          attMap.get(key).push(a);
        }
        for (const doc of docs) {
          const key = String(doc?._id || doc?.id || '').trim();
          if (attMap.has(key)) {
            doc._attachments = attMap.get(key);
          }
        }
      } catch (_) {}
    }
  } catch (hydrateErr) {
    console.warn(`[WhatsAppHydration:${docType}] Warning:`, hydrateErr.message);
  }
  return docs;
}

async function verifyWhatsAppAccess(req, res, next) {
  try {
    const uName = String(req.user?.employeeName || req.user?.userName || req.body?.sentBy || '').trim();
    if (uName === 'GG') return next();
    const uid = String(req.user?.userId || req.user?.id || '').trim();
    if (!uid && !uName) {
      return res.status(403).json({ success: false, error: 'Permission denied. WhatsApp Dispatch is restricted in Grant Access.' });
    }
    const orQuery = [];
    if (uid) orQuery.push({ userID: uid });
    if (uName) orQuery.push({ employeeName: uName });
    const grant = await GrantAccess.findOne({ $or: orQuery }).sort({ _id: -1 }).lean();
    if (grant && grant.whatsappInvoice === true) {
      return next();
    }
    return res.status(403).json({ success: false, error: 'Permission denied. WhatsApp Dispatch is restricted in Grant Access.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Permission check failed: ' + err.message });
  }
}

const AGENT_DIR = 'C:\\Users\\GG\\fb-whatsapp-agent';
const AGENT_SCRIPT = path.join(AGENT_DIR, 'agent.js');
const AGENT_DAEMON_URL = 'http://127.0.0.1:5055';

// 1. Get WhatsApp Invoice Message Template
router.get('/template', async (req, res) => {
  try {
    const defaultMsg = await resolveDefaultTemplateForTenant(
      req,
      'invoice',
      InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE
    );
    let doc = await InvoiceWhatsAppTemplate.findOne({ key: 'invoice_whatsapp_message' }).lean();
    if (!doc) {
      doc = await InvoiceWhatsAppTemplate.create({
        key: 'invoice_whatsapp_message',
        templateMessage: defaultMsg,
        updatedBy: 'System'
      });
    }
    return res.json({
      success: true,
      templateMessage: doc.templateMessage || defaultMsg
    });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error getting template:', err);
    return res.status(500).json({
      success: false,
      error: err.message,
      templateMessage: InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE
    });
  }
});

// 2. Save / Update WhatsApp Invoice Message Template
router.post('/template', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { templateMessage, updatedBy } = req.body;
    if (!templateMessage || !templateMessage.trim()) {
      return res.status(400).json({ success: false, error: 'Template message cannot be empty' });
    }
    const doc = await InvoiceWhatsAppTemplate.findOneAndUpdate(
      { key: 'invoice_whatsapp_message' },
      {
        $set: {
          templateMessage: templateMessage.trim(),
          updatedBy: updatedBy || 'GG'
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.json({ success: true, message: 'Template saved successfully', data: doc });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error saving template:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.5 Get Sent Invoices History (3-Month Rolling Retention via MongoDB TTL)
router.get('/history', verifyWhatsAppAccess, async (req, res) => {
  try {
    const history = await InvoiceWhatsAppHistory.find().sort({ sentAt: -1 }).limit(500).lean();
    return res.json({ success: true, history: history || [] });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error fetching history:', err);
    return res.status(500).json({ success: false, error: err.message, history: [] });
  }
});

// 2.6 Record Sent Invoices History
router.post('/record-history', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { records = [], sentBy = 'GG' } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.json({ success: true, count: 0 });
    }
    const docs = records.map(r => ({
      invoiceId: String(r.invoiceId || r._id || ''),
      invoiceNumber: Number(r.invoiceNumber || 0),
      customerName: String(r.customerName || ''),
      phone: String(r.phone || ''),
      amount: Number(r.amount || 0),
      caption: String(r.caption || ''),
      status: String(r.status || 'sent'),
      sentBy: String(sentBy || 'GG'),
      sentAt: new Date()
    }));
    await InvoiceWhatsAppHistory.insertMany(docs);
    return res.json({ success: true, count: docs.length });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error recording history:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.7 Delete Invoices History Item
router.delete('/history/:id', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { id } = req.params;
    await InvoiceWhatsAppHistory.findByIdAndDelete(id);
    return res.json({ success: true, id });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.8 Get Cloud WhatsApp Connection Status (Rule 229: Strict per-tenant isolation)
router.get('/cloud-status', async (req, res) => {
  try {
    if (!isDefaultTenantReq(req)) {
      const resolved = await resolveTenantIntegrations(req.tenantId);
      return res.json({
        success: true,
        status: 'WA_ME_FALLBACK',
        isReady: false,
        phone: resolved?.whatsapp?.senderPhone || '',
        name: '',
        qrCode: null,
        waMeFallback: true,
      });
    }
    const status = cloudWhatsAppService.getCloudWhatsAppStatus();
    return res.json({ success: true, ...status });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.9 Disconnect Cloud WhatsApp Session
router.post('/cloud-disconnect', verifyWhatsAppAccess, async (req, res) => {
  try {
    if (!isDefaultTenantReq(req)) {
      return res.status(403).json({
        success: false,
        error: 'Automated Cloud WhatsApp Master session is not active for this tenant. Manage your WhatsApp sender line in Marketing -> Connect Accounts.',
      });
    }
    const result = await cloudWhatsAppService.disconnectCloudWhatsApp();
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.10 Reconnect / Reinitialize Cloud WhatsApp
router.post('/cloud-reconnect', verifyWhatsAppAccess, async (req, res) => {
  try {
    if (!isDefaultTenantReq(req)) {
      return res.status(403).json({
        success: false,
        error: 'Automated Cloud WhatsApp Master session is not active for this tenant. Use wa.me/ links or configure your WhatsApp sender line in Connect Accounts.',
      });
    }
    await cloudWhatsAppService.initCloudWhatsApp();
    const status = cloudWhatsAppService.getCloudWhatsAppStatus();
    return res.json({ success: true, ...status });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Dispatch Selected SENT Invoices via WhatsApp
router.post('/send', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { invoices, templateMessage, phoneOverrides = {} } = req.body;
    if (!Array.isArray(invoices) || invoices.length === 0) {
      return res.status(400).json({ success: false, error: 'No invoices selected for dispatch' });
    }

    // Safety Filter: Strictly enforce that only invoices in SENT, PARTIALLY-PAID, or FREE OF CHARGE status can be dispatched
    const validInvoices = invoices.filter(inv => {
      const st = String(inv.status || '').toUpperCase().trim();
      return st === 'SENT' || st === 'PARTIALLY-PAID' || st === 'PARTIALLY PAID' || st === 'PARTIALLY_PAID' || st === 'FREE OF CHARGE' || st === 'FREE-OF-CHARGE';
    });

    if (validInvoices.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Only invoices with status SENT, PARTIALLY-PAID, or FREE OF CHARGE can be dispatched via WhatsApp.'
      });
    }

    // Rule 194 & Rule 206: Hydrate full Invoice, Customer billing address/city, catalog Item units & Cover Letter from DB
    await hydrateDocumentsForWhatsApp(validInvoices, 'invoice');

    const defaultMsg = await resolveDefaultTemplateForTenant(
      req,
      'invoice',
      InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE
    );
    const payload = {
      invoices: validInvoices,
      templateMessage: (templateMessage || defaultMsg).trim(),
      phoneOverrides
    };

    // Rule 229 (SaaS Phase 2A): Non-default tenants NEVER dispatch through Global Gate SARL's Baileys/local number.
    if (!isDefaultTenantReq(req)) {
      const resolved = await resolveTenantIntegrations(req.tenantId);
      const waMeLinks = buildWaMeFallbackLinks(validInvoices, 'invoice', payload.templateMessage, phoneOverrides);
      return res.json({
        success: true,
        waMeFallback: true,
        senderPhone: resolved?.whatsapp?.senderPhone || '',
        total: validInvoices.length,
        sent: 0,
        failed: 0,
        waMeLinks,
        details: waMeLinks,
        report: { total: validInvoices.length, sent: 0, failed: 0, details: waMeLinks },
        message: 'No automated WhatsApp session connected for this organization. Use the generated wa.me/ links to send directly from your WhatsApp.',
      });
    }

    // Strategy 1: Railway 24/7 Cloud WhatsApp Master (Baileys singleton)
    const cloudStatus = cloudWhatsAppService.getCloudWhatsAppStatus();
    if (cloudStatus.isReady) {
      console.log('[InvoiceWhatsApp] Dispatching via Railway Cloud WhatsApp Master (Baileys)...');
      try {
        const cloudResult = await cloudWhatsAppService.dispatchInvoicesCloud({
          invoices: validInvoices,
          templateMessage: payload.templateMessage,
          phoneOverrides,
          sentBy: req.body.sentBy || 'GG'
        });

        // Record history in MongoDB for all sent items
        if (cloudResult && Array.isArray(cloudResult.details)) {
          const sentEntries = cloudResult.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(cloudResult.sent || 0);
        const failedCount = Number(cloudResult.failed || 0);
        const totalCount = Number(cloudResult.total || validInvoices.length);

        return res.json({
          success: cloudResult.success,
          total: totalCount,
          sent: sentCount,
          failed: failedCount,
          details: cloudResult.details || [],
          report: {
            total: totalCount,
            sent: sentCount,
            failed: failedCount,
            details: cloudResult.details || []
          }
        });
      } catch (cloudErr) {
        console.error('[InvoiceWhatsApp] Cloud dispatch error:', cloudErr);
      }
    }

    // Strategy 2: Local HTTP Daemon fallback (if running on user workstation)
    try {
      const daemonCheck = await axios.get(`${AGENT_DAEMON_URL}/status`, { timeout: 1500 });
      if (daemonCheck.status === 200) {
        console.log('[InvoiceWhatsApp] Forwarding to active HTTP daemon at:', AGENT_DAEMON_URL);
        const daemonRes = await axios.post(`${AGENT_DAEMON_URL}/send-invoices`, payload, {
          timeout: 300000 // 5 minute timeout for batch dispatches
        });
        if (daemonRes.data && Array.isArray(daemonRes.data.details)) {
          const sentEntries = daemonRes.data.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(daemonRes.data?.sent ?? daemonRes.data?.report?.sent ?? 0);
        const failedCount = Number(daemonRes.data?.failed ?? daemonRes.data?.report?.failed ?? Math.max(0, validInvoices.length - sentCount));
        const totalCount = Number(daemonRes.data?.total ?? daemonRes.data?.report?.total ?? validInvoices.length);

        return res.json({
          ...daemonRes.data,
          total: totalCount,
          sent: sentCount,
          failed: failedCount,
          report: {
            total: totalCount,
            sent: sentCount,
            failed: failedCount,
            details: daemonRes.data?.details || daemonRes.data?.report?.details || []
          }
        });
      }
    } catch (_) {
      // Daemon not active, proceed to child_process execution
    }

    // Strategy 3: Execute local agent.js script directly via Node
    if (fs.existsSync(AGENT_SCRIPT)) {
      const tempPayloadPath = path.join(AGENT_DIR, `invoice_batch_${Date.now()}.json`);
      fs.writeFileSync(tempPayloadPath, JSON.stringify(payload, null, 2), 'utf-8');

      const timeoutMs = 150000 + Math.max(0, validInvoices.length - 1) * 45000;
      execFile('node', [AGENT_SCRIPT, '--invoice-batch', `--payload=${tempPayloadPath}`], {
        cwd: AGENT_DIR,
        timeout: timeoutMs,
        maxBuffer: 20 * 1024 * 1024
      }, (error, stdout, stderr) => {
        try { fs.unlinkSync(tempPayloadPath); } catch (_) {}

        if (error) {
          console.error('[InvoiceWhatsApp] Agent execution error:', error, stderr);
        }

        let report = null;
        const reportMatch = (stdout || '').match(/INVOICE_REPORT_JSON:(\{.*\})/);
        if (reportMatch) {
          try { report = JSON.parse(reportMatch[1]); } catch (_) {}
        }

        // Fallback reconstruction if report wasn't emitted cleanly
        if (!report) {
          const progressLines = (stdout || '').match(/INVOICE_PROGRESS_JSON:(\{.*\})/g) || [];
          const details = [];
          progressLines.forEach(line => {
            try {
              const parsed = JSON.parse(line.replace('INVOICE_PROGRESS_JSON:', ''));
              details.push(parsed);
            } catch (_) {}
          });

          const successMatches = (stdout || '').match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/g) || [];
          const sentCount = details.filter(d => d.status === 'sent').length || successMatches.length;

          report = {
            total: validInvoices.length,
            sent: sentCount,
            failed: Math.max(0, validInvoices.length - sentCount),
            details: details.length > 0 ? details : successMatches.map(m => {
              const parts = m.match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/);
              return {
                invoiceNumber: parts ? parts[1].replace('INV-', '') : '',
                phone: parts ? parts[2] : '',
                status: 'sent'
              };
            }),
            stdout,
            stderr
          };
        }

        if (report && Array.isArray(report.details)) {
          const sentEntries = report.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(report?.sent || 0);
        const failedCount = Number(report?.failed !== undefined ? report.failed : Math.max(0, validInvoices.length - sentCount));
        const hasSentAny = sentCount > 0;
        const isFullSuccess = !error && sentCount === validInvoices.length;

        return res.json({
          success: isFullSuccess || hasSentAny,
          total: validInvoices.length,
          sent: sentCount,
          failed: failedCount,
          partial: hasSentAny && failedCount > 0,
          error: error && !hasSentAny ? (error.message || stderr) : null,
          report: {
            ...report,
            total: validInvoices.length,
            sent: sentCount,
            failed: failedCount,
            details: Array.isArray(report?.details) ? report.details : []
          }
        });
      });
      return;
    }

    return res.status(503).json({
      success: false,
      cloudStatus: cloudStatus.status,
      qrCode: cloudStatus.qrCode,
      error: 'WhatsApp Cloud Master is not linked yet. Please scan the QR code in the WhatsApp modal to link official business number (+243 827 722 222).'
    });

  } catch (err) {
    console.error('[InvoiceWhatsApp] Send error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

const { generateInvoicePdfBuffer, generatePaymentPdfBuffer, generateQuotationPdfBuffer } = require('../services/invoicePdfGenerator');

const DEFAULT_PAYMENT_WHATSAPP_MESSAGE =
  'Dear Valued Client,\nThank you for your payment! Please find attached your official Payment Receipt from Global Gate General Services SARL.\nWe truly appreciate your business and continued trust.';

const DEFAULT_QUOTATION_WHATSAPP_MESSAGE =
  'Dear Valued Client,\nPlease find attached your official Quotation from Global Gate General Services SARL.\nFeel free to reply to this message if you have any questions or would like to confirm.';

function registerTemplateRoutes(slug, key, defaultMsg, docType = 'invoice') {
  router.get(`/${slug}`, async (req, res) => {
    try {
      const tenantDefault = await resolveDefaultTemplateForTenant(req, docType, defaultMsg);
      let doc = await InvoiceWhatsAppTemplate.findOne({ key }).lean();
      if (!doc) {
        doc = await InvoiceWhatsAppTemplate.create({ key, templateMessage: tenantDefault, updatedBy: 'System' });
      }
      return res.json({ success: true, templateMessage: doc.templateMessage || tenantDefault });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message, templateMessage: defaultMsg });
    }
  });

  router.post(`/${slug}`, async (req, res) => {
    try {
      const { templateMessage, updatedBy } = req.body;
      if (!templateMessage || !templateMessage.trim()) {
        return res.status(400).json({ success: false, error: 'Template message cannot be empty' });
      }
      const doc = await InvoiceWhatsAppTemplate.findOneAndUpdate(
        { key },
        { $set: { templateMessage: templateMessage.trim(), updatedBy: updatedBy || 'GG' } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      return res.json({ success: true, message: 'Template saved successfully', data: doc });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });
}

registerTemplateRoutes('payment-template', 'payment_whatsapp_message', DEFAULT_PAYMENT_WHATSAPP_MESSAGE, 'payment');
registerTemplateRoutes('quotation-template', 'quotation_whatsapp_message', DEFAULT_QUOTATION_WHATSAPP_MESSAGE, 'quotation');

router.post('/download-invoice-pdf', async (req, res) => {
  try {
    const invoice = req.body?.invoice || req.body;
    if (!invoice || typeof invoice !== 'object') {
      return res.status(400).json({ success: false, error: 'Invoice payload is required' });
    }
    await hydrateDocumentsForWhatsApp([invoice], 'invoice');
    const pdfBuffer = await generateInvoicePdfBuffer(invoice);
    const invNum = typeof invoice.invoiceNumber === 'number'
      ? `INV-${String(invoice.invoiceNumber).padStart(6, '0')}`
      : String(invoice.invoiceNumber || 'INV-000000');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invNum}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/download-payment-pdf', async (req, res) => {
  try {
    const payment = req.body?.payment || req.body;
    if (!payment || typeof payment !== 'object') {
      return res.status(400).json({ success: false, error: 'Payment payload is required' });
    }
    await hydrateDocumentsForWhatsApp([payment], 'payment');
    const pdfBuffer = await generatePaymentPdfBuffer(payment);
    const payNum = typeof payment.paymentNumber === 'number'
      ? `PAY-${String(payment.paymentNumber).padStart(6, '0')}`
      : String(payment.paymentNumber || 'PAY-000000');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payNum}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/download-quotation-pdf', async (req, res) => {
  try {
    const quotation = req.body?.quotation || req.body;
    if (!quotation || typeof quotation !== 'object') {
      return res.status(400).json({ success: false, error: 'Quotation payload is required' });
    }
    await hydrateDocumentsForWhatsApp([quotation], 'quotation');
    const pdfBuffer = await generateQuotationPdfBuffer(quotation);
    const estNum = typeof quotation.estimateNumber === 'number'
      ? `Q-${String(quotation.estimateNumber).padStart(6, '0')}`
      : String(quotation.estimateNumber || 'Q-000000');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${estNum}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

async function handleDocumentDispatch(req, res, docType, defaultMsg) {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const { templateMessage, phoneOverrides = {}, sentBy = 'GG' } = req.body || {};
    if (items.length === 0) {
      return res.status(400).json({ success: false, error: `No ${docType} records provided.` });
    }
    // Rule 206: Hydrate full Quotation/Payment, Customer billing address/city, and catalog Item units from DB
    await hydrateDocumentsForWhatsApp(items, docType);

    // Rule 229 (SaaS Phase 2A): Non-default tenants use wa.me/ fallback — never Global Gate SARL's Cloud Master
    if (!isDefaultTenantReq(req)) {
      const tenantDefault = await resolveDefaultTemplateForTenant(req, docType, defaultMsg);
      const resolved = await resolveTenantIntegrations(req.tenantId);
      const waMeLinks = buildWaMeFallbackLinks(items, docType, (templateMessage || tenantDefault).trim(), phoneOverrides);
      return res.json({
        success: true,
        waMeFallback: true,
        senderPhone: resolved?.whatsapp?.senderPhone || '',
        total: items.length,
        sent: 0,
        failed: 0,
        waMeLinks,
        details: waMeLinks,
        report: { total: items.length, sent: 0, failed: 0, details: waMeLinks },
        message: 'No automated WhatsApp session connected for this organization. Use the generated wa.me/ links to send directly from your WhatsApp.',
      });
    }

    const cloudStatus = cloudWhatsAppService.getCloudWhatsAppStatus();
    if (!cloudStatus.isReady) {
      return res.status(503).json({
        success: false,
        cloudStatus: cloudStatus.status,
        qrCode: cloudStatus.qrCode,
        error: 'WhatsApp Cloud Master is not linked yet. Please scan the QR code to link official business number (+243 827 722 222).'
      });
    }
    const result = await cloudWhatsAppService.dispatchDocumentsCloud({
      docType,
      items,
      templateMessage: (templateMessage || defaultMsg).trim(),
      phoneOverrides,
      sentBy
    });
    return res.json({
      success: result.success,
      total: result.total,
      sent: result.sent,
      failed: result.failed,
      details: result.details || [],
      report: result
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

router.post('/send-payment', verifyWhatsAppAccess, (req, res) => handleDocumentDispatch(req, res, 'payment', DEFAULT_PAYMENT_WHATSAPP_MESSAGE));
router.post('/send-quotation', verifyWhatsAppAccess, (req, res) => handleDocumentDispatch(req, res, 'quotation', DEFAULT_QUOTATION_WHATSAPP_MESSAGE));

module.exports = router;
