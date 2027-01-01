const express = require("express");
const mongoose = require("mongoose");
const Route = express.Router();

function branchFilter(req) {
  const { branchId } = req.query;
  return branchId && branchId !== 'ALL' ? { branchId } : {};
}
const { authenticate } = require("../Middleware/auth");
const cors = require("cors");
const multer = require("multer");
let customerSchema = require("../model/Model");
let dailyExpenseSchema = require("../model/dailyExpenseSchema");
let dailyReportSchema = require("../model/dailyReportSchema");
let employeeAttendanceShema = require("../model/employeeAttendanceSchema");
let employeeSchema = require("../model/employeeSchema");
let employeeUserSchema = require("../model/employeeUserSchema");
let maintenanceSchema = require("../model/maintenanceSchema");
let itemOutSchema = require("../model/itemOutSchema");
let itemReturnSchema = require("../model/itemReturnSchema");
let planingSchema = require("../model/planingSchema");
let invoiceSchema = require("../model/invoiceSchema");
let estimationSchema = require("../model/estimationSchema");
let commentSchema = require("../model/commentSchema");
let notificationSchema = require("../model/notificationSchema");
let expenseSchema = require("../model/ExpenseSchema");
const { buildCustomerFilter, applyCustomerFilter } = require("../utils/customerFilterUtils");
const { unlockQuotationIfOrphaned } = require("../utils/conversionUnlockUtils");
const { buildSearchDateConditions, buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");
const Fleet = require("../model/fleetSchema");
const {
  findMatchingFleetForMaintenance,
  parseCanonicalNumericBackend,
  sanitizeMaintenanceItemsNumeric
} = require("../utils/fleetAutoLinkUtils");

// CORS OPTIONS
var whitelist = ["http://localhost:8080", "http://localhost:4000"];
var corsOptionsDelegate = function (req, callback) {
  var corsOptions;
  if (whitelist.indexOf(req.header("Origin")) !== -1) {
    corsOptions = {
      origin: "*",
      methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    };
  } else {
    corsOptions = { origin: false }; // disable CORS for this request
  }
  callback(null, corsOptions);
};

Route.route("/maintenance", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const summary = req.query.summary === 'true';
      const projection = {};
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
      if (req.query.customerId) {
        const custFilter = await buildCustomerFilter(req.query.customerId);
        applyCustomerFilter(filter, custFilter);
      }

      const result = await maintenanceSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);


Route.route('/technician-maintenance-Information').get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', technician, isOffice, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const baseScopeQuery = {
      status: { $nin: ['Close', 'Converted', 'Cancel'] },
      Converted: { $nin: [true, 'true'] }
    };
    if (isOffice !== 'true' && technician) {
      baseScopeQuery.technicianAssign = technician;
    }

    const query = { ...baseScopeQuery };

    if (status && status !== 'ALL') {
      const s = status.trim().toLowerCase();
      if (s === 'open') {
        query.status = { $regex: /^open$/i };
      } else if (s === 'pending') {
        query.status = { $regex: /^pending$/i };
      } else if (s === 'reschedule') {
        query.status = { $regex: /^reschedule$/i };
      } else {
        query.status = new RegExp(`^${status.trim()}$`, 'i');
      }
    }
    
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const numClean = search.trim().replace(/^[Ss][Ee][Rr][-_\s]*/, '');
      const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(search)) ? Number(search) : null);

      const searchOr = [
        ...(searchNum !== null ? [{ serviceNumber: searchNum }] : []),
        { serviceName: regex },
        { status: regex },
        { brand: regex },
        { model: regex },
        { serialNo: regex },
        { note: regex },
        { actionTaken: regex },
        { defectDescription: regex },
        { customerName: regex },
        { 'customerName.Customer': regex },
        { 'customerName.customerName': regex },
        { 'customerName.customer': regex },
        { 'customerName.name': regex },
        { 'customerName.companyName': regex },
        { 'customerName.company': regex },
        { 'customerName.customerFullName': regex },
        { 'customerName.clientName': regex },
        { 'customerName.customerPhone': regex },
        { 'customerName.phone': regex },
        { 'customerName.customerEmail': regex },
        { 'customerName.email': regex },
        { 'customerName.billingAddress': regex },
        { 'customerName.address': regex },
        { 'customer.Customer': regex },
        { 'customer.customerName': regex },
        { customer: regex },
        { Customer: regex }
      ].filter(condition => condition !== null);

      query.$and = [{ $or: searchOr }];
    }
    
    const [itemI, totalItem, statusAggregation] = await Promise.all([
      maintenanceSchema.find(query).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean(),
      maintenanceSchema.countDocuments(query),
      maintenanceSchema.aggregate([
        { $match: baseScopeQuery },
        {
          $group: {
            _id: { $toLower: "$status" },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const statusCounts = {
      all: 0,
      open: 0,
      pending: 0,
      reschedule: 0
    };

    statusAggregation.forEach(item => {
      const key = (item._id || '').trim().toLowerCase();
      const cnt = item.count || 0;
      statusCounts.all += cnt;
      if (key === 'open') statusCounts.open += cnt;
      else if (key === 'pending') statusCounts.pending += cnt;
      else if (key === 'reschedule') statusCounts.reschedule += cnt;
    });

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)), statusCounts });
  } catch (error) {
    console.error('Error fetching technician-maintenance-Information:', error);
    res.status(500).json({ message: error.message });
  }
});

