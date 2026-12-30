const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const TechnicianDailyReport = require('../model/technicianDailyReportSchema');
const grantAccessSchema = require('../model/grantAccessSchema');
const maintenanceSchema = require('../model/maintenanceSchema');
const projectSchema = require('../model/projectSchema');
const invoiceSchema = require('../model/invoiceSchema');
const { isValidObjectId, toSafeObjectId, cleanParamString } = require('../utils/objectIdUtils');
const { getAuthorizedBranchFilter } = require('../Middleware/auth');
const {
  canViewAllTechReports,
  buildTdrOwnershipFilter,
  isTdrReportOwner
} = require('../utils/techReportOwnershipUtils');
const {
  offloadSingleBase64Image,
  deletePhotosByFilenames
} = require('../utils/inspectionPhotoStorage');

const ALLOWED_CATEGORIES = new Set(['maintenance', 'project', 'invoice', 'other']);
const ALLOWED_PROGRESS_STATUSES = new Set([
  'Completed',
  'In Progress',
  'Needs Follow-up / Parts',
  'Rescheduled'
]);

const UPLOAD_URL_PREFIX = '/uploads/inspection-reports/';

function buildAuthorizedTdrBranchFilter(req, rawBranchId) {
  const normalized = rawBranchId === 'All' ? 'ALL' : rawBranchId;
  const authFilter = getAuthorizedBranchFilter(req, normalized);
  if (!authFilter || Object.keys(authFilter).length === 0) return {};
  if (authFilter.branchId === 'HQ') {
    return {
      $or: [
        { branch: 'HQ' },
        { branchId: 'HQ' },
        { branch: { $exists: false } },
        { branch: null },
        { branch: '' }
      ]
    };
  }
  if (authFilter.branchId && Array.isArray(authFilter.branchId.$in)) {
    const branches = authFilter.branchId.$in;
    if (branches.includes('HQ')) {
      return {
        $or: [
          { branch: { $in: branches } },
          { branchId: { $in: branches } },
          { branch: { $exists: false } },
          { branch: null },
          { branch: '' }
        ]
      };
    }
    return { $or: [{ branch: { $in: branches } }, { branchId: { $in: branches } }] };
  }
  if (typeof authFilter.branchId === 'string') {
    return { $or: [{ branch: authFilter.branchId }, { branchId: authFilter.branchId }] };
  }
  return authFilter;
}

function buildParentBranchFilter(req, rawBranchId) {
  const normalized = rawBranchId === 'All' ? 'ALL' : rawBranchId;
  const authFilter = getAuthorizedBranchFilter(req, normalized);
  if (!authFilter || Object.keys(authFilter).length === 0) return {};
  if (authFilter.branchId === 'HQ') {
    return { $or: [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }] };
  }
  if (authFilter.branchId && Array.isArray(authFilter.branchId.$in) && authFilter.branchId.$in.includes('HQ')) {
    return { $or: [{ branchId: { $in: authFilter.branchId.$in } }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }] };
  }
  return authFilter;
}

function mergeFilters(...filters) {
  const active = filters.filter((f) => f && Object.keys(f).length > 0);
  if (active.length === 0) return {};
  if (active.length === 1) return active[0];
  return { $and: active };
}

function isElevatedAdmin(user = {}) {
  if (user.isSuperAdmin === true) return true;
  const userName = String(user.employeeName || user.userName || '').trim();
  if (userName === 'GG') return true;
  const roleUpper = String(user.role || '').trim().toUpperCase();
  return roleUpper === 'CEO' || roleUpper === 'ADMIN';
}

