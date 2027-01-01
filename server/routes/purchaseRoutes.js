const express = require("express");
const Route = express.Router();

function branchFilter(req) {
  const { branchId } = req.query;
  return branchId && branchId !== 'ALL' ? { branchId } : {};
}
const { authenticate } = require("../Middleware/auth");
const { toSafeObjectId, cleanParamString } = require("../utils/objectIdUtils");
const { buildStrictPurchaseProjectFilter } = require("../utils/projectIsolationUtils");
const { allocateNextPurchaseNumber } = require("../utils/purchaseNumberUtils");
const { unlockQuotationIfOrphaned, unlockInvoiceIfOrphaned } = require("../utils/conversionUnlockUtils");
const { buildSearchDateConditions, buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");
const cors = require("cors");
const multer = require("multer");
let customerSchema = require("../model/Model");
let dailyExpenseSchema = require("../model/dailyExpenseSchema");
let dailyReportSchema = require("../model/dailyReportSchema");
let employeeAttendanceShema = require("../model/employeeAttendanceSchema");
let employeeSchema = require("../model/employeeSchema");
let employeeUserSchema = require("../model/employeeUserSchema");
let invoiceSchema = require("../model/invoiceSchema");
let itemSchema = require("../model/itemSchema");
let paymentSchema = require("../model/paymentSchema");
let purchaseSchema = require("../model/purchaseSchema");
let recurringInvoiceSchema = require("../model/recurringInvoiceSchema");
let retainerInvoiceSchema = require("../model/retainerInvoiceSchema");
let companyProfileSchema = require("../model/companyProfileSchema");
let estimationSchema = require("../model/estimationSchema");
let projectSchema = require("../model/projectSchema");
let expenseSchema = require("../model/ExpenseSchema");
let dailyExpensesMonthlyTotalSchema = require("../model/dailyExpensesMonthlyTotalSchema");
let maintenanceSchema = require("../model/maintenanceSchema");
let dailyExpensesCategorySchema = require("../model/dailyExpensesCategorySchema");
let rateSchema = require("../model/rateSchema");
let itemCodeSchema = require("../model/itemCodeSchema");
let itemOutSchema = require("../model/itemOutSchema");
let commentSchema = require("../model/commentSchema");
let hiddenSchema = require("../model/hiddenSchema");
let imageSchema = require("../model/imageSchema");
let cashSchema = require("../model/cashSchema");
let itemPurchaseSchema = require("../model/itemPurchaseSchema");
let itemUnitSchema = require("../model/itemUnitSchema");
let itemReturnSchema = require("../model/itemReturnSchema");
let payRollSchema = require("../model/payRollSchema");
let paymentRateSchema = require("../model/paymentRateSchema");
let grantAccessSchema = require("../model/grantAccessSchema");
let messageSchema = require("../model/messageSchema");
let notificationSchema = require("../model/notificationSchema");
let purchaseOrderSchema = require("../model/purchaseOrderSchema");
let planingSchema = require("../model/planingSchema");
let posSchema = require("../model/posSchema");
let departmentSchema = require("../model/departmentSchema");
let SupplierSchema = require("../model/suppliersSchema");
let RateReturnSchema = require("../model/rateReturnSchema");
const { buildCustomerFilter, applyCustomerFilter } = require("../utils/customerFilterUtils");

const { object } = require("joi");
const { default: mongoose } = require("mongoose");

function uppercaseItemsList(items) {
  if (!Array.isArray(items)) return items;
  return items.map(it => {
    if (!it) return it;
    const clean = { ...it };
    if (typeof clean.itemDescription === 'string') clean.itemDescription = clean.itemDescription.toUpperCase();
    if (typeof clean.newDescription === 'string') {
      if (clean.newDescription.trim() === '') {
        delete clean.newDescription;
      } else {
        clean.newDescription = clean.newDescription.toUpperCase();
      }
    }
    if (clean.itemName && typeof clean.itemName === 'object' && typeof clean.itemName.itemName === 'string') {
      clean.itemName = { ...clean.itemName, itemName: clean.itemName.itemName.toUpperCase() };
    }
    return clean;
  });
}

// Auto-cleanup accidental empty newDescription strings on items
(async () => {
  try {
    const emptyDocs = await purchaseSchema.find({
      'items.newDescription': ''
    }).limit(1000);
    for (const doc of (emptyDocs || [])) {
      let modified = false;
      for (const it of (doc.items || [])) {
        if (typeof it.newDescription === 'string' && it.newDescription.trim() === '' && it.itemName) {
          delete it.newDescription;
          modified = true;
        }
      }
      if (modified) {
        doc.markModified('items');
        await doc.save();
      }
    }
  } catch (err) {
    console.warn('Auto-cleanup empty newDescription warning:', err.message);
  }
})();

// Auto-repair legacy lowercase item descriptions in purchaseSchema & purchaseOrderSchema
(async () => {
  try {
    const pDocs = await purchaseSchema.find({
      $or: [
        { 'items.itemDescription': { $regex: /[a-z]/ } },
        { 'items.newDescription': { $regex: /[a-z]/ } }
      ]
    }).limit(1000);
    for (const doc of (pDocs || [])) {
      let modified = false;
      for (const it of (doc.items || [])) {
        if (typeof it.itemDescription === 'string' && /[a-z]/.test(it.itemDescription)) {
          it.itemDescription = it.itemDescription.toUpperCase();
          modified = true;
        }
        if (typeof it.newDescription === 'string' && /[a-z]/.test(it.newDescription)) {
          it.newDescription = it.newDescription.toUpperCase();
          modified = true;
        }
      }
      if (modified) {
        await purchaseSchema.updateOne({ _id: doc._id }, { $set: { items: doc.items } });
      }
    }

    const poDocs = await purchaseOrderSchema.find({
      $or: [
        { 'itemsQtyArray.itemDescription': { $regex: /[a-z]/ } },
        { 'itemsQtyArray.newDescription': { $regex: /[a-z]/ } }
      ]
    }).limit(1000);
    for (const doc of (poDocs || [])) {
      let modified = false;
      for (const it of (doc.itemsQtyArray || [])) {
        if (typeof it.itemDescription === 'string' && /[a-z]/.test(it.itemDescription)) {
          it.itemDescription = it.itemDescription.toUpperCase();
          modified = true;
        }
        if (typeof it.newDescription === 'string' && /[a-z]/.test(it.newDescription)) {
          it.newDescription = it.newDescription.toUpperCase();
          modified = true;
        }
      }
      if (modified) {
        await purchaseOrderSchema.updateOne({ _id: doc._id }, { $set: { itemsQtyArray: doc.itemsQtyArray } });
      }
    }
  } catch (err) {
    console.error('[SYS] Auto-repair purchase/PO lowercase error:', err);
  }
})();

// const nodemailer = require('nodemailer');
// const crypto = require('crypto');
// const bcrypt = require('bcrypt');
// const employeeUserSchema = require('path/to/employeeUserSchema'); // Replace with your user schema
// const transporter = nodemailer.createTransport(/* Your email configuration */); // Setup your transporter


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



// --- DELETE BRANCH ---

Route.route("/purchase", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const summary = req.query.summary === 'true';
      const projection = summary ? {
        purchaseNumber: 1,
        purchaseName: 1,
        purchaseDate: 1,
        purchaseAmount1: 1,
        purchaseAmount2: 1,
        total: 1,
        totalFC: 1,
        totalUSD: 1,
        status: 1,
        statusInfo: 1,
        customerName: 1,
        projectId: 1,
        projectName: 1,
        description: 1,
        noteInfo: 1,
        estimateDefect: 1,
        estimateSubject: 1,
        ReferenceName: 1,
        ReferenceName2: 1,
        items: 1,
        branchId: 1,
        _id: 1,
        supplierName: 1,
        payments: 1
      } : {};
      const filter = {};
      const andConditions = [];
      if (req.query.branchId && req.query.branchId !== 'ALL') {
        if (req.query.branchId === 'HQ') {
          andConditions.push({
            $or: [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }]
          });
        } else {
          filter.branchId = req.query.branchId;
        }
      }
      // Rule 180 + Rule 240: Strict 1-to-1 project isolation with normalized PUR-XXXXX fallback
      const strictProjFilter = buildStrictPurchaseProjectFilter({
        projectId: req.query.projectId,
        projectName: req.query.projectName,
        projectNumber: req.query.projectNumber,
        purchaseNumbers: req.query.purchaseNumbers
      });
      if (strictProjFilter) {
        andConditions.push(strictProjFilter);
      }
      if (andConditions.length === 1) {
        Object.assign(filter, andConditions[0]);
      } else if (andConditions.length > 1) {
        filter.$and = andConditions;
      }

      if (req.query.customerId) {
        const custFilter = await buildCustomerFilter(req.query.customerId);
        applyCustomerFilter(filter, custFilter);
      }

      const result = await purchaseSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/get-last-saved-purchase").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await purchaseSchema.findOne(query).sort({
    purchaseNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create purchase
Route.route("/create-purchase").post(async (req, res, next) => {
  if (!req.body.customerName || !req.body.customerName.customerName || req.body.customerName.customerName.includes("Unknown Customer")) {
    if (req.body.ReferenceName2) {
      try {
        const purchaseSchema = require('../model/purchaseSchema');
        const purchase = await purchaseSchema.findById(req.body.ReferenceName2);
        if (purchase && purchase.customerName && purchase.customerName.customerName) {
          req.body.customerName = purchase.customerName;
        } else {
          req.body.customerName = { customerName: "Unknown Customer (Recovered)", billingAddress: "N/A", billingCity: "N/A" };
        }
      } catch(err) {
        req.body.customerName = { customerName: "Unknown Customer (Recovered)", billingAddress: "N/A", billingCity: "N/A" };
      }
    } else {
      req.body.customerName = { customerName: "Unknown Customer (Recovered)", billingAddress: "N/A", billingCity: "N/A" };
    }
  }

 // await purchaseSchema
 const { customerName,purchaseNumber,noteInfo,estimateDefect,estimateSubject,
  purchaseName,projectName,description,Position,
  purchaseDate,status,statusInfo,items,purchaseAmount1,
  purchaseAmount2,Create,ReferenceName,ReferenceName2,includeLetter,attachedLetter} = req.body;
  const finalItems = uppercaseItemsList(items);
  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const branchId = req.body.branchId || req.query.branchId || 'HQ';

    // Rule 240: Resolve & lock canonical projectId (ObjectId) on Purchase Request creation
    let resolvedProjectId = toSafeObjectId(req.body.projectId) || toSafeObjectId(projectName && typeof projectName === 'object' ? projectName._id : null);
    if (!resolvedProjectId && isValidObjectId(ReferenceName2)) {
      const refProj = await projectSchema.findById(ReferenceName2).select('_id').lean().catch(() => null);
      if (refProj?._id) resolvedProjectId = refProj._id;
    }
    const normalizedProjectName =
      projectName && typeof projectName === 'object'
        ? { ...projectName, _id: projectName._id || (resolvedProjectId ? String(resolvedProjectId) : '') }
        : projectName;

    // Rule 160: Prevent duplicate Quotation -> Project/Purchase Request conversion
    if (isValidObjectId(ReferenceName)) {
      const srcEst = await estimationSchema.findById(ReferenceName).select('status estimateName').lean();
      if (srcEst && /^converted$/i.test(String(srcEst.status || ''))) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `Quotation ${srcEst.estimateName || ''} has already been converted.`
        });
      }
    }

    const cleanRefName = cleanParamString(ReferenceName);
    const cleanRefName2 = cleanParamString(ReferenceName2);
    // Rule 245: Atomic per-(tenantId, branchId) purchaseNumber allocation with E11000 retry loop
    const requestedNum = Number(purchaseNumber) || 0;
    let createdPur = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const finalNumber = await allocateNextPurchaseNumber(purchaseSchema, {
        tenantId: req.tenantId || req.user?.tenantId,
        branchId,
        requestedNumber: attempt === 0 ? requestedNum : undefined,
      });
      const finalPurName = 'PUR-' + String(finalNumber).padStart(6, '0');
      try {
        createdPur = await purchaseSchema.create({
          customerName,
          purchaseNumber: finalNumber,
          purchaseName: finalPurName,
          projectId: resolvedProjectId || null,
          projectName: normalizedProjectName, description, noteInfo, estimateDefect, estimateSubject,
          purchaseDate, status, statusInfo, items: finalItems, purchaseAmount1, Position,
          purchaseAmount2, Create, ReferenceName: cleanRefName, ReferenceName2: cleanRefName2,
          includeLetter: Boolean(includeLetter),
          attachedLetter: typeof attachedLetter === 'string' ? attachedLetter.trim() : '',
          branchId
        });
        break;
      } catch (createErr) {
        if (createErr && createErr.code === 11000 && attempt < 4) continue;
        throw createErr;
      }
    }

    res.json({
      data: createdPur,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (error) {
    next(error);
  }
});