Route.route("/maintenance-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, branchId, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build base query for branch scoping (Rule 162: delete query.branchId before HQ $or and combine via $and)
    const query = branchFilter(req);
    const andClauses = [];
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        delete query.branchId;
        andClauses.push({ $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: { $exists: false } }, { branchId: null }] });
      } else {
        query.branchId = branchId;
      }
    } else if (query.branchId === 'HQ') {
      delete query.branchId;
      andClauses.push({ $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: { $exists: false } }, { branchId: null }] });
    }

    // Clone base query for counting all statuses across branch
    const baseBranchQuery = andClauses.length > 0 ? { ...query, $and: [...andClauses] } : { ...query };

    // Status filter
    if (status && status !== 'ALL') {
      const s = status.trim().toLowerCase();
      if (s === 'converted') {
        andClauses.push({
          $or: [
            { Converted: true },
            { Converted: 'true' },
            { status: { $regex: /^converted$/i } }
          ]
        });
      } else if (s === 'close' || s === 'closed') {
        query.status = { $regex: /^close(d)?$/i };
        query.Converted = { $nin: [true, 'true'] };
      } else if (s === 'open') {
        query.status = { $regex: /^open$/i };
        query.Converted = { $nin: [true, 'true'] };
      } else if (s === 'pending') {
        query.status = { $regex: /^pending$/i };
        query.Converted = { $nin: [true, 'true'] };
      } else if (s === 'reschedule' || s === 'rescheduled') {
        query.status = { $regex: /^reschedule(d)?$/i };
        query.Converted = { $nin: [true, 'true'] };
      } else if (s === 'cancel' || s === 'cancelled' || s === 'canceled') {
        query.status = { $regex: /^cancel(l?ed)?$/i };
      } else {
        query.status = new RegExp(`^${status.trim()}$`, 'i');
      }
    }
    if (andClauses.length > 0) {
      query.$and = andClauses;
    }

    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const numClean = search.trim().replace(/^([Mm][Oo]?|[Ss][Ee][Rr])[-_\s]*/, '');
      const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(search)) ? Number(search) : null);

      // Rule 250: When search matches a canonical technicianAssign in this branch, scope technician search
      // to canonical technicianAssign (plus service/customer identity) so hidden note/actionTaken mentions
      // of another technician never cause one order to appear under two different technicians.
      const techMatchExists = searchNum === null
        ? Boolean(await maintenanceSchema.exists({ ...baseBranchQuery, technicianAssign: regex }))
        : false;

      const customerSearchConditions = [
        { customerName: regex },
        { 'customerName.Customer': regex },
        { 'customerName.customerName': regex },
        { 'customerName.customer': regex },
        { 'customerName.name': regex },
        { 'customerName.companyName': regex },
        { 'customerName.company': regex },
        { 'customerName.customerFullName': regex },
        { 'customerName.clientName': regex },
        { 'customerName.customerEmail': regex },
        { 'customerName.email': regex },
        { 'customerName.customerPhone': regex },
        { 'customerName.phone': regex },
        { 'customerName.billingAddress': regex },
        { 'customerName.address': regex },
        { 'customer.Customer': regex },
        { 'customer.customerName': regex },
        { customer: regex },
        { Customer: regex }
      ];

      const searchConditions = techMatchExists
        ? [
            { serviceName: regex },
            { technicianAssign: regex },
            ...customerSearchConditions
          ]
        : [
            ...(searchNum !== null ? [{ serviceNumber: searchNum }] : []),
            { serviceName: regex },
            { technicianAssign: regex },
            { itemDescriptionInfo: regex },
            { status: regex },
            { brand: regex },
            { model: regex },
            { serialNo: regex },
            { note: regex },
            { actionTaken: regex },
            { defectDescription: regex },
            { 'items.itemName': regex },
            { 'items.itemBrand': regex },
            { 'items.itemDescription': regex },
            ...customerSearchConditions,
            ...buildSearchDateConditions(['serviceDate', 'visitDate'], search)
          ];

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: searchConditions }
        ];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          serviceNumber: 'serviceNumber',
          serviceName: 'serviceName',
          customer: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          customerName: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          brand: 'brand',
          model: 'model',
          serialNo: 'serialNo',
          status: 'status',
          defectDescription: 'defectDescription',
          itemDescriptionInfo: 'itemDescriptionInfo',
          technicianAssign: 'technicianAssign',
          dateField: 'serviceDate',
          serviceDate: 'serviceDate',
          visitDate: 'visitDate',
          date: 'serviceDate',
          action: 'action',
          totalInvoice: 'totalInvoice',
          subTotal: 'subTotal'
        },
        dateFields: ['dateField', 'serviceDate', 'visitDate', 'date'],
        numericFields: ['serviceNumber', 'totalInvoice', 'subTotal']
      });
      mergeQueryCondition(query, colCond);
    }

    const [itemI, totalItem, statusAggregation] = await Promise.all([
      maintenanceSchema.find(query).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean(),
      maintenanceSchema.countDocuments(query),
      maintenanceSchema.aggregate([
        { $match: baseBranchQuery },
        {
          $project: {
            isConverted: {
              $or: [
                { $eq: ["$Converted", true] },
                { $eq: ["$Converted", "true"] },
                { $eq: [{ $toLower: "$status" }, "converted"] }
              ]
            },
            statusLower: { $toLower: "$status" }
          }
        },
        {
          $group: {
            _id: {
              $cond: [
                "$isConverted",
                "converted",
                "$statusLower"
              ]
            },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const statusCounts = {
      all: 0,
      open: 0,
      pending: 0,
      pendingVerification: 0,
      close: 0,
      converted: 0,
      reschedule: 0,
      cancel: 0
    };

    statusAggregation.forEach(item => {
      const key = (item._id || '').trim().toLowerCase();
      const cnt = item.count || 0;
      statusCounts.all += cnt;
      if (key === 'open') statusCounts.open += cnt;
      else if (key === 'pending') statusCounts.pending += cnt;
      else if (key === 'pending verification') statusCounts.pendingVerification += cnt;
      else if (key === 'close' || key === 'closed') statusCounts.close += cnt;
      else if (key === 'converted') statusCounts.converted += cnt;
      else if (key === 'reschedule' || key === 'rescheduled') statusCounts.reschedule += cnt;
      else if (key === 'cancel' || key === 'cancelled' || key === 'canceled') statusCounts.cancel += cnt;
    });

    res.status(200).json({
      itemI,
      totalItem,
      totalPages: Math.ceil(totalItem / Number(limit)),
      statusCounts
    });
  } catch (error) {
    console.error("Error fetching maintenance-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

Route.route("/get-last-saved-maintenance").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL'
      ? (branchId === 'HQ'
          ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
          : { branchId })
      : {};
    const last = await maintenanceSchema.findOne(query).sort({ serviceNumber: -1 }).exec();
    res.json(last);
  } catch (error) {
    next(error);
  }
});

function isValidCustomer(customerName) {
  if (!customerName) return false;
  if (typeof customerName === 'string') {
    const trimmed = customerName.trim();
    return trimmed.length > 0 && trimmed.toLowerCase() !== 'undefined' && trimmed.toLowerCase() !== 'null' && !trimmed.toLowerCase().includes('unknown customer');
  }
  if (typeof customerName === 'object') {
    const name = customerName.customerName || customerName.Customer || customerName.name;
    if (typeof name === 'string') {
      const trimmed = name.trim();
      return trimmed.length > 0 && trimmed.toLowerCase() !== 'undefined' && trimmed.toLowerCase() !== 'null' && !trimmed.toLowerCase().includes('unknown customer');
    }
  }
  return false;
}

// Create maintenance
const parseSafeDate = (v, nullable = false) => {
  if (!v) return nullable ? null : new Date();
  if (v instanceof Date && !isNaN(v.getTime())) return v;
  if (typeof v === 'object') {
    if (v.$d instanceof Date && !isNaN(v.$d.getTime())) return v.$d;
    if (v['$y'] !== undefined) {
      const d = new Date(Number(v['$y']), Number(v['$M'] !== undefined ? v['$M'] : 0), Number(v['$D'] !== undefined ? v['$D'] : 1), Number(v['$H'] !== undefined ? v['$H'] : 0), Number(v['$m'] !== undefined ? v['$m'] : 0), Number(v['$s'] !== undefined ? v['$s'] : 0));
      if (!isNaN(d.getTime())) return d;
    }
  }
  const d = new Date(v);
  return isNaN(d.getTime()) ? (nullable ? null : new Date()) : d;
};

Route.route("/create-maintenance").post(async (req, res, next) => {
  req.body.serviceDate = parseSafeDate(req.body.serviceDate, false);
  if (req.body.visitDate) {
    req.body.visitDate = parseSafeDate(req.body.visitDate, true);
  }
  const { customerName,serviceNumber,action,
    serviceName,serviceDate,laborQty,totalLaborFeesGenerale,
    technicianAssign,note,totalLaborFees,laborPercentage,totalDiscount,laborDiscount,
    visitDate,status,items,itemDescriptionInfo,brand,actionTaken,model,
    warranty,serialNo,defectDescription,adjustment,adjustmentNumber,
    totalInvoice,subTotal,Create,Converted,ReferenceName,
    includeAssetControl, assetControlReport, includeLetter, attachedLetter} = req.body;

  if (!isValidCustomer(customerName)) {
    return res.status(400).json({ message: "Customer Name is required." });
  }

  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const branchId = req.body.branchId || req.query.branchId || 'HQ';

    // Rule 160: Prevent duplicate Quotation -> Maintenance conversion
    if (isValidObjectId(ReferenceName)) {
      const srcEst = await estimationSchema.findById(ReferenceName).select('status estimateName').lean();
      if (srcEst && /^converted$/i.test(String(srcEst.status || ''))) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `Quotation ${srcEst.estimateName || ''} has already been converted.`
        });
      }
    }

    const matchStage = branchId === 'HQ'
      ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
      : { branchId };

    // Use $max aggregation
    const aggResult = await maintenanceSchema.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: '$serviceNumber' } } }
    ]);
    const maxServiceNumber = aggResult.length > 0 ? (aggResult[0].maxNum || 0) : 0;

    const finalServiceNumber = (serviceNumber && serviceNumber > maxServiceNumber)
      ? serviceNumber
      : maxServiceNumber + 1;

    const digits = String(finalServiceNumber).padStart(6, '0');
    const finalServiceName = 'M-' + digits;

    // Rule 255: Sanitize accidental "O.4" typos in item quantities & auto-link matching fleet vehicle
    const sanitizedItems = sanitizeMaintenanceItemsNumeric(items);
    let resolvedFleetId = req.body.fleetId || null;
    let resolvedFleetPlate = req.body.fleetPlateNumber || '';
    let resolvedFleetVehicleName = req.body.fleetVehicleName || '';
    if (!resolvedFleetId) {
      try {
        const matchedFleet = await findMatchingFleetForMaintenance(
          Fleet,
          {
            serialNo,
            plateNumber: req.body.plateNumber,
            fleetPlateNumber: resolvedFleetPlate,
            itemDescriptionInfo,
            branchId
          },
          branchId
        );
        if (matchedFleet) {
          resolvedFleetId = matchedFleet._id;
          resolvedFleetPlate = matchedFleet.plateNumber || '';
          resolvedFleetVehicleName = `${matchedFleet.carMake || ''} ${matchedFleet.carModel || ''} (${matchedFleet.plateNumber || ''})`.trim();
        }
      } catch (autoLinkErr) {
        console.error('Auto-link fleet on create-maintenance error (non-blocking):', autoLinkErr.message);
      }
    }

    const result = await maintenanceSchema.create({
      customerName, serviceNumber: finalServiceNumber,
      serviceName: finalServiceName, serviceDate, laborQty, totalLaborFeesGenerale, action,
      technicianAssign, note, totalLaborFees, laborPercentage, totalDiscount, laborDiscount,
      visitDate, status, items: sanitizedItems, itemDescriptionInfo, brand, actionTaken, model,
      warranty, serialNo, defectDescription, adjustment, adjustmentNumber,
      totalInvoice, subTotal, Create, Converted, ReferenceName,
      includeAssetControl: !!includeAssetControl,
      assetControlReport: assetControlReport || {},
      branchId,
      fleetId: resolvedFleetId,
      fleetPlateNumber: resolvedFleetPlate,
      fleetVehicleName: resolvedFleetVehicleName,
      includeLetter: Boolean(includeLetter),
      attachedLetter: typeof attachedLetter === 'string' ? attachedLetter.trim() : ''
    });
    if (result && result._id && String(result.technicianAssign || '').trim()) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      dispatchErpWebhook('maintenance.assigned', {
        id: String(result._id),
        serviceNumber: result.serviceNumber,
        serviceName: result.serviceName,
        status: result.status,
        technicianAssign: result.technicianAssign,
        visitDate: result.visitDate || result.serviceDate,
        customerName: typeof result.customerName === 'string'
          ? result.customerName
          : (result.customerName?.Customer || result.customerName?.customerName || ''),
        itemDescriptionInfo: result.itemDescriptionInfo || '',
        defectDescription: result.defectDescription || '',
        branchId: result.branchId || branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: result.branchId || branchId || 'HQ' });
    }
    res.json({ data: result, message: "Data successfully added.", status: 200 });
  } catch (error) {
    next(error);
  }
});