function extractTdrPhotoFilenames(report) {
  const names = new Set();
  const entries = Array.isArray(report?.entries) ? report.entries : [];
  for (const entry of entries) {
    const photos = Array.isArray(entry?.photos) ? entry.photos : [];
    for (const url of photos) {
      if (typeof url === 'string') {
        const tenantMatch = /\/uploads\/tenants\/[^/]+\/inspection-reports\/([^?#\s]+)/i.exec(url);
        if (tenantMatch && tenantMatch[1]) {
          names.add(tenantMatch[1].trim());
        } else if (url.includes(UPLOAD_URL_PREFIX)) {
          const idx = url.indexOf(UPLOAD_URL_PREFIX);
          const raw = url.slice(idx + UPLOAD_URL_PREFIX.length).split('?')[0].trim();
          if (raw) names.add(raw);
        }
      }
    }
  }
  return names;
}

function extractCustomerDisplay(customerField) {
  if (!customerField) return { customerId: null, customerName: '' };
  if (typeof customerField === 'string') {
    return { customerId: null, customerName: customerField.trim() };
  }
  return {
    customerId: toSafeObjectId(customerField._id || customerField.id),
    customerName: String(
      customerField.Customer || customerField.customerName || customerField.companyName || customerField.name || ''
    ).trim()
  };
}

/**
 * Pure helper exported for unit/regression testing: filters active-only job candidates.
 */
function filterActiveJobsForPicker({
  maintenances = [],
  projects = [],
  invoices = [],
  technicianName = '',
  restrictMaintenanceToTechnician = false
}) {
  const techLower = String(technicianName || '').trim().toLowerCase();

  const activeMaintenance = (Array.isArray(maintenances) ? maintenances : [])
    .filter((m) => {
      if (!m) return false;
      if (m.Converted === true || m.Converted === 'true') return false;
      const st = String(m.status || '').trim().toLowerCase();
      if (!['open', 'pending', 'reschedule', 'rescheduled'].includes(st)) return false;
      if (restrictMaintenanceToTechnician && techLower) {
        const assigned = String(m.technicianAssign || '').trim().toLowerCase();
        return assigned === techLower;
      }
      return true;
    })
    .map((m) => {
      const cust = extractCustomerDisplay(m.customerName);
      const num = m.serviceNumber != null ? `M-${String(m.serviceNumber).padStart(6, '0')}` : (m.serviceName || '');
      return {
        _id: m._id,
        category: 'maintenance',
        recordNumber: num,
        status: m.status || 'Open',
        technicianAssign: m.technicianAssign || '',
        customerId: cust.customerId,
        customerName: cust.customerName,
        summary: String(m.itemDescriptionInfo || m.serviceName || m.model || '').trim(),
        branchId: m.branchId || 'HQ'
      };
    });

  const activeProjects = (Array.isArray(projects) ? projects : [])
    .filter((p) => {
      if (!p) return false;
      const st = String(p.status || '').trim().toLowerCase();
      return st === 'on-going' || st === 'ongoing' || st === 'pending';
    })
    .map((p) => {
      const cust = extractCustomerDisplay(p.customerName);
      const num = p.projectNumber != null ? `P-${String(p.projectNumber).padStart(6, '0')}` : (p.projectName || '');
      return {
        _id: p._id,
        category: 'project',
        recordNumber: num,
        status: p.status || 'On-Going',
        customerId: cust.customerId,
        customerName: cust.customerName,
        summary: String(p.projectName || p.description || '').trim(),
        branchId: p.branchId || 'HQ'
      };
    });

  const activeInvoices = (Array.isArray(invoices) ? invoices : [])
    .filter((inv) => {
      if (!inv) return false;
      const st = String(inv.status || inv.invoiceStatus || '').trim().toLowerCase();
      return st === 'sent' || st === 'pending';
    })
    .map((inv) => {
      const cust = extractCustomerDisplay(inv.customerName);
      const num = inv.invoiceNumber != null ? `INV-${String(inv.invoiceNumber).padStart(6, '0')}` : (inv.invoiceName || '');
      return {
        _id: inv._id,
        category: 'invoice',
        recordNumber: num,
        status: inv.status || inv.invoiceStatus || 'Sent',
        customerId: cust.customerId,
        customerName: cust.customerName,
        summary: String(inv.invoiceSubject || inv.invoiceName || '').trim(),
        branchId: inv.branchId || 'HQ'
      };
    });

  return {
    maintenance: activeMaintenance,
    project: activeProjects,
    invoice: activeInvoices
  };
}

/**
 * Granular CRUD permission guard for Technician-Daily-Report module (Rule 198).
 * - Master account GG always bypasses.
 * - All other users require the exact `readM` / `createM` / `viewM` / `editM` / `deleteM` flag
 *   on the `Technician-Daily-Report` module row in Grant-Access.
 */
function requireTdrPermission(action) {
  const actionKeyMap = {
    read: 'readM',
    create: 'createM',
    view: 'viewM',
    edit: 'editM',
    delete: 'deleteM'
  };
  const key = actionKeyMap[action] || 'readM';
  return async (req, res, next) => {
    try {
      const u = req.user || {};
      const userName = String(u.employeeName || u.userName || '').trim();
      if (userName === 'GG' || u.isSuperAdmin === true) {
        req.canViewAllTechReports = true;
        return next();
      }

      const uid = String(u.userId || u._id || u.id || '').trim();
      const orClauses = [];
      if (uid) orClauses.push({ userID: uid });
      if (userName) {
        orClauses.push({
          employeeName: new RegExp(`^${userName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
        });
      }

      const grantDoc = orClauses.length > 0
        ? await grantAccessSchema.findOne({ $or: orClauses }).lean()
        : null;

      req.grantAccessDoc = grantDoc;
      req.canViewAllTechReports = canViewAllTechReports(u, grantDoc);

      const modules = Array.isArray(grantDoc?.modules) ? grantDoc.modules : [];
      const tdrMod = modules.find(
        (m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'techniciandailyreport'
      );

      let allowed = false;
      if (tdrMod && tdrMod.access) {
        if (action === 'active-jobs') {
          allowed = Boolean(tdrMod.access.readM || tdrMod.access.createM || tdrMod.access.editM);
        } else {
          allowed = Boolean(tdrMod.access[key]);
        }
      }

      if (!allowed) {
        return res.status(403).json({
          success: false,
          code: 'TECHNICIAN_DAILY_REPORT_FORBIDDEN',
          error: `You do not have permission to ${action} Technician Daily Reports.`
        });
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

async function sanitizeAndOffloadEntries(rawEntries, reportId) {
  if (!Array.isArray(rawEntries) || rawEntries.length === 0) {
    return { error: 'At least one job entry is required.' };
  }
  const cleanEntries = [];
  for (let i = 0; i < rawEntries.length; i++) {
    const raw = rawEntries[i] || {};
    const cat = String(raw.category || 'other').trim().toLowerCase();
    const category = ALLOWED_CATEGORIES.has(cat) ? cat : 'other';
    const workDone = String(raw.workDone || '').trim();
    if (!workDone) {
      return { error: `Entry #${i + 1}: Work done description is required.` };
    }
    const statusRaw = String(raw.progressStatus || 'In Progress').trim();
    const progressStatus = ALLOWED_PROGRESS_STATUSES.has(statusRaw) ? statusRaw : 'In Progress';

    const safeLinkedRecordId = category === 'other' ? null : toSafeObjectId(raw.linkedRecordId);
    const safeLinkedRecordNumber = category === 'other' ? '' : String(raw.linkedRecordNumber || '').trim();
    const safeCustomerId = toSafeObjectId(raw.customerId);
    const safeCustomerName = String(raw.customerName || '').trim();
    const materialsNote = String(raw.materialsNote || '').trim();

    const rawPhotos = Array.isArray(raw.photos) ? raw.photos : [];
    const offloadedPhotos = [];
    for (const p of rawPhotos) {
      const val = typeof p === 'string' ? p : (p && typeof p.url === 'string' ? p.url : '');
      if (!val || !val.trim()) continue;
      const savedUrl = await offloadSingleBase64Image(val.trim(), reportId);
      if (savedUrl) offloadedPhotos.push(savedUrl);
    }

    cleanEntries.push({
      category,
      linkedRecordId: safeLinkedRecordId,
      linkedRecordNumber: safeLinkedRecordNumber,
      customerId: safeCustomerId,
      customerName: safeCustomerName,
      workDone,
      progressStatus,
      materialsNote,
      photos: offloadedPhotos
    });
  }
  return { entries: cleanEntries };
}

/**
 * 1. GET /endpoint/technician-daily-reports/active-jobs
 * Branch-scoped, active-only job picker (no financial/cost/rate fields leaked).
 */
router.get('/active-jobs', requireTdrPermission('active-jobs'), async (req, res, next) => {
  try {
    const rawBranch = cleanParamString(req.query.branch || req.query.branchId);
    const branchFilter = buildParentBranchFilter(req, rawBranch);
    const canViewAll = Boolean(req.canViewAllTechReports || isElevatedAdmin(req.user));
    const loggedInTechName = String(req.user?.employeeName || req.user?.userName || '').trim();
    const requestedTechName = cleanParamString(req.query.technicianName);
    const targetTechName = canViewAll ? requestedTechName : loggedInTechName;
    const restrictMaintenanceToTech = !canViewAll || Boolean(requestedTechName);

    const maintQuery = mergeFilters(branchFilter, {
      Converted: { $nin: [true, 'true'] },
      status: { $regex: /^(open|pending|reschedule(d)?)$/i }
    });
    const projQuery = mergeFilters(branchFilter, {
      status: { $regex: /^(on-going|ongoing|pending)$/i }
    });
    const invQuery = mergeFilters(branchFilter, {
      $or: [
        { status: { $regex: /^(sent|pending)$/i } },
        { invoiceStatus: { $regex: /^(sent|pending)$/i } }
      ]
    });

    const [maintenances, projects, invoices] = await Promise.all([
      maintenanceSchema
        .find(maintQuery)
        .select('_id serviceNumber serviceName status technicianAssign customerName itemDescriptionInfo model branchId Converted')
        .sort({ serviceNumber: -1 })
        .limit(400)
        .lean(),
      projectSchema
        .find(projQuery)
        .select('_id projectNumber projectName status customerName description branchId')
        .sort({ projectNumber: -1 })
        .limit(400)
        .lean(),
      invoiceSchema
        .find(invQuery)
        .select('_id invoiceNumber invoiceName invoiceSubject status invoiceStatus customerName branchId')
        .sort({ invoiceNumber: -1 })
        .limit(400)
        .lean()
    ]);

    const filtered = filterActiveJobsForPicker({
      maintenances,
      projects,
      invoices,
      technicianName: targetTechName,
      restrictMaintenanceToTechnician: restrictMaintenanceToTech
    });

    return res.json({
      success: true,
      data: filtered
    });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error loading active jobs:', err);
    return next(err);
  }
});

/**
 * 2. GET /endpoint/technician-daily-reports
 * List reports with date, technicianId, branch, linkedModule, linkedRecordId, customerId, and search filters.
 */
router.get('/', requireTdrPermission('read'), async (req, res, next) => {
  try {
    const {
      date,
      dateFrom,
      dateTo,
      technicianId,
      technicianName,
      branch,
      branchId,
      linkedModule,
      linkedRecordId,
      customerId,
      search,
      page = 1,
      limit = 50
    } = req.query;

    const branchFilter = buildAuthorizedTdrBranchFilter(req, cleanParamString(branch || branchId));
    const baseQuery = {};

    const cleanDate = cleanParamString(date);
    if (cleanDate) {
      const start = new Date(`${cleanDate}T00:00:00.000Z`);
      const end = new Date(`${cleanDate}T23:59:59.999Z`);
      if (!Number.isNaN(start.getTime())) {
        baseQuery.reportDate = { $gte: start, $lte: end };
      }
    } else if (cleanParamString(dateFrom) || cleanParamString(dateTo)) {
      const range = {};
      if (cleanParamString(dateFrom)) {
        const s = new Date(`${cleanParamString(dateFrom)}T00:00:00.000Z`);
        if (!Number.isNaN(s.getTime())) range.$gte = s;
      }
      if (cleanParamString(dateTo)) {
        const e = new Date(`${cleanParamString(dateTo)}T23:59:59.999Z`);
        if (!Number.isNaN(e.getTime())) range.$lte = e;
      }
      if (Object.keys(range).length > 0) baseQuery.reportDate = range;
    }

    if (req.canViewAllTechReports) {
      const safeTechId = toSafeObjectId(technicianId);
      if (safeTechId) {
        baseQuery.technicianId = safeTechId;
      } else if (cleanParamString(technicianName)) {
        const escaped = cleanParamString(technicianName).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        baseQuery.technicianName = { $regex: escaped, $options: 'i' };
      }
    }

    const cleanLinkedModule = cleanParamString(linkedModule).toLowerCase();
    const safeLinkedRecordId = toSafeObjectId(linkedRecordId);
    const safeCustomerId = toSafeObjectId(customerId);

    const elemMatch = {};
    if (cleanLinkedModule && cleanLinkedModule !== 'all' && ALLOWED_CATEGORIES.has(cleanLinkedModule)) {
      elemMatch.category = cleanLinkedModule;
    }
    if (safeLinkedRecordId) {
      elemMatch.linkedRecordId = safeLinkedRecordId;
    }
    if (safeCustomerId) {
      elemMatch.customerId = safeCustomerId;
    }
    if (Object.keys(elemMatch).length > 0) {
      baseQuery.entries = { $elemMatch: elemMatch };
    }

    const cleanSearch = cleanParamString(search);
    if (cleanSearch) {
      const term = cleanSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      baseQuery.$or = [
        { reportCode: { $regex: term, $options: 'i' } },
        { technicianName: { $regex: term, $options: 'i' } },
        { branch: { $regex: term, $options: 'i' } },
        { 'entries.linkedRecordNumber': { $regex: term, $options: 'i' } },
        { 'entries.customerName': { $regex: term, $options: 'i' } },
        { 'entries.workDone': { $regex: term, $options: 'i' } },
        { 'entries.materialsNote': { $regex: term, $options: 'i' } }
      ];
    }

    const ownershipFilter = req.canViewAllTechReports ? {} : buildTdrOwnershipFilter(req.user);
    const query = mergeFilters(baseQuery, branchFilter, ownershipFilter);
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(200, Math.max(1, Number(limit) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [total, reports] = await Promise.all([
      TechnicianDailyReport.countDocuments(query),
      TechnicianDailyReport.find(query)
        .sort({ reportDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean()
    ]);

    return res.json({
      success: true,
      data: reports,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error listing reports:', err);
    return next(err);
  }
});

/**
 * 3. GET /endpoint/technician-daily-reports/:id
 * Retrieve a single report by ID (branch-scoped).
 */
router.get('/:id', requireTdrPermission('view'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid technician daily report ID' });
    }
    const branchFilter = buildAuthorizedTdrBranchFilter(req, cleanParamString(req.query.branch || req.query.branchId));
    const report = await TechnicianDailyReport.findOne(mergeFilters({ _id: id }, branchFilter)).lean();
    if (!report) {
      return res.status(404).json({ success: false, error: 'Technician daily report not found' });
    }
    if (!req.canViewAllTechReports && !isTdrReportOwner(report, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only view your own daily reports.'
      });
    }
    return res.json({ success: true, data: report });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error fetching report:', err);
    return next(err);
  }
});

/**
 * 4. POST /endpoint/technician-daily-reports
 * Create a new TDR-0001 report. Does NOT mutate any parent Maintenance/Project/Invoice/Item record.
 */
router.post('/', requireTdrPermission('create'), async (req, res, next) => {
  try {
    const { reportDate, branch, branchId, technicianId, technicianName, entries } = req.body || {};
    const newReportId = new mongoose.Types.ObjectId();

    const sanitized = await sanitizeAndOffloadEntries(entries, String(newReportId));
    if (sanitized.error) {
      return res.status(400).json({ success: false, error: sanitized.error });
    }

    const elevated = isElevatedAdmin(req.user);
    const loggedInName = String(req.user?.employeeName || req.user?.userName || 'Technician').trim();
    const loggedInId = toSafeObjectId(req.user?.userId || req.user?._id || req.user?.id);

    const finalTechName = elevated
      ? (String(technicianName || '').trim() || loggedInName)
      : loggedInName;
    const finalTechId = elevated
      ? (toSafeObjectId(technicianId) || loggedInId)
      : loggedInId;

    const rawBranch = cleanParamString(branch || branchId);
    const authFilter = getAuthorizedBranchFilter(req, rawBranch);
    const resolvedBranch = (authFilter && typeof authFilter.branchId === 'string')
      ? authFilter.branchId
      : (rawBranch && rawBranch !== 'ALL' && rawBranch !== 'All' ? rawBranch : 'HQ');

    const parsedDate = reportDate ? new Date(reportDate) : new Date();
    const safeReportDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    let created = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const last = await TechnicianDailyReport.findOne().sort({ reportNumber: -1 }).select('reportNumber').lean();
      const nextNumber = last && typeof last.reportNumber === 'number' ? last.reportNumber + 1 : 1;
      const reportCode = `TDR-${String(nextNumber).padStart(4, '0')}`;
      try {
        created = await TechnicianDailyReport.create({
          _id: newReportId,
          reportNumber: nextNumber,
          reportCode,
          reportDate: safeReportDate,
          branch: resolvedBranch,
          branchId: resolvedBranch,
          technicianId: finalTechId,
          technicianName: finalTechName,
          entries: sanitized.entries,
          createdBy: loggedInName || 'GG',
          createdByUserId: loggedInId,
          createdByEmployeeId: String(req.user?.employeeRecordId || req.user?.employeeId || '').trim()
        });
        break;
      } catch (createErr) {
        lastErr = createErr;
        if (createErr && createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }
    if (!created && lastErr) throw lastErr;

    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error creating report:', err);
    return next(err);
  }
});

/**
 * 5. PUT /endpoint/technician-daily-reports/:id
 * Update an existing report without touching parent documents.
 */
router.put('/:id', requireTdrPermission('edit'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid technician daily report ID' });
    }

    const branchFilter = buildAuthorizedTdrBranchFilter(req, cleanParamString(req.query.branch || req.query.branchId));
    const existing = await TechnicianDailyReport.findOne(mergeFilters({ _id: id }, branchFilter)).lean();
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Technician daily report not found' });
    }
    if (!req.canViewAllTechReports && !isTdrReportOwner(existing, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only edit your own daily reports.'
      });
    }

    const previousPhotos = extractTdrPhotoFilenames(existing);
    const { reportDate, branch, branchId, technicianId, technicianName, entries } = req.body || {};

    const updatePayload = {};
    if (reportDate !== undefined) {
      const parsedDate = new Date(reportDate);
      if (!Number.isNaN(parsedDate.getTime())) updatePayload.reportDate = parsedDate;
    }

    const elevated = isElevatedAdmin(req.user);
    if (elevated) {
      if (technicianName !== undefined && String(technicianName).trim()) {
        updatePayload.technicianName = String(technicianName).trim();
      }
      if (technicianId !== undefined) {
        updatePayload.technicianId = toSafeObjectId(technicianId);
      }
    }

    const rawBranch = cleanParamString(branch || branchId);
    if (rawBranch && rawBranch !== 'ALL' && rawBranch !== 'All') {
      const authFilter = getAuthorizedBranchFilter(req, rawBranch);
      const resolvedBranch = (authFilter && typeof authFilter.branchId === 'string')
        ? authFilter.branchId
        : rawBranch;
      updatePayload.branch = resolvedBranch;
      updatePayload.branchId = resolvedBranch;
    }

    if (entries !== undefined) {
      const sanitized = await sanitizeAndOffloadEntries(entries, String(id));
      if (sanitized.error) {
        return res.status(400).json({ success: false, error: sanitized.error });
      }
      updatePayload.entries = sanitized.entries;
    }

    const updated = await TechnicianDailyReport.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).lean();

    if (entries !== undefined && updated) {
      const currentPhotos = extractTdrPhotoFilenames(updated);
      const removed = [...previousPhotos].filter((f) => !currentPhotos.has(f));
      if (removed.length > 0) {
        deletePhotosByFilenames(removed).catch((e) =>
          console.warn('[TechnicianDailyReport] Photo cleanup warning:', e.message)
        );
      }
    }

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error updating report:', err);
    return next(err);
  }
});

/**
 * 6. DELETE /endpoint/technician-daily-reports/:id
 * Delete a report and clean up its photos. Never touches parent records.
 */
router.delete('/:id', requireTdrPermission('delete'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid technician daily report ID' });
    }

    const branchFilter = buildAuthorizedTdrBranchFilter(req, cleanParamString(req.query.branch || req.query.branchId));
    const existing = await TechnicianDailyReport.findOne(mergeFilters({ _id: id }, branchFilter)).lean();
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Technician daily report not found' });
    }
    if (!req.canViewAllTechReports && !isTdrReportOwner(existing, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only delete your own daily reports.'
      });
    }

    await TechnicianDailyReport.findByIdAndDelete(id);

    const photosToClean = [...extractTdrPhotoFilenames(existing)];
    if (photosToClean.length > 0) {
      deletePhotosByFilenames(photosToClean).catch((e) =>
        console.warn('[TechnicianDailyReport] Photo cleanup on delete warning:', e.message)
      );
    }

    return res.json({ success: true, message: 'Technician daily report deleted successfully' });
  } catch (err) {
    console.error('[TechnicianDailyReport] Error deleting report:', err);
    return next(err);
  }
});

router.filterActiveJobsForPicker = filterActiveJobsForPicker;
router.requireTdrPermission = requireTdrPermission;
module.exports = router;