Route.route("/get-purchase/:id").get(async (req, res, next) => {
  await purchaseSchema
    .findById(req.params.id, req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/update-purchase/:id").put(async (req, res, next) => {
  try {
    const { toSafeObjectId } = require('../utils/objectIdUtils');
    const updatePayload = { ...req.body };
    // Rule 240: Keep canonical projectId synced whenever projectName._id or projectId is supplied
    const resolvedUpdProjId =
      toSafeObjectId(updatePayload.projectId) ||
      toSafeObjectId(updatePayload.projectName && typeof updatePayload.projectName === 'object' ? updatePayload.projectName._id : null);
    if (resolvedUpdProjId) {
      updatePayload.projectId = resolvedUpdProjId;
      if (updatePayload.projectName && typeof updatePayload.projectName === 'object' && !updatePayload.projectName._id) {
        updatePayload.projectName = { ...updatePayload.projectName, _id: String(resolvedUpdProjId) };
      }
    }
    if (updatePayload.items) {
      updatePayload.items = uppercaseItemsList(updatePayload.items);
    }
    if (updatePayload.purchaseNumber !== undefined && updatePayload.purchaseNumber !== null && updatePayload.purchaseNumber !== '') {
      const num = Number(updatePayload.purchaseNumber);
      if (!isNaN(num) && num > 0) {
        updatePayload.purchaseNumber = num;
        updatePayload.purchaseName = 'PUR-' + String(num).padStart(6, '0');
      }
    }
    // Rule 187: Snapshot pre-conversion status & statusInfo when locking Project Purchase
    if (/^(invoiced|make|converted)$/i.test(String(updatePayload.status || ''))) {
      const existingPur = await purchaseSchema.findById(req.params.id).select('status statusInfo previousStatus previousStatusInfo').lean();
      if (existingPur) {
        if (!existingPur.previousStatus && !/^(invoiced|make|converted)$/i.test(String(existingPur.status || ''))) {
          updatePayload.previousStatus = existingPur.status || 'Sent';
        }
        if (!existingPur.previousStatusInfo && !/^completed$/i.test(String(existingPur.statusInfo || ''))) {
          updatePayload.previousStatusInfo = existingPur.statusInfo || 'On-Going';
        }
      }
      if (updatePayload.ReferenceName2 && !updatePayload.convertedRef) {
        updatePayload.convertedRef = String(updatePayload.ReferenceName2);
      }
      if (!updatePayload.convertedTo && /^invoiced$/i.test(String(updatePayload.status || ''))) {
        updatePayload.convertedTo = 'Invoice';
      }
    }
    const result = await purchaseSchema.findByIdAndUpdate(req.params.id, {
      $set: updatePayload,
    }, { new: true });
    if (result && result._id && /^(approved|make|invoiced|completed)$/i.test(String(updatePayload.status || ''))) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      dispatchErpWebhook('purchase.approved', {
        id: String(result._id),
        purchaseNumber: result.purchaseNumber,
        purchaseName: result.purchaseName,
        status: result.status,
        projectName: typeof result.projectName === 'string'
          ? result.projectName
          : (result.projectName?.projectName || result.projectName?.name || ''),
        branchId: result.branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: result.branchId || 'HQ' });
    }
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-purchase/:id").delete(async (req, res, next) => {
    const id = req.params.id;
    try {
        const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid Purchase Request ID." });
        }
        const safeObjId = toSafeObjectId(id);
        const idVariants = [String(id), safeObjId].filter(Boolean);

        const [itemPurchaseLink, invoiceLink, poLink] = await Promise.all([
            itemPurchaseSchema.findOne({ ReferenceName: { $in: idVariants } }).select('_id').lean(),
            invoiceSchema.findOne({ ReferenceName2: { $in: idVariants }, status: { $nin: ['Void', 'Voided'] } }).select('_id').lean(),
            purchaseOrderSchema.findOne({ 'reference._id': { $in: idVariants } }).select('_id').lean()
        ]);

        if (itemPurchaseLink) return res.status(400).json({ error: "Cannot delete Purchase Request because it has linked Item Purchases. Please delete the Item Purchases first." });
        if (invoiceLink) return res.status(400).json({ error: "Cannot delete Purchase Request because it has linked Invoices. Please delete the Invoices first." });
        if (poLink) return res.status(400).json({ error: "Cannot delete Purchase Request because it has linked Purchase Orders. Please delete the Purchase Orders first." });

        const purchase = await purchaseSchema.findById(id).lean();
        await purchaseSchema.findByIdAndRemove(id);
        // Rule 187: Unlock source Quotation and/or Invoice if no other active converted document remains linked
        await Promise.all([
            unlockQuotationIfOrphaned([purchase && purchase.ReferenceName], id),
            unlockInvoiceIfOrphaned([purchase && purchase.ReferenceName2], id)
        ]);
        res.json({ msg: "Data successfully deleted." });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

Route.route("/remove-purchase").delete(async (req, res, next) => {
  return res.status(400).json({ error: "Purchase Request ID is required." });
});

Route.route("/purchaseOrder", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const query = branchFilter(req);
      const result = await purchaseOrderSchema
        .find(query)
        .sort({ outNumber: -1, _id: -1 })
        .lean();
      res.json({
        data: result,
        message: "Data successfully fetched!",
        status: 200,
      });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/purchaseOrder-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, branchId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (branchId && branchId !== 'ALL') query.branchId = branchId;
    if (search) {
      const trimmedSearch = search.trim();
      const escapedSearch = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      
      // Extract numeric part if user typed "PO-000724", "PO-724", etc.
      const poNumMatch = trimmedSearch.match(/^(?:PO-?)?0*(\d+)$/i);
      const numericVal = !isNaN(Number(trimmedSearch)) ? Number(trimmedSearch) : (poNumMatch ? Number(poNumMatch[1]) : null);

      const isConvertedQuery = /converted/i.test(trimmedSearch);
      const isOpenQuery = /^open$/i.test(trimmedSearch);

      query.$or = [
        ...(numericVal !== null ? [{ outNumber: numericVal }] : []),
        { description: regex },
        { reason: regex },
        { manufacturer: regex },
        { manufacturerNumber: regex },
        { status: regex },
        ...(isConvertedQuery ? [{ Converted: true }] : []),
        ...(isOpenQuery ? [{ Converted: false }, { Converted: { $exists: false } }, { Converted: null }] : []),
        { 'reference.referenceName': regex },
        { 'reference.projectName': regex },
        { 'reference.serviceName': regex },
        { 'reference.invoiceName': regex },
        { 'reference.customerName': regex },
        { 'reference.customerName.Customer': regex },
        { 'reference.customerName.customerName': regex },
        { 'reference.customerName.name': regex },
        { 'reference.customerName.companyName': regex },
        { 'itemsQtyArray.itemName': regex },
        { 'itemsQtyArray.itemName.itemName': regex },
        { 'itemsQtyArray.itemBrand': regex },
        { 'itemsQtyArray.itemDescription': regex },
        { 'itemsQtyArray.newDescription': regex },
        ...buildSearchDateConditions(['itemOutDate'], trimmedSearch)
      ].filter(condition => condition !== null);
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          dataField: 'itemOutDate',
          itemOutDate: 'itemOutDate',
          date: 'itemOutDate',
          outNumber: 'outNumber',
          manufacturer: 'manufacturer',
          manufacturerNumber: 'manufacturerNumber',
          description: 'description',
          reason: 'reason',
          status: 'status',
          reference: ['reference.referenceName', 'reference.projectName', 'reference.serviceName']
        },
        dateFields: ['dataField', 'itemOutDate', 'date'],
        numericFields: ['outNumber']
      });
      mergeQueryCondition(query, colCond);
    }
    const itemI = await purchaseOrderSchema.find(query).sort({ outNumber: -1, _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean();
    const totalItem = await purchaseOrderSchema.countDocuments(query);

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    console.error("Error fetching purchaseOrder-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

Route.route("/get-last-saved-purchaseOrder").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await purchaseOrderSchema.findOne(query).sort({
    outNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create purchaseOrder
Route.route("/create-purchaseOrder").post(async (req, res, next) => {
  try {
    if (req.body.itemsQtyArray) req.body.itemsQtyArray = uppercaseItemsList(req.body.itemsQtyArray);
    const branchId = req.body.branchId || 'HQ';
    let newNumber = req.body.outNumber;
    
    if (newNumber !== undefined) {
      const existing = await purchaseOrderSchema.findOne({ branchId, outNumber: newNumber }).exec();
      if (existing) {
        const last = await purchaseOrderSchema.findOne({ branchId }).sort({ outNumber: -1 }).exec();
        newNumber = last && last.outNumber ? parseInt(last.outNumber) + 1 : 1;
        req.body.outNumber = newNumber;
      }
    }

    const result = await purchaseOrderSchema.create(req.body);
    res.json({ data: result, message: "Data successfully added.", status: 200 });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(500).json({ message: "Duplicate number detected. Please refresh and try again.", error: err });
    }
    return next(err);
  }
});

Route.route("/get-purchaseOrder/:id").get(async (req, res, next) => {
  await purchaseOrderSchema
    .findById(req.params.id, req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/update-purchaseOrder/:id").put(async (req, res, next) => {
  try {
    const existingPo = await purchaseOrderSchema.findById(req.params.id).lean();
    if (existingPo && existingPo.Converted === true) {
      // Allow status/IpRelated sync updates, block mutating line items on a fully converted PO
      const isLineEdit = Array.isArray(req.body.itemsQtyArray) && req.body.Converted !== false;
      const isPureConversionSync = req.body.Converted !== undefined && req.body.IpRelated !== undefined;
      if (isLineEdit && !isPureConversionSync) {
        return res.status(400).json({
          error: "Cannot edit line items of a fully converted Purchase Order. Delete the linked Item Purchase first."
        });
      }
    }
    if (req.body.itemsQtyArray) req.body.itemsQtyArray = uppercaseItemsList(req.body.itemsQtyArray);
    const result = await purchaseOrderSchema.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-purchaseOrder/:id").delete(async (req, res, next) => {
  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid Purchase Order ID." });
    }
    const safeObjId = toSafeObjectId(id);
    const idVariants = [String(id), safeObjId].filter(Boolean);
    const [poDoc, linkedIp] = await Promise.all([
      purchaseOrderSchema.findById(id).select('Converted').lean(),
      itemPurchaseSchema.findOne({ POID: { $in: idVariants } }).select('itemPurchaseNumber').lean()
    ]);

    if (linkedIp || poDoc?.Converted === true) {
      return res.status(400).json({
        error: `Cannot delete Purchase Order because it has been converted to an Item Purchase${linkedIp ? ` (IP-${String(linkedIp.itemPurchaseNumber || '').padStart(6, '0')})` : ''}. Please delete the Item Purchase first.`
      });
    }

    await purchaseOrderSchema.findByIdAndRemove(id);
    res.json({ msg: "Data successfully deleted." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-purchaseOrder").delete(async (req, res, next) => {
  return res.status(400).json({ error: "Purchase Order ID is required." });
});

Route.route("/purchase-Information").get(async (req, res) => {
    try {
      const { page = 1, limit = 100, search = '', filterField, filterValue, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const query = branchFilter(req);
      if (search) {
        const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const regex = tokens.length > 1 
          ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
          : new RegExp(tokens[0] || '', 'i');
        const numClean = search.trim().replace(/^[Pp][Uu][Rr][-_\s]*/, '');
        const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(search)) ? Number(search) : null);

        query.$or = [
          ...(searchNum !== null ? [{ purchaseNumber: searchNum }] : []),
          ...(!isNaN(Number(search)) ? [{ purchaseAmount1: Number(search) }] : []),
          { 'projectName.projectName': regex },
          { 'projectName.name': regex },
          { customerName: regex },
          { 'customerName.Customer': regex },
          { 'customerName.customerName': regex },
          { 'customerName.customer': regex },
          { 'customerName.name': regex },
          { 'customerName.companyName': regex },
          { 'customerName.customerFullName': regex },
          { 'customer.Customer': regex },
          { 'customer.customerName': regex },
          { customer: regex },
          { Customer: regex },
          { description: regex },
          { status: regex },
          { statusInfo: regex },
          ...buildSearchDateConditions(['purchaseDate'], search)
        ];
      }
      if (filterField) {
        const colCond = buildColumnFilterCondition({
          filterField,
          filterOperator: req.query.filterOperator,
          filterValue,
          fieldMap: {
            purchaseNumber: 'purchaseNumber',
            dataField: 'purchaseDate',
            purchaseDate: 'purchaseDate',
            date: 'purchaseDate',
            customer: ['customerName.customerName', 'customerName.Customer', 'customerName'],
            customerName: ['customerName.customerName', 'customerName.Customer', 'customerName'],
            projectName: ['projectName.projectName', 'projectName.name'],
            description: 'description',
            status: ['statusInfo', 'status'],
            statusInfo: ['statusInfo', 'status'],
            purchaseAmount1: 'purchaseAmount1'
          },
          dateFields: ['dataField', 'purchaseDate', 'date'],
          numericFields: ['purchaseNumber', 'purchaseAmount1']
        });
        mergeQueryCondition(query, colCond);
      }
      if (status && status !== 'ALL') {
        const escapedStatus = status.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        let statusRegex;
        if (escapedStatus.toLowerCase() === 'on-going' || escapedStatus.toLowerCase() === 'ongoing') {
          statusRegex = new RegExp('^(on-going|ongoing)$', 'i');
        } else {
          statusRegex = new RegExp(`^${escapedStatus}$`, 'i');
        }
        query.$and = query.$and || [];
        query.$and.push({
          $or: [
            { statusInfo: statusRegex },
            { status: statusRegex }
          ]
        });
      }

      // Live status summary counts for branch
      const countMatch = branchFilter(req);
      const aggCounts = await purchaseSchema.aggregate([
        { $match: countMatch },
        {
          $group: {
            _id: { $toLower: { $ifNull: ["$statusInfo", { $ifNull: ["$status", ""] }] } },
            count: { $sum: 1 }
          }
        }
      ]);

      const statusCounts = {
        all: 0,
        pending: 0,
        ongoing: 0,
        stopped: 0,
        completed: 0
      };

      aggCounts.forEach(item => {
        const st = (item._id || '').toLowerCase().trim();
        const cnt = item.count || 0;
        statusCounts.all += cnt;
        if (st === 'pending') {
          statusCounts.pending += cnt;
        } else if (st === 'on-going' || st === 'ongoing') {
          statusCounts.ongoing += cnt;
        } else if (st === 'stopped') {
          statusCounts.stopped += cnt;
        } else if (st === 'completed') {
          statusCounts.completed += cnt;
        }
      });

      const itemI = await purchaseSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
      const totalItem = await purchaseSchema.countDocuments(query);
      res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)), statusCounts });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
