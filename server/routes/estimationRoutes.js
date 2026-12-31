const express = require("express");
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
const { buildSearchDateConditions, buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");

const { object } = require("joi");
const { default: mongoose } = require("mongoose");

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

Route.route("/estimation", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const summary = req.query.summary === 'true';
      const projection = {};
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
      if (req.query.customerId) {
        const custFilter = await buildCustomerFilter(req.query.customerId);
        applyCustomerFilter(filter, custFilter);
      }

      const result = await estimationSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/get-last-saved-estimation").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await estimationSchema.findOne(query).sort({
    estimateNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
function isValidCustomer(customerName) {
  if (!customerName) return false;
  if (typeof customerName === 'string') {
    const trimmed = customerName.trim();
    return trimmed.length > 0 && trimmed.toLowerCase() !== 'undefined' && trimmed.toLowerCase() !== 'null' && !trimmed.toLowerCase().includes('unknown customer');
  }
  if (typeof customerName === 'object') {
    const name = customerName.customerName || customerName.name;
    if (typeof name === 'string') {
      const trimmed = name.trim();
      return trimmed.length > 0 && trimmed.toLowerCase() !== 'undefined' && trimmed.toLowerCase() !== 'null' && !trimmed.toLowerCase().includes('unknown customer');
    }
  }
  return false;
}

// Create estimation
Route.route("/create-estimation").post(async (req, res, next) => {
  if (!isValidCustomer(req.body.customerName)) {
    if (req.body.ReferenceName2) {
      try {
        const purchaseSchema = require('../model/purchaseSchema');
        const purchase = await purchaseSchema.findById(req.body.ReferenceName2);
        if (purchase && isValidCustomer(purchase.customerName)) {
          req.body.customerName = purchase.customerName;
        }
      } catch(err) {}
    }
  }

  if (!isValidCustomer(req.body.customerName)) {
    return res.status(400).json({ message: "Customer Name is required." });
  }

 // await estimationSchema
 const{
  customerName,
  estimateNumber,
  estimateDate,
  estimateDefect,
  estimateSubject,
  status,
  items,
  subTotal,
  total,
  totalW,
  note,
  estimateName,
  Create,balanceDue,
  terms,shipping,noteInfo,
  adjustment,adjustmentNumber,
  totalInvoice,Ref,ReferenceName,
  CheckTvA, tax
} = req.body
 try {
  const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
  const branchId = req.body.branchId || req.query.branchId || 'HQ';

  // Rule 160: Prevent duplicate Purchase Request -> Estimate conversion
  if (isValidObjectId(ReferenceName)) {
    const idVariants = [String(ReferenceName), toSafeObjectId(ReferenceName)].filter(Boolean);
    const existingEst = await estimationSchema.findOne({ ReferenceName: { $in: idVariants } }).select('estimateName').lean();
    if (existingEst) {
      return res.status(409).json({
        code: 'ALREADY_CONVERTED',
        message: `This Purchase Request has already been converted to Quotation ${existingEst.estimateName || ''}.`
      });
    }
  }
  
  const requestedNum = Number(estimateNumber) || 0;
  let savedResult = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const matchStage = branchId ? { branchId } : {};
    const aggResult = await estimationSchema.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: '$estimateNumber' } } }
    ]);
    const maxNum = aggResult.length > 0 ? (Number(aggResult[0].maxNum) || 0) : 0;
    const finalNumber = (attempt === 0 && requestedNum > maxNum) ? requestedNum : maxNum + 1 + attempt;
    const finalName = 'QT-' + String(finalNumber).padStart(6, '0');
    req.body.estimateNumber = finalNumber;
    req.body.estimateName = finalName;
    try {
      savedResult = await estimationSchema.create({
        branchId,
        customerName,
        estimateNumber: finalNumber,
        estimateDate,
        estimateDefect,
        estimateSubject,
        status,
        items,
        subTotal,
        total,
        totalW,
        note,
        estimateName: finalName,
        Create,balanceDue,
        terms,shipping,noteInfo,
        adjustment,adjustmentNumber,
        totalInvoice,Ref,ReferenceName,
        CheckTvA: Boolean(CheckTvA),
        tax: Number(tax || 0)
      });
      break;
    } catch (createErr) {
      if (createErr && createErr.code === 11000 && attempt < 2) continue;
      throw createErr;
    }
  }
  return res.json({ data: savedResult, message: 'Data successfully added.', status: 200 });

 } catch (error) {
  next(error);
 }
});