// Rule 23 & Rule 162: Server-side Technician financial privacy enforcement
function isTechnicianJwtUser(reqUser) {
  if (!reqUser) return false;
  const uname = String(reqUser.employeeName || reqUser.userName || '').trim().toUpperCase();
  if (uname === 'GG') return false;
  const role = String(reqUser.role || '').trim().toUpperCase();
  const dept = String(reqUser.department || '').trim().toUpperCase();
  return role === 'TECHNICIAN' || role === 'TECHNICIEN' || dept.includes('TECH');
}

function stripMaintenanceFinancialsForTech(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.subTotal;
  delete obj.totalInvoice;
  delete obj.totalLaborFees;
  delete obj.totalLaborFeesGenerale;
  delete obj.adjustmentNumber;
  delete obj.laborDiscount;
  delete obj.totalDiscount;
  if (Array.isArray(obj.items)) {
    obj.items = obj.items.map((it) => {
      if (!it || typeof it !== 'object') return it;
      const clean = { ...it };
      delete clean.itemCost;
      delete clean.itemRate;
      delete clean.itemAmount;
      delete clean.totalAmount;
      delete clean.totalCost;
      delete clean.totalGenerale;
      delete clean.discount;
      delete clean.itemDiscount;
      delete clean.percentage;
      return clean;
    });
  }
  return obj;
}

