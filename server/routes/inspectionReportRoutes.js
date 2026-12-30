const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const InspectionReport = require('../model/inspectionReportSchema');
const grantAccessSchema = require('../model/grantAccessSchema');
const axios = require('axios');
const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
const { getAuthorizedBranchFilter } = require('../Middleware/auth');
const {
  canViewAllTechReports,
  buildInspectionOwnershipFilter,
  isInspectionReportOwner
} = require('../utils/techReportOwnershipUtils');
const {
  offloadInspectionReportPhotos,
  extractUploadFilenames,
  deletePhotosByFilenames
} = require('../utils/inspectionPhotoStorage');

function buildAuthorizedReportBranchFilter(req, rawBranchId) {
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

function mergeBranchFilter(baseFilter, branchFilter) {
  if (!branchFilter || Object.keys(branchFilter).length === 0) return baseFilter;
  if (!baseFilter || Object.keys(baseFilter).length === 0) return branchFilter;
  return { $and: [baseFilter, branchFilter] };
}

/**
 * Rule 192: Granular CRUD permission guard for Inspection-Report module.
 * - Master account GG always bypasses.
 * - If user's Grant-Access doc has the standard `Inspection-Report` row in `modules`,
 *   enforce its exact `readM` / `createM` / `viewM` / `editM` / `deleteM` flag.
 * - Backward-compatible fallback ONLY when the `Inspection-Report` row is not saved yet:
 *   allow if legacy `inspectionReport === true` or role is CEO/ADMIN.
 */
function requireInspectionPermission(action) {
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
      if (userName) orClauses.push({ employeeName: new RegExp(`^${userName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });

      const grantDoc = orClauses.length > 0
        ? await grantAccessSchema.findOne({ $or: orClauses }).lean()
        : null;

      req.grantAccessDoc = grantDoc;
      req.canViewAllTechReports = canViewAllTechReports(u, grantDoc);

      const modules = Array.isArray(grantDoc?.modules) ? grantDoc.modules : [];
      const irMod = modules.find(
        (m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport'
      );

      let allowed = false;
      if (irMod && irMod.access) {
        allowed = Boolean(irMod.access[key]);
      } else {
        const roleUpper = String(u.role || '').trim().toUpperCase();
        allowed = Boolean(grantDoc?.inspectionReport) || roleUpper === 'CEO' || roleUpper === 'ADMIN';
      }

      if (!allowed) {
        return res.status(403).json({
          success: false,
          code: 'INSPECTION_REPORT_FORBIDDEN',
          error: `You do not have permission to ${action} Technical Inspection Reports.`
        });
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

/**
 * 1. GET /endpoint/inspection-reports
 * List reports with optional search, status filtering, and branch isolation.
 */
router.get('/', requireInspectionPermission('read'), async (req, res) => {
  try {
    const { branchId, search, status, page = 1, limit = 50 } = req.query;
    const branchFilter = buildAuthorizedReportBranchFilter(req, branchId);
    const baseQuery = {};

    if (status && status !== 'All') {
      baseQuery.status = status;
    }

    if (search && search.trim()) {
      const term = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      baseQuery.$or = [
        { reportCode: { $regex: term, $options: 'i' } },
        { subject: { $regex: term, $options: 'i' } },
        { customerName: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } },
        { preparedBy: { $regex: term, $options: 'i' } },
        { linkedRecordNumber: { $regex: term, $options: 'i' } }
      ];
    }

    let query = mergeBranchFilter(baseQuery, branchFilter);
    if (!req.canViewAllTechReports) {
      query = mergeBranchFilter(query, buildInspectionOwnershipFilter(req.user));
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await InspectionReport.countDocuments(query);
    const reports = await InspectionReport.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    return res.json({
      success: true,
      data: reports,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    console.error('[InspectionReport] Error listing reports:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 2. GET /endpoint/inspection-reports/:id
 * Retrieve a single report by ID.
 */
router.get('/:id', requireInspectionPermission('view'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid inspection report ID' });
    }
    const branchFilter = buildAuthorizedReportBranchFilter(req, req.query.branchId);
    const report = await InspectionReport.findOne(mergeBranchFilter({ _id: id }, branchFilter)).lean();
    if (!report) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }
    if (!req.canViewAllTechReports && !isInspectionReportOwner(report, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only view your own inspection reports.'
      });
    }
    return res.json({ success: true, data: report });
  } catch (err) {
    console.error('[InspectionReport] Error fetching report:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 3. POST /endpoint/inspection-reports
 * Create a new report with auto-generated sequential number (e.g. IR-0001).
 */
router.post('/', requireInspectionPermission('create'), async (req, res) => {
  try {
    const {
      reportTitle,
      subject,
      date,
      location,
      preparedBy,
      customerId,
      customerName,
      customerAddress,
      customerPhone,
      branchId,
      findingsIntro,
      findings,
      photosSection1,
      solutionIntro,
      actionItems,
      photosSection2,
      nextSteps,
      status,
      createdBy,
      linkedModule,
      linkedRecordId,
      linkedRecordNumber
    } = req.body;

    if (!subject || !subject.trim()) {
      return res.status(400).json({ success: false, error: 'Report subject is required' });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ success: false, error: 'Inspection location is required' });
    }

    const newReportId = new mongoose.Types.ObjectId();

    // Offload any Base64 data:image/... blobs to static files + standalone photo store
    const offloaded = await offloadInspectionReportPhotos(
      {
        photosSection1: Array.isArray(photosSection1) ? photosSection1 : [],
        photosSection2: Array.isArray(photosSection2) ? photosSection2 : []
      },
      String(newReportId)
    );

    const safeCustomerId = toSafeObjectId(customerId);
    const ALLOWED_LINKED_MODULES = new Set(['', 'quotation', 'invoice', 'project', 'maintenance']);
    const normalizedLinkedModule = ALLOWED_LINKED_MODULES.has(String(linkedModule || '').trim().toLowerCase())
      ? String(linkedModule || '').trim().toLowerCase()
      : '';
    const safeLinkedRecordId = normalizedLinkedModule ? toSafeObjectId(linkedRecordId) : null;
    const safeLinkedRecordNumber = normalizedLinkedModule && safeLinkedRecordId
      ? String(linkedRecordNumber || '').trim()
      : '';
    const finalLinkedModule = normalizedLinkedModule && safeLinkedRecordId ? normalizedLinkedModule : '';
    const authFilter = getAuthorizedBranchFilter(req, branchId);
    const resolvedBranchId = (authFilter && typeof authFilter.branchId === 'string')
      ? authFilter.branchId
      : (branchId && branchId !== 'ALL' && branchId !== 'All' ? String(branchId).trim() : 'HQ');

    let newReport = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const lastReport = await InspectionReport.findOne().sort({ reportNumber: -1 }).select('reportNumber').lean();
      const nextNumber = lastReport && typeof lastReport.reportNumber === 'number' ? lastReport.reportNumber + 1 : 1;
      const reportCode = `IR-${String(nextNumber).padStart(4, '0')}`;
      try {
        newReport = await InspectionReport.create({
          _id: newReportId,
          reportNumber: nextNumber,
          reportCode,
          reportTitle: reportTitle || 'Technical Inspection & Corrective Action Report',
          subject: subject.trim(),
          date: date ? new Date(date) : new Date(),
          location: location.trim(),
          preparedBy: preparedBy || 'Global Gate Technical Team',
          customerId: safeCustomerId,
          customerName: customerName || '',
          customerAddress: customerAddress || '',
          customerPhone: customerPhone || '',
          branchId: resolvedBranchId,
          findingsIntro: findingsIntro || '',
          findings: Array.isArray(findings) ? findings : [],
          photosSection1: offloaded.photosSection1,
          solutionIntro: solutionIntro || '',
          actionItems: Array.isArray(actionItems) ? actionItems : [],
          photosSection2: offloaded.photosSection2,
          nextSteps: nextSteps || 'Upon review and approval of this technical recommendation, Global Gate SARL will submit a detailed quotation covering the required materials, custom fabrications, and installation labor.',
          status: status || 'DRAFT',
          linkedModule: finalLinkedModule,
          linkedRecordId: safeLinkedRecordId,
          linkedRecordNumber: safeLinkedRecordNumber,
          createdBy: req.canViewAllTechReports
            ? (createdBy || req.user?.employeeName || req.user?.userName || 'GG')
            : (req.user?.employeeName || req.user?.userName || createdBy || 'GG'),
          createdByUserId: toSafeObjectId(req.user?._id || req.user?.userId || req.user?.id),
          createdByEmployeeId: String(req.user?.employeeRecordId || req.user?.employeeId || '').trim()
        });
        break;
      } catch (createErr) {
        lastErr = createErr;
        if (createErr && createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }
    if (!newReport && lastErr) throw lastErr;

    return res.status(201).json({ success: true, data: newReport });
  } catch (err) {
    console.error('[InspectionReport] Error creating report:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 4. PUT /endpoint/inspection-reports/:id
 * Update an existing inspection report.
 */
router.put('/:id', requireInspectionPermission('edit'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid inspection report ID' });
    }

    const branchFilter = buildAuthorizedReportBranchFilter(req, req.query.branchId);
    const existingReport = await InspectionReport.findOne(mergeBranchFilter({ _id: id }, branchFilter))
      .select('photosSection1 photosSection2 createdBy createdByUserId createdByEmployeeId preparedBy')
      .lean();
    if (!existingReport) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }
    if (!req.canViewAllTechReports && !isInspectionReportOwner(existingReport, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only edit your own inspection reports.'
      });
    }
    const previousFilenames = extractUploadFilenames(existingReport);

    const updates = await offloadInspectionReportPhotos({ ...req.body }, id);
    delete updates.reportNumber; // Prevent changing reportNumber
    delete updates.reportCode;   // Prevent changing reportCode
    delete updates._id;          // Prevent mutating immutable _id
    if (!req.canViewAllTechReports) {
      delete updates.createdBy;
      delete updates.createdByUserId;
      delete updates.createdByEmployeeId;
    }

    if (updates.date) {
      updates.date = new Date(updates.date);
    }
    if (updates.customerId !== undefined) {
      updates.customerId = toSafeObjectId(updates.customerId);
    }
    if (updates.linkedQuotationId !== undefined) {
      updates.linkedQuotationId = toSafeObjectId(updates.linkedQuotationId);
    }
    if (updates.linkedModule !== undefined || updates.linkedRecordId !== undefined || updates.linkedRecordNumber !== undefined) {
      const ALLOWED_LINKED_MODULES = new Set(['', 'quotation', 'invoice', 'project', 'maintenance']);
      const rawMod = String(updates.linkedModule || '').trim().toLowerCase();
      const validMod = ALLOWED_LINKED_MODULES.has(rawMod) ? rawMod : '';
      const safeRecId = validMod ? toSafeObjectId(updates.linkedRecordId) : null;
      if (validMod && safeRecId) {
        updates.linkedModule = validMod;
        updates.linkedRecordId = safeRecId;
        updates.linkedRecordNumber = String(updates.linkedRecordNumber || '').trim();
      } else {
        updates.linkedModule = '';
        updates.linkedRecordId = null;
        updates.linkedRecordNumber = '';
      }
    }

    const updated = await InspectionReport.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }

    // Cascade cleanup: remove any previously saved photo URLs dropped from photosSection1 / photosSection2
    if (previousFilenames.size > 0) {
      const retainedFilenames = extractUploadFilenames(updated);
      const removedFilenames = Array.from(previousFilenames).filter((fn) => !retainedFilenames.has(fn));
      if (removedFilenames.length > 0) {
        await deletePhotosByFilenames(removedFilenames);
      }
    }

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('[InspectionReport] Error updating report:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 5. DELETE /endpoint/inspection-reports/:id
 * Delete an inspection report.
 */
router.delete('/:id', requireInspectionPermission('delete'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid inspection report ID' });
    }
    const branchFilter = buildAuthorizedReportBranchFilter(req, req.query.branchId);
    const existing = await InspectionReport.findOne(mergeBranchFilter({ _id: id }, branchFilter)).lean();
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }
    if (!req.canViewAllTechReports && !isInspectionReportOwner(existing, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only delete your own inspection reports.'
      });
    }
    if (existing.linkedQuotationId || existing.status === 'CONVERTED TO QUOTE') {
      return res.status(409).json({
        success: false,
        error: 'Cannot delete an inspection report that has been converted to a quotation'
      });
    }
    const deleted = await InspectionReport.findOneAndDelete(mergeBranchFilter({ _id: id }, branchFilter)).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }

    // Cascade cleanup: delete all associated photo records in MongoDB and cached files on disk
    const referencedFilenames = extractUploadFilenames(deleted);
    const reportIdsToPurge = [String(deleted._id), deleted.reportCode].filter(Boolean);
    await deletePhotosByFilenames(referencedFilenames, reportIdsToPurge);

    return res.json({ success: true, message: 'Inspection report deleted successfully', id });
  } catch (err) {
    console.error('[InspectionReport] Error deleting report:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 6. POST /endpoint/inspection-reports/:id/convert-quote
 * Mark report as CONVERTED TO QUOTE and optionally link quotation number and ID.
 */
router.post('/:id/convert-quote', requireInspectionPermission('edit'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid inspection report ID' });
    }
    const { quotationId, quotationNumber } = req.body || {};
    const update = { status: 'CONVERTED TO QUOTE', updatedAt: new Date() };
    const safeQuotationId = toSafeObjectId(quotationId);
    if (safeQuotationId) update.linkedQuotationId = safeQuotationId;
    if (quotationNumber) update.linkedQuotationNumber = String(quotationNumber).trim();

    const branchFilter = buildAuthorizedReportBranchFilter(req, req.query.branchId);
    const existingForQuote = await InspectionReport.findOne(mergeBranchFilter({ _id: id }, branchFilter)).lean();
    if (!existingForQuote) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }
    if (!req.canViewAllTechReports && !isInspectionReportOwner(existingForQuote, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only modify your own inspection reports.'
      });
    }
    const report = await InspectionReport.findOneAndUpdate(
      mergeBranchFilter({ _id: id }, branchFilter),
      { $set: update },
      { new: true }
    ).lean();

    if (!report) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }

    return res.json({ success: true, data: report });
  } catch (err) {
    console.error('[InspectionReport] Error converting report to quote:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 7. PATCH /endpoint/inspection-reports/:id/status
 * Update report status (DRAFT, COMPLETED, SENT TO CLIENT, CONVERTED TO QUOTE) and optional quotation link.
 */
router.patch('/:id/status', requireInspectionPermission('edit'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: 'Invalid inspection report ID' });
    }
    const { status, quotationNumber, quotationId } = req.body || {};

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    const update = { status, updatedAt: new Date() };
    if (quotationNumber !== undefined) update.linkedQuotationNumber = String(quotationNumber).trim();
    if (quotationId !== undefined) {
      const safeQuotationId = toSafeObjectId(quotationId);
      if (safeQuotationId) update.linkedQuotationId = safeQuotationId;
    }

    const branchFilter = buildAuthorizedReportBranchFilter(req, req.query.branchId);
    const existingForStatus = await InspectionReport.findOne(mergeBranchFilter({ _id: id }, branchFilter)).lean();
    if (!existingForStatus) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }
    if (!req.canViewAllTechReports && !isInspectionReportOwner(existingForStatus, req.user)) {
      return res.status(403).json({
        success: false,
        code: 'TECH_REPORT_OWNERSHIP_FORBIDDEN',
        error: 'Access denied: you can only update the status of your own inspection reports.'
      });
    }
    const report = await InspectionReport.findOneAndUpdate(
      mergeBranchFilter({ _id: id }, branchFilter),
      { $set: update },
      { new: true }
    ).lean();

    if (!report) {
      return res.status(404).json({ success: false, error: 'Inspection report not found' });
    }

    return res.json({ success: true, data: report });
  } catch (err) {
    console.error('[InspectionReport] Error updating report status:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * 8. POST /endpoint/inspection-reports/ai-draft
 * Smart AI Technical Report Drafter.
 * Transforms rough field notes into executive engineering findings and action plans.
 */
router.post('/ai-draft', async (req, res) => {
  try {
    const { notes = '', subject = '', customerName = '', location = '' } = req.body;

    if (!notes || !notes.trim()) {
      return res.status(400).json({ success: false, error: 'Please provide inspection field notes to generate a draft.' });
    }

    const prompt = `You are a Senior Technical Engineering Inspector at Global Gate S.A.R.L (DR Congo).
Transform these rough inspection notes into a polished, formal corporate Technical Inspection Report.
Customer: ${customerName || 'Valued Client'}
Subject: ${subject || 'Site Technical Inspection'}
Location: ${location || 'Site Location'}

Field Notes:
"${notes.trim()}"

Return ONLY a valid JSON object with the following exact keys:
{
  "subject": "Clear, professional engineering title",
  "findingsIntro": "A 1-2 sentence executive introduction summarizing the survey and general health of equipment.",
  "findings": [
    {
      "title": "Short bold finding title",
      "description": "Technical root cause explanation and risk analysis."
    }
  ],
  "solutionIntro": "A 1-2 sentence introduction describing the recommended engineering resolution.",
  "actionItems": [
    {
      "actionItem": "Numbered concise action title",
      "scope": "Comprehensive technical scope of work and execution details."
    }
  ],
  "nextSteps": "Clear next steps regarding client review, engineering approval, and subsequent quotation submission."
}`;

    // Attempt Gemini API if key is present
    if (process.env.GEMINI_API_KEY) {
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
        const aiRes = await axios.post(geminiUrl, {
          contents: [{ parts: [{ text: prompt }] }]
        }, { timeout: 15000 });

        const rawText = aiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return res.json({ success: true, source: 'gemini', draft: parsed });
        }
      } catch (aiErr) {
        console.warn('[InspectionReport AI] Gemini call warning, falling back to rule-based drafter:', aiErr.message);
      }
    }

    // Resilient Rule-Based Fallback Drafter
    const sentences = notes.split(/[.\n]+/).map(s => s.trim()).filter(Boolean);
    const fallbackFindings = sentences.slice(0, 3).map((s, idx) => ({
      title: `Finding #${idx + 1}: Technical Observation`,
      description: s.charAt(0).toUpperCase() + s.slice(1) + '.'
    }));

    const fallbackActions = sentences.slice(3).map((s, idx) => ({
      actionItem: `${idx + 1}. Corrective Scope Item`,
      scope: s.charAt(0).toUpperCase() + s.slice(1) + '.'
    }));

    if (fallbackActions.length === 0) {
      fallbackActions.push({
        actionItem: '1. Recommended Rectification & Service',
        scope: 'Carry out comprehensive technical overhaul, replace defected components, and verify operational safety parameters.'
      });
    }

    return res.json({
      success: true,
      source: 'local-engine',
      draft: {
        subject: subject || 'Technical Inspection & Corrective Action Report',
        findingsIntro: `During our comprehensive on-site technical inspection, we identified key mechanical, electrical, and thermal factors affecting system performance and reliability.`,
        findings: fallbackFindings.length > 0 ? fallbackFindings : [
          {
            title: 'Equipment Operating Below Nominal Efficiency',
            description: notes.trim()
          }
        ],
        solutionIntro: `To permanently resolve these deficiencies, ensure equipment longevity, and restore optimal efficiency, we recommend the following scope of work:`,
        actionItems: fallbackActions,
        nextSteps: `Upon client review and approval of this technical recommendation, Global Gate SARL will submit a comprehensive commercial quotation covering all materials, support structures, and certified technical labor.`
      }
    });
  } catch (err) {
    console.error('[InspectionReport AI] Error generating draft:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