Route.route("/get-estimation/:id").get(async (req, res, next) => {
  await estimationSchema
    .findById(req.params.id)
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

Route.route("/update-estimation/:id").put(async (req, res, next) => {
    try {
        const updatePayload = { ...req.body };
        if ('customerName' in updatePayload && !isValidCustomer(updatePayload.customerName)) {
            delete updatePayload.customerName;
        }
        if ('CheckTvA' in updatePayload) {
            updatePayload.CheckTvA = Boolean(updatePayload.CheckTvA);
        }
        if ('tax' in updatePayload) {
            updatePayload.tax = Number(updatePayload.tax || 0);
        }
        if (updatePayload.estimateNumber !== undefined && updatePayload.estimateNumber !== null && updatePayload.estimateNumber !== '') {
            const num = Number(updatePayload.estimateNumber);
            if (!isNaN(num) && num > 0) {
                updatePayload.estimateNumber = num;
                updatePayload.estimateName = 'QT-' + String(num).padStart(6, '0');
            }
        }
        const est = await estimationSchema.findById(req.params.id);
        const effectiveRefName = 'ReferenceName' in updatePayload ? updatePayload.ReferenceName : (est && est.ReferenceName);
        const effectiveRefId = 'Ref' in updatePayload ? (updatePayload.Ref && updatePayload.Ref._id) : (est && est.Ref && est.Ref._id);
        if (est && (effectiveRefName || effectiveRefId)) {
            updatePayload.status = 'Converted';
        }
        // Rule 187: Snapshot pre-conversion status before marking Quotation as Converted
        if (est && /^converted$/i.test(String(updatePayload.status || ''))) {
            if (!est.previousStatus && !/^converted$/i.test(String(est.status || ''))) {
                updatePayload.previousStatus = est.status || 'Sent';
            }
            if (effectiveRefName && !updatePayload.convertedRef) {
                updatePayload.convertedRef = String(effectiveRefName);
            }
        }
        
        const result = await estimationSchema.findByIdAndUpdate(req.params.id, {
            $set: updatePayload,
        }, { new: true });
        
        res.json({
            data: result,
            msg: "Data successfully updated.",
        });
    } catch (err) {
        return next(err);
    }
});

Route.route("/delete-estimation/:id").delete(async (req, res, next) => {
    const id = req.params.id;
    try {
        const purchaseLink = await purchaseSchema.findOne({ ReferenceName: id });
        if (purchaseLink) return res.status(400).json({ error: "Cannot delete Quotation because it is linked to a Purchase Request. Please delete the Purchase Request first." });
        
        const invoiceLink = await invoiceSchema.findOne({ ReferenceName: id });
        if (invoiceLink) return res.status(400).json({ error: "Cannot delete Quotation because it is linked to an Invoice. Please delete the Invoice first." });
        
        const maintenanceLink = await maintenanceSchema.findOne({ ReferenceName: id });
        if (maintenanceLink) return res.status(400).json({ error: "Cannot delete Quotation because it is linked to a Maintenance record. Please delete the Maintenance first." });

        await estimationSchema.findByIdAndRemove(id);
        res.json({ msg: "Data successfully deleted." });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

Route.route("/estimation-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, status, branchId } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 100);
    const skip = (pageNum - 1) * limitNum;

    const query = branchFilter(req);
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        query.$or = [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }];
      } else {
        query.branchId = branchId;
      }
    }

    const baseBranchQuery = { ...query };

    if (status && status !== 'ALL') {
      const s = status.trim().toLowerCase();
      if (s === 'draft') {
        query.status = { $regex: /^draft$/i };
      } else if (s === 'sent') {
        query.status = { $regex: /^sent$/i };
      } else if (s === 'decline') {
        query.status = { $regex: /^decline$/i };
      } else if (s === 'approved') {
        query.status = { $regex: /^approved$/i };
      } else if (s === 'converted') {
        query.status = { $regex: /^converted$/i };
      } else {
        query.status = new RegExp(`^${status.trim()}$`, 'i');
      }
    }

    if (search && search.trim()) {
      const trimmedSearch = search.trim();
      const escapedSearch = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const tokens = trimmedSearch.split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      
      const fullRegex = new RegExp(escapedSearch, 'i');
      const allTokensRegex = tokens.length > 1
        ? new RegExp(tokens.map(t => '(?=.*' + t + ')').join(''), 'i')
        : fullRegex;
      const normalizedRegex = tokens.length > 1
        ? new RegExp(tokens.join('[\\s\u00a0]+'), 'i')
        : fullRegex;

      const numClean = trimmedSearch.replace(/^([Ee][Ss][Tt]|[Qq][Uu][Oo]|[Qq])[-_\s]*/, '');
      const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(trimmedSearch)) ? Number(trimmedSearch) : null);

      let matchingCustomerIds = [];
      try {
        const cRegexList = tokens.length > 1 ? [allTokensRegex, normalizedRegex, fullRegex] : [fullRegex];
        const customerOrConditions = [];
        for (const crgx of cRegexList) {
          customerOrConditions.push(
            { Customer: crgx },
            { customerName: crgx },
            { customerFullName: crgx },
            { companyName: crgx },
            { customerEmail: crgx },
            { customerPhone: crgx },
            { billingAddress: crgx },
            { billingCity: crgx }
          );
        }
        if (tokens.length === 2) {
          customerOrConditions.push(
            { customerFirstName: new RegExp(tokens[0], 'i'), customerLastName: new RegExp(tokens[1], 'i') },
            { customerFirstName: new RegExp(tokens[1], 'i'), customerLastName: new RegExp(tokens[0], 'i') }
          );
        }
        const customerQuery = { $or: customerOrConditions };
        const matchingCustomers = await customerSchema.find(customerQuery, '_id').lean();
        matchingCustomerIds = matchingCustomers.map(c => c._id);
      } catch (err) {
        console.error("Error matching customers:", err);
      }

      const allCustomerIds = [
        ...matchingCustomerIds,
        ...matchingCustomerIds.map(id => id.toString())
      ];

      const rawNumClean = trimmedSearch.replace(/^[^\d.]*/, '').replace(/[^\d.]*$/, '');
      const amountNum = (!isNaN(Number(rawNumClean)) && rawNumClean !== '') ? Number(rawNumClean) : null;

      const regexList = tokens.length > 1 ? [allTokensRegex, normalizedRegex, fullRegex] : [fullRegex];

      const orConditions = [
        ...(searchNum !== null ? [{ estimateNumber: searchNum }] : []),
        ...(amountNum !== null ? [{ total: amountNum }, { subTotal: amountNum }, { totalInvoice: amountNum }] : []),
        ...(matchingCustomerIds.length > 0 ? [
          { 'customerName._id': { $in: allCustomerIds } },
          { 'customerName.id': { $in: allCustomerIds } },
          { customerName: { $in: allCustomerIds } },
          { customerId: { $in: allCustomerIds } },
          { customer: { $in: allCustomerIds } },
          { 'customer._id': { $in: allCustomerIds } }
        ] : [])
      ];

      for (const rgx of regexList) {
        orConditions.push(
          { estimateName: rgx },
          { ReferenceName2: rgx },
          { ReferenceName: rgx },
          { subject: rgx },
          { estimateSubject: rgx },
          { status: rgx },
          { noteInfo: rgx },
          { note: rgx },
          { terms: rgx },
          { 'items.itemDescription': rgx },
          { 'items.itemName': rgx },
          { customerName: rgx },
          { 'customerName.Customer': rgx },
          { 'customerName.customerName': rgx },
          { 'customerName.customer': rgx },
          { 'customerName.name': rgx },
          { 'customerName.companyName': rgx },
          { 'customerName.company': rgx },
          { 'customerName.customerFullName': rgx },
          { 'customerName.customerFirstName': rgx },
          { 'customerName.customerLastName': rgx },
          { 'customerName.clientName': rgx },
          { 'customerName.customerEmail': rgx },
          { 'customerName.email': rgx },
          { 'customerName.customerPhone': rgx },
          { 'customerName.phone': rgx },
          { 'customerName.billingAddress': rgx },
          { 'customerName.address': rgx },
          { 'customer.Customer': rgx },
          { 'customer.customerName': rgx },
          { 'customer.customerFirstName': rgx },
          { 'customer.customerLastName': rgx },
          { 'customer.customerFullName': rgx },
          { customer: rgx },
          { Customer: rgx }
        );
      }



      const dateSearchConds = buildSearchDateConditions(['estimateDate', 'estimateExpDate'], trimmedSearch);
      if (dateSearchConds.length > 0) orConditions.push(...dateSearchConds);

      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: orConditions }];
        delete query.$or;
      } else {
        query.$or = orConditions;
      }
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          estimateNumber: 'estimateNumber',
          estimateName: 'estimateName',
          customer: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          customerName: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          status: 'status',
          estimateSubject: 'estimateSubject',
          subject: 'estimateSubject',
          dateField: 'estimateDate',
          estimateDate: 'estimateDate',
          date: 'estimateDate',
          totalInvoice: 'totalInvoice',
          subTotal: 'subTotal'
        },
        dateFields: ['dateField', 'estimateDate', 'date'],
        numericFields: ['estimateNumber', 'totalInvoice', 'subTotal']
      });
      mergeQueryCondition(query, colCond);
    }

    const [itemI, totalItem, statusAggregation] = await Promise.all([
      estimationSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean(),
      estimationSchema.countDocuments(query),
      estimationSchema.aggregate([
        { $match: baseBranchQuery },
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
      draft: 0,
      sent: 0,
      decline: 0,
      approved: 0,
      converted: 0
    };

    statusAggregation.forEach(item => {
      const key = (item._id || '').trim().toLowerCase();
      const cnt = item.count || 0;
      statusCounts.all += cnt;
      if (key === 'draft') statusCounts.draft += cnt;
      else if (key === 'sent') statusCounts.sent += cnt;
      else if (key === 'decline') statusCounts.decline += cnt;
      else if (key === 'approved') statusCounts.approved += cnt;
      else if (key === 'converted') statusCounts.converted += cnt;
    });

    res.status(200).json({
      itemI,
      totalItem,
      totalPages: Math.ceil(totalItem / Number(limit)),
      statusCounts
    });
  } catch (error) {
    console.error("Error fetching estimation-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = Route;