Route.route("/get-maintenance/:id").get(async (req, res, next) => {
  await maintenanceSchema
    .findById(req.params.id)
    .then((result) => {
      const payload = isTechnicianJwtUser(req.user)
        ? stripMaintenanceFinancialsForTech(result)
        : result;
      res.json({
        data: payload,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});


// TECHNICIAN RESTRICTED UPDATE (Rule 162: preserves itemDiscount & recalculates subTotal/totalInvoice server-side)
Route.route('/technician-update-maintenance/:id').put(async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const maintenanceModel = mongoose.model('maintenanceSchema');

    const existing = await maintenanceModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ msg: 'Maintenance not found' });
    }
    if (existing.status === 'Close' || existing.Converted) {
      return res.status(403).json({ msg: 'Cannot edit closed or converted maintenance order' });
    }

    const { actionTaken, note, items, status, action } = req.body;
    const allowedStatus = (status === 'Pending' || status === 'Open') ? status : 'Open';

    // Map existing line prices so technician submissions cannot zero out hidden rates/costs/discounts
    const existingByRow = new Map();
    const existingByItemId = new Map();
    (Array.isArray(existing.items) ? existing.items : []).forEach((it) => {
      if (it?.idRow) existingByRow.set(String(it.idRow), it);
      const idStr = it?.itemName?._id ? String(it.itemName._id) : '';
      if (idStr) existingByItemId.set(idStr, it);
    });

    const savedItems = [];
    let computedSubTotal = 0;
    if (Array.isArray(items)) {
      for (const reqItem of items) {
        const hasName = reqItem.itemName && (reqItem.itemName._id || reqItem.itemName.itemName);
        const hasDesc = reqItem.newDescription !== undefined && reqItem.newDescription !== null;
        if (!hasName && !hasDesc) continue;

        const idStr = reqItem.itemName && reqItem.itemName._id ? String(reqItem.itemName._id) : '';
        const prevLine = (reqItem.idRow && existingByRow.get(String(reqItem.idRow))) || (idStr ? existingByItemId.get(idStr) : null);

        const qty = Math.max(0, parseCanonicalNumericBackend(reqItem.itemQty, 0));
        const rate = parseFloat(reqItem.itemRate) > 0 ? parseFloat(reqItem.itemRate) : (parseFloat(prevLine?.itemRate) || 0);
        const cost = parseFloat(reqItem.itemCost) > 0 ? parseFloat(reqItem.itemCost) : (parseFloat(prevLine?.itemCost) || 0);
        const itemDiscount = reqItem.itemDiscount !== undefined && reqItem.itemDiscount !== ''
          ? (parseFloat(reqItem.itemDiscount) || 0)
          : (parseFloat(prevLine?.itemDiscount) || 0);
        const totalAmount = Math.round((qty * rate) * 100) / 100;
        const discount = totalAmount * itemDiscount;
        const percentage = Math.round((discount / 100) * 100) / 100;
        const itemAmount = Math.round((totalAmount - percentage) * 100) / 100;
        computedSubTotal += itemAmount;

        const itemToSave = {
          ...(prevLine || {}),
          idRow: reqItem.idRow,
          itemName: reqItem.itemName || { _id: '', itemName: '' },
          itemDescription: reqItem.itemDescription || '',
          itemQty: qty,
          itemRate: rate,
          itemCost: cost,
          itemDiscount,
          itemAmount,
          totalAmount,
          discount,
          percentage,
          itemBuy: parseFloat(reqItem.itemBuy) || qty,
          stock: parseFloat(reqItem.stock) || parseFloat(prevLine?.stock) || 0,
        };
        if (hasDesc) {
          itemToSave.newDescription = reqItem.newDescription;
        }
        savedItems.push(itemToSave);
      }
    }

    const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
    const finalSubTotal = round2(computedSubTotal);
    const laborTotal = parseFloat(existing.totalLaborFeesGenerale) || 0;
    const finalTotalInvoice = round2(finalSubTotal + laborTotal);

    const updateData = {
      status: allowedStatus,
      action: action || existing.action,
      actionTaken: actionTaken !== undefined ? actionTaken : existing.actionTaken,
      note: note !== undefined ? note : existing.note,
      items: savedItems,
      subTotal: finalSubTotal,
      totalInvoice: finalTotalInvoice,
    };

    const result = await maintenanceModel.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );

    res.json({
      data: isTechnicianJwtUser(req.user) ? stripMaintenanceFinancialsForTech(result) : result,
      msg: 'Data successfully updated by Technician.',
    });
  } catch (error) {
    console.error('Technician update error:', error);
    next(error);
  }
});

Route.route("/update-maintenance/:id").put(async (req, res, next) => {
  try {
    const updatePayload = { ...req.body };
    // Rule 249: Strip immutable system fields so MongoDB $set never rejects or corrupts updates
    delete updatePayload._id;
    delete updatePayload.__v;
    delete updatePayload.tenantId;
    delete updatePayload.createdAt;
    delete updatePayload.updatedAt;

    if (updatePayload.serviceDate !== undefined) {
      updatePayload.serviceDate = parseSafeDate(updatePayload.serviceDate, false);
    }
    if (updatePayload.visitDate !== undefined) {
      updatePayload.visitDate = parseSafeDate(updatePayload.visitDate, true);
    }
    
    // If customerName is explicitly passed but invalid/empty/blank, do NOT wipe out existing customer in DB
    if ('customerName' in updatePayload) {
      if (!isValidCustomer(updatePayload.customerName)) {
        delete updatePayload.customerName;
      }
    }

    if ('includeLetter' in updatePayload) {
      updatePayload.includeLetter = Boolean(updatePayload.includeLetter);
    }
    if ('attachedLetter' in updatePayload) {
      updatePayload.attachedLetter = typeof updatePayload.attachedLetter === 'string' ? updatePayload.attachedLetter.trim() : '';
    }

    // Rule 255: Sanitize accidental "O.4" typos in item quantities on save
    if (Array.isArray(updatePayload.items)) {
      updatePayload.items = sanitizeMaintenanceItemsNumeric(updatePayload.items);
    }

    // Rule 255: Auto-link unlinked maintenance orders when plate/serial/description cleanly matches a fleet vehicle
    if (
      updatePayload.fleetId === undefined &&
      ('serialNo' in updatePayload || 'itemDescriptionInfo' in updatePayload || 'plateNumber' in updatePayload || 'fleetPlateNumber' in updatePayload)
    ) {
      try {
        const existingForFleet = await maintenanceSchema
          .findById(req.params.id)
          .select('fleetId fleetUnlinkedIds serialNo itemDescriptionInfo fleetPlateNumber branchId')
          .lean();
        if (existingForFleet && !existingForFleet.fleetId) {
          const candidateDoc = {
            ...existingForFleet,
            ...updatePayload
          };
          const matchedFleet = await findMatchingFleetForMaintenance(Fleet, candidateDoc, candidateDoc.branchId);
          if (matchedFleet) {
            updatePayload.fleetId = matchedFleet._id;
            updatePayload.fleetPlateNumber = matchedFleet.plateNumber || '';
            updatePayload.fleetVehicleName = `${matchedFleet.carMake || ''} ${matchedFleet.carModel || ''} (${matchedFleet.plateNumber || ''})`.trim();
          }
        }
      } catch (autoLinkErr) {
        console.error('Auto-link fleet on update-maintenance error (non-blocking):', autoLinkErr.message);
      }
    }

    // Rule 249 & Rule 250: Unconditionally overwrite assetControlReport.technicianName and $unset legacy
    // technician / technicianName fields whenever technicianAssign is updated so only ONE canonical technician exists.
    const hasTechField =
      'technicianAssign' in updatePayload ||
      'technicianName' in updatePayload ||
      'technician' in updatePayload;
    const unsetFields = {};
    if (hasTechField) {
      const existingMaint = await maintenanceSchema
        .findById(req.params.id)
        .select('technicianAssign assetControlReport')
        .lean();
      const rawTech =
        updatePayload.technicianAssign !== undefined
          ? updatePayload.technicianAssign
          : (updatePayload.technicianName !== undefined ? updatePayload.technicianName : updatePayload.technician);
      const resolvedTech = typeof rawTech === 'object' && rawTech !== null
        ? String(rawTech.employeeName || rawTech.name || '').trim()
        : String(rawTech || '').trim();
      updatePayload.technicianAssign = resolvedTech;

      const baseReport =
        updatePayload.assetControlReport && typeof updatePayload.assetControlReport === 'object'
          ? { ...updatePayload.assetControlReport }
          : (existingMaint?.assetControlReport && typeof existingMaint.assetControlReport === 'object'
              ? { ...existingMaint.assetControlReport }
              : {});
      baseReport.technicianName = resolvedTech;
      updatePayload.assetControlReport = baseReport;

      delete updatePayload.technician;
      delete updatePayload.technicianName;
      unsetFields.technician = '';
      unsetFields.technicianName = '';
    }

    const updateOps = Object.keys(unsetFields).length > 0
      ? { $set: updatePayload, $unset: unsetFields }
      : { $set: updatePayload };

    const result = await maintenanceSchema.findByIdAndUpdate(
      req.params.id,
      updateOps,
      { new: true }
    );
    if (result && result._id) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      const statusLower = String(result.status || '').trim().toLowerCase();
      const baseMaintPayload = {
        id: String(result._id),
        serviceNumber: result.serviceNumber,
        serviceName: result.serviceName,
        status: result.status,
        technicianAssign: result.technicianAssign || '',
        visitDate: result.visitDate || result.serviceDate,
        customerName: typeof result.customerName === 'string'
          ? result.customerName
          : (result.customerName?.Customer || result.customerName?.customerName || ''),
        itemDescriptionInfo: result.itemDescriptionInfo || '',
        branchId: result.branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      };
      if (statusLower === 'close' || statusLower === 'closed') {
        dispatchErpWebhook('maintenance.closed', baseMaintPayload, {
          tenantId: req.tenantId,
          branchId: baseMaintPayload.branchId,
        });
      } else if (hasTechField && String(result.technicianAssign || '').trim()) {
        dispatchErpWebhook('maintenance.assigned', baseMaintPayload, {
          tenantId: req.tenantId,
          branchId: baseMaintPayload.branchId,
        });
      }
    }
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-maintenance/:id").delete(async (req, res, next) => {
  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid Maintenance ID." });
    }
    const safeObjId = toSafeObjectId(id);
    const idVariants = [String(id), safeObjId].filter(Boolean);

    // Rule 160: Never silently delete linked Invoices (including Paid invoices); block if linked records exist
    const [linkedInv, linkedOut, linkedRet, linkedExp] = await Promise.all([
      invoiceSchema.findOne({ ReferenceName: { $in: idVariants }, status: { $nin: ['Void', 'Voided'] } }).select('invoiceName').lean(),
      itemOutSchema.findOne({ 'reference._id': { $in: idVariants } }).select('outNumber').lean(),
      itemReturnSchema.findOne({ 'reference._id': { $in: idVariants } }).select('outNumber').lean(),
      expenseSchema.findOne({ 'accountNameInfo._id': { $in: idVariants } }).select('expenseNumber').lean()
    ]);

    if (linkedInv) {
      return res.status(400).json({
        error: `Cannot delete Maintenance Order because it has a linked Invoice (${linkedInv.invoiceName || 'linked'}). Please delete or void the invoice first.`
      });
    }
    if (linkedOut) {
      return res.status(400).json({
        error: `Cannot delete Maintenance Order because it has linked Item Out records. Please delete them first.`
      });
    }
    if (linkedRet) {
      return res.status(400).json({
        error: `Cannot delete Maintenance Order because it has linked Item Return records. Please delete them first.`
      });
    }
    if (linkedExp) {
      return res.status(400).json({
        error: `Cannot delete Maintenance Order because it has linked Daily Expenses. Please delete them first.`
      });
    }

    const maint = await maintenanceSchema.findById(id).lean();
    await maintenanceSchema.findByIdAndRemove(id);
    // Rule 187: Unlock source Quotation if no other active converted document remains linked
    await unlockQuotationIfOrphaned([maint && maint.ReferenceName], id);
    res.json({ msg: "Data successfully deleted." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-maintenance-related-info/:id").get(async (req, res, next) => {
  try {
    const id = req.params.id;
    const { isValidObjectId, toSafeObjectId } = require("../utils/objectIdUtils");
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid maintenance ID." });
    }
    const maintenanceData = await maintenanceSchema.findOne({ _id: id }).lean();
    const refName = maintenanceData ? maintenanceData.ReferenceName : null;
    const objectId = toSafeObjectId(id);

    const refQuery = objectId ? { $or: [{ "reference._id": id }, { "reference._id": objectId }] } : { "reference._id": id };
    const projectQuery = objectId ? { $or: [{ "projectName._id": id }, { "projectName._id": objectId }] } : { "projectName._id": id };
    const expenseQuery = objectId ? { $or: [{ "accountNameInfo._id": id }, { "accountNameInfo._id": objectId }] } : { "accountNameInfo._id": id };
    const [itemOuts, itemReturns, planings, invoices, comments, notifications, expenses] = await Promise.all([
      itemOutSchema.find(refQuery).lean(),
      itemReturnSchema.find(refQuery).lean(),
      planingSchema.find(projectQuery).lean(),
      refName ? invoiceSchema.find({ $or: [{ invoiceName: refName }, { ReferenceName: id }] }).lean() : invoiceSchema.find({ ReferenceName: id }).lean(),
      commentSchema.find({ "CommentInfo.idInfo": id }).lean(),
      notificationSchema.find({ idInfo: id }).lean(),
      expenseSchema.find(expenseQuery).lean()
    ]);
    res.json({
      data: {
        itemOuts: itemOuts || [],
        itemReturns: itemReturns || [],
        planings: planings || [],
        invoices: invoices || [],
        comments: comments || [],
        notifications: notifications || [],
        expenses: expenses || []
      },
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = Route;
