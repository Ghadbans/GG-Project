const express = require("express");
const Route = express.Router();

const { authenticate, getAuthorizedBranchFilter } = require("../Middleware/auth");
const { extractCustomerId, recalculateAndSyncCustomerCredit } = require("../utils/customerCreditUtils");

function branchFilter(req) {
  return getAuthorizedBranchFilter(req, req.query?.branchId);
}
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
const { syncInvoiceBalances, reconcileAllInvoiceBalances } = require("../utils/invoiceBalanceUtils");
const { buildCustomerFilter, applyCustomerFilter } = require("../utils/customerFilterUtils");
const { isValidObjectId, toSafeObjectId, parseSafeIdList, cleanParamString } = require("../utils/objectIdUtils");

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

Route.route("/invoice", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const summary = req.query.summary === 'true';
      const projection = summary ? { 
        invoiceNumber: 1, 
        invoiceName: 1,
        invoiceDate: 1, 
        invoiceDueDate: 1,
        invoiceSubject: 1,
        invoiceDefect: 1,
        invoicePurchase: 1,
        invoiceStatus: 1,
        totalInvoice: 1, 
        total: 1, 
        subTotal: 1,
        balanceDue: 1, 
        totalW: 1,
        CheckTvA: 1,
        status: 1, 
        customerName: 1, 
        items: 1, 
        ReferenceName: 1,
        ReferenceName2: 1, 
        projectId: 1,
        Ref: 1,
        branchId: 1, 
        _id: 1,
        totalFC: 1,
        totalUSD: 1,
        Rate: 1,
        Taux: 1,
        tax: 1,
        payments: 1,
        terms: 1,
        noteInfo: 1,
        note: 1,
        adjustment: 1,
        adjustmentNumber: 1,
        shipping: 1,
        Position: 1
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
      const cleanProjectId = cleanParamString(req.query.projectId);
      const cleanPurchaseIds = cleanParamString(req.query.purchaseIds);
      const cleanInvoiceIds = cleanParamString(req.query.invoiceIds);
      const cleanPurchaseNames = cleanParamString(req.query.purchaseNames);
      const cleanProjectName = cleanParamString(req.query.projectName);
      const cleanProjectNumber = cleanParamString(req.query.projectNumber);

      if (cleanProjectId || cleanPurchaseIds || cleanInvoiceIds || cleanPurchaseNames || cleanProjectName || cleanProjectNumber) {
        let orConditions = [];
        if (cleanProjectId) {
          const objectId = toSafeObjectId(cleanProjectId);
          const pIds = objectId ? [cleanProjectId, objectId] : [cleanProjectId];
          orConditions.push(
            { 'ReferenceName2': { $in: pIds } },
            { 'ReferenceName': { $in: pIds } },
            { 'Ref._id': { $in: pIds } },
            { 'projectId': { $in: pIds } }
          );
        }
        if (cleanPurchaseIds) {
          const { allIds: allPIds } = parseSafeIdList(cleanPurchaseIds);
          if (allPIds.length > 0) {
            orConditions.push(
              { 'ReferenceName2': { $in: allPIds } },
              { 'ReferenceName': { $in: allPIds } },
              { 'Ref._id': { $in: allPIds } }
            );
          }
        }
        if (cleanInvoiceIds) {
          const { objectIds: objIds, allIds: allInvIds } = parseSafeIdList(cleanInvoiceIds);
          if (objIds.length > 0) {
            orConditions.push({ '_id': { $in: objIds } });
          }
          if (allInvIds.length > 0) {
            orConditions.push(
              { 'ReferenceName': { $in: allInvIds } },
              { 'ReferenceName2': { $in: allInvIds } }
            );
          }
        }
        if (cleanPurchaseNames) {
          const { rawStrings: pNames } = parseSafeIdList(cleanPurchaseNames);
          if (pNames.length > 0) {
            orConditions.push(
              { 'invoicePurchase': { $in: pNames } },
              { 'ReferenceName': { $in: pNames } },
              { 'ReferenceName2': { $in: pNames } }
            );
          }
        }
        if (cleanProjectName) {
          const escapedName = cleanProjectName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          orConditions.push(
            { 'Ref.projectName': new RegExp('^' + escapedName + '$', 'i') },
            { 'ReferenceName': new RegExp('^' + escapedName + '$', 'i') },
            { 'invoiceSubject': new RegExp('^' + escapedName + '$', 'i') }
          );
        }
        if (cleanProjectNumber) {
          const pNum = Number(cleanProjectNumber);
          if (!isNaN(pNum)) {
            orConditions.push(
              { 'ReferenceName': 'P-' + String(pNum).padStart(6, '0') },
              { 'ReferenceName': 'P-00' + pNum },
              { 'ReferenceName': 'P-' + pNum }
            );
          }
        }
        if (orConditions.length > 0) {
          andConditions.push({ $or: orConditions });
        }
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

      const result = await invoiceSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/invoice-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, branchId, status } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 100);
    const skip = (pageNum - 1) * limitNum;

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    let branchCondition = null;
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        branchCondition = { $or: [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }] };
      } else {
        query.branchId = branchId;
      }
    }

    const baseBranchQuery = { ...query };
    if (branchCondition) {
      baseBranchQuery.$or = branchCondition.$or;
    }

    if (status && status !== 'ALL') {
      const s = status.trim().toLowerCase();
      if (s === 'draft') {
        query.status = { $regex: /^draft$/i };
      } else if (s === 'sent') {
        query.status = { $regex: /^sent$/i };
      } else if (s === 'pending') {
        query.status = { $regex: /^pending$/i };
      } else if (s === 'decline') {
        query.status = { $regex: /^decline$/i };
      } else if (s === 'free of charge') {
        query.status = { $regex: /^free of charge$/i };
      } else if (s === 'paid') {
        query.status = { $regex: /^paid$/i };
      } else if (s === 'partially-paid' || s === 'partially paid' || s === 'partiallypaid') {
        query.status = { $regex: /^partially[- ]?paid$/i };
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

      const numClean = trimmedSearch.replace(/^[Ii][Nn][Vv][-_\s]*/, '');
      const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(trimmedSearch)) ? Number(trimmedSearch) : null);

      // Search matching customers from customerSchema strictly matching all tokens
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

      let searchOr = [
        ...(searchNum !== null ? [{ invoiceNumber: searchNum }] : []),
        ...(amountNum !== null ? [{ totalInvoice: amountNum }, { subTotal: amountNum }, { balanceDue: amountNum }] : []),
        ...(matchingCustomerIds.length > 0 ? [
          { 'customerName._id': { $in: allCustomerIds } },
          { 'customerName.id': { $in: allCustomerIds } },
          { customerName: { $in: allCustomerIds } },
          { customerId: { $in: allCustomerIds } },
          { customer: { $in: allCustomerIds } },
          { 'customer._id': { $in: allCustomerIds } }
        ] : [])
      ];

      const regexList = tokens.length > 1 ? [allTokensRegex, normalizedRegex, fullRegex] : [fullRegex];

      for (const rgx of regexList) {
        searchOr.push(
          { invoiceName: rgx },
          { ReferenceName2: rgx },
          { ReferenceName: rgx },
          { invoiceSubject: rgx },
          { subject: rgx },
          { invoiceDefect: rgx },
          { defect: rgx },
          { defectDescription: rgx },
          { actionTaken: rgx },
          { actionTaking: rgx },
          { action: rgx },
          { note: rgx },
          { noteInfo: rgx },
          { invoiceNote: rgx },
          { terms: rgx },
          { status: rgx },
          { invoiceStatus: rgx },
          { 'items.itemDescription': rgx },
          { 'items.itemName': rgx },
          { 'items.itemName.itemName': rgx },
          { 'items.itemBrand': rgx },
          { 'items.itemCode': rgx },
          { 'items.partNumber': rgx },
          { 'items.model': rgx },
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
          { 'customerName.contactName': rgx },
          { 'customerName.customerEmail': rgx },
          { 'customerName.email': rgx },
          { 'customerName.customerPhone': rgx },
          { 'customerName.phone': rgx },
          { 'customerName.billingAddress': rgx },
          { 'customerName.address': rgx },
          { 'customerName.billingCity': rgx },
          { 'customerName.city': rgx },
          { 'customer.Customer': rgx },
          { 'customer.customerName': rgx },
          { 'customer.name': rgx },
          { 'customer.companyName': rgx },
          { 'customer.customerFirstName': rgx },
          { 'customer.customerLastName': rgx },
          { 'customer.customerFullName': rgx },
          { customer: rgx },
          { Customer: rgx },
          { Client: rgx },
          { client: rgx },
          { 'Ref.projectName': rgx },
          { 'Ref.reference': rgx },
          { Position: rgx }
        );
      }



      if (branchCondition) {
        query.$and = [branchCondition, { $or: searchOr }];
      } else {
        query.$or = searchOr;
      }
    } else if (branchCondition) {
      query.$or = branchCondition.$or;
    }
    if (filterField && filterValue) {
      query[`items.${filterField}`] = new RegExp(filterValue, 'i');
    }
    const [itemI, totalItem, statusAggregation] = await Promise.all([
      invoiceSchema.find(query).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean(),
      invoiceSchema.countDocuments(query),
      invoiceSchema.aggregate([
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
      pending: 0,
      decline: 0,
      freeOfCharge: 0,
      paid: 0,
      partiallyPaid: 0
    };

    statusAggregation.forEach(item => {
      const key = (item._id || '').trim().toLowerCase();
      const cnt = item.count || 0;
      statusCounts.all += cnt;
      if (key === 'draft') statusCounts.draft += cnt;
      else if (key === 'sent') statusCounts.sent += cnt;
      else if (key === 'pending') statusCounts.pending += cnt;
      else if (key === 'decline') statusCounts.decline += cnt;
      else if (key === 'free of charge') statusCounts.freeOfCharge += cnt;
      else if (key === 'paid') statusCounts.paid += cnt;
      else if (key === 'partially-paid' || key === 'partially paid' || key === 'partiallypaid') statusCounts.partiallyPaid += cnt;
    });

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)), statusCounts });
  } catch (error) {
    console.error("Error fetching invoice-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

Route.route("/invoice-Overdue", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const branchId = req.query.branchId;
      const query = {};
      if (branchId) {
        if (branchId === 'HQ') {
          query.$or = [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }];
        } else {
          query.branchId = branchId;
        }
      }
      // Overdue invoices awaiting payment: Sent or Partially-Paid
      // Exclude Paid (1640+ items), Free of Charge, Void, and Decline to keep payload lightweight (<100KB vs 12MB)
      if (!req.query.all) {
        query.status = { $in: ["Sent", "Partially-Paid"] };
      }
      const payments = await invoiceSchema.find(query, {
        invoiceNumber: 1,
        customerName: 1,
        invoiceDate: 1,
        invoiceDueDate: 1,
        status: 1,
        subTotal: 1,
        total: 1,
        balanceDue: 1,
        branchId: 1
      });
      const today = new Date();
      payments.forEach(row => {
        const invoiceDueDate = new Date(row.invoiceDueDate);
        row.overdue = invoiceDueDate < today;
        row.daysPastDue = row.overdue ? Math.ceil((today - invoiceDueDate) / (1000 * 60 * 60 * 24)) : 0;
      });
      res.json(payments);
    } catch (error) {
      return next(error);
    }
  }
);

Route.route("/get-last-saved-invoice").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = {};
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        query.$or = [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }];
      } else {
        query.branchId = branchId;
      }
    }
    const last = await invoiceSchema.findOne(query).sort({
    invoiceNumber: -1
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

const parseSafeDate = (v) => {
  if (!v) return new Date();
  if (v instanceof Date && !isNaN(v.getTime())) return v;
  if (typeof v === 'object') {
    if (v.$d instanceof Date && !isNaN(v.$d.getTime())) return v.$d;
    if (v['$y'] !== undefined) {
      const d = new Date(Number(v['$y']), Number(v['$M'] !== undefined ? v['$M'] : 0), Number(v['$D'] !== undefined ? v['$D'] : 1), Number(v['$H'] !== undefined ? v['$H'] : 0), Number(v['$m'] !== undefined ? v['$m'] : 0), Number(v['$s'] !== undefined ? v['$s'] : 0));
      if (!isNaN(d.getTime())) return d;
    }
  }
  const d = new Date(v);
  return isNaN(d.getTime()) ? new Date() : d;
};

// Create invoice
Route.route("/create-invoice").post(async (req, res, next) => {
  req.body.invoiceDate = parseSafeDate(req.body.invoiceDate);
  req.body.invoiceDueDate = parseSafeDate(req.body.invoiceDueDate);
  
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
  const numCheckFields = ['subTotal', 'totalInvoice', 'balanceDue', 'total', 'shipping'];
  for (const field of numCheckFields) {
    if (req.body[field] !== undefined && req.body[field] !== null && req.body[field] !== '' && Number(req.body[field]) < 0) {
      return res.status(400).json({ message: `Invalid negative value for ${field}` });
    }
  }
  if (Array.isArray(req.body.items)) {
    for (const item of req.body.items) {
      if ((item.itemQty !== undefined && Number(item.itemQty) < 0) || (item.itemRate !== undefined && Number(item.itemRate) < 0)) {
        return res.status(400).json({ message: 'Invoice item quantity and rate must be non-negative' });
      }
    }
  }
  //await invoiceSchema
  const  {
    customerName,
    invoiceNumber,
    invoiceDate,
    invoiceDueDate,
    invoiceSubject,
    invoicePurchase,
    invoiceDefect,
    status,
    items,
    subTotal,
    ReferenceName,ReferenceName2,
    total,noteInfo,
    balanceDue,
    totalW,actionTaken,
    invoiceName,Position,
    note,Create,shipping,adjustment,adjustmentNumber,totalInvoice,CheckTvA,tax,terms,Ref
  } = req.body
  let finalStatus = (status && String(status).trim()) ? status : 'Sent';
  let finalSubject = (invoiceSubject && String(invoiceSubject).trim()) ? invoiceSubject : '';
  if (!finalSubject && ReferenceName2) {
    try {
      const purchaseSchema = require('../model/purchaseSchema');
      const purchase = await purchaseSchema.findById(ReferenceName2);
      if (purchase) {
        finalSubject = purchase.projectName?.projectName || purchase.description || purchase.purchaseName || '';
      }
    } catch (_) {}
  }
  if (!finalSubject) {
    finalSubject = 'INVOICE';
  }

  try {
    const branchId = req.body.branchId || req.query.branchId;
    
      const matchStage = branchId ? { branchId } : {};
      const aggResult = await invoiceSchema.aggregate([
        { $match: matchStage },
        { $group: { _id: null, maxNum: { $max: '$invoiceNumber' } } }
      ]);
      const maxNum = aggResult.length > 0 ? (aggResult[0].maxNum || 0) : 0;
      const finalNumber = (invoiceNumber && invoiceNumber > maxNum) ? invoiceNumber : maxNum + 1;
      req.body.invoiceNumber = finalNumber;
      req.body.invoiceName = 'INV-' + String(finalNumber).padStart(6, '0');
  
    
        const safeTotalInvoice = Math.max(0, Math.round((Number(totalInvoice || 0)) * 100) / 100);
        const createdInv = await invoiceSchema.create({
          customerName,
          invoiceNumber: finalNumber,
          invoiceDate,
          invoiceDueDate,
          invoiceSubject: finalSubject,
          invoicePurchase,
          invoiceDefect,
          status: finalStatus,
          items,Position,
          subTotal,
          ReferenceName,ReferenceName2,
          projectId: req.body.projectId || (req.body.Ref && req.body.Ref._id ? req.body.Ref._id : null),
          total: 0,
          noteInfo,
          balanceDue: safeTotalInvoice,
          totalW,actionTaken,
          invoiceName: 'INV-' + String(finalNumber).padStart(6, '0'),
          note,Create,shipping,adjustment,adjustmentNumber,totalInvoice: safeTotalInvoice,CheckTvA: Boolean(CheckTvA),tax: Number(tax || 0),terms,Ref,
          branchId
        });
        let finalDoc = createdInv;
        if (createdInv && createdInv._id) {
          try {
            await syncInvoiceBalances([createdInv._id]);
            const synced = await invoiceSchema.findById(createdInv._id);
            if (synced) finalDoc = synced;
          } catch (_) {}
        }
        res.json({ data: finalDoc, message: "Data successfully added.", status: 200 });
   } catch (error) {
    next(error);
   }
});

Route.route("/get-invoice/:id").get(async (req, res, next) => {
  await invoiceSchema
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

Route.route("/update-invoice/:id").put(async (req, res, next) => {
  try {
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.__v;
    // Rule 152: Never trust client-sent paid `total` or `balanceDue` on invoice edit;
    // always derive them authoritatively from linked non-voided payments via syncInvoiceBalances.
    delete updatePayload.total;
    delete updatePayload.balanceDue;

    if ('customerName' in updatePayload && !isValidCustomer(updatePayload.customerName)) {
      delete updatePayload.customerName;
    }
    if ('CheckTvA' in updatePayload) {
      updatePayload.CheckTvA = Boolean(updatePayload.CheckTvA);
    }
    if ('tax' in updatePayload) {
      updatePayload.tax = Number(updatePayload.tax || 0);
    }
    if ('status' in updatePayload && (!updatePayload.status || !String(updatePayload.status).trim())) {
      delete updatePayload.status;
    }
    if (updatePayload.invoiceNumber !== undefined && updatePayload.invoiceNumber !== null && updatePayload.invoiceNumber !== '') {
      const num = Number(updatePayload.invoiceNumber);
      if (!isNaN(num) && num > 0) {
        updatePayload.invoiceNumber = num;
        updatePayload.invoiceName = 'INV-' + String(num).padStart(6, '0');
      }
    }
    let result = await invoiceSchema.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    if (result && result._id) {
      await syncInvoiceBalances([result._id]);
      const synced = await invoiceSchema.findById(result._id);
      if (synced) result = synced;
    }
    const updatedStatus = String(updatePayload.status || '').trim().toLowerCase();
    if (result && (updatedStatus === 'void' || updatedStatus === 'voided' || updatedStatus === 'decline' || updatedStatus === 'declined')) {
      const custId = extractCustomerId(result.customerName);
      if (custId) {
        await recalculateAndSyncCustomerCredit(custId);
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

// Reconcile single invoice balance against payments
Route.route("/reconcile-invoice-balance/:id").post(async (req, res, next) => {
  try {
    await syncInvoiceBalances([req.params.id]);
    const updated = await invoiceSchema.findById(req.params.id);
    res.json({ data: updated, msg: "Invoice balance successfully reconciled." });
  } catch (err) {
    return next(err);
  }
});

// Reconcile all invoices in MongoDB
Route.route("/reconcile-all-invoices").all(async (req, res, next) => {
  try {
    const result = await reconcileAllInvoiceBalances();
    res.json({ data: result, msg: "All invoice balances reconciled successfully." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-invoice/:id").delete(async (req, res, next) => {
    const id = req.params.id;
    try {
      const invoiceFiltered = await invoiceSchema.find({_id:id});
      if (invoiceFiltered && invoiceFiltered.length > 0) {
        await Promise.all(invoiceFiltered.map(async (row) => {
          // Unconditional delete before cascade chain
          await invoiceSchema.findOneAndDelete({_id:row._id});

          if (row.ReferenceName === undefined && row.invoicePurchase === '') {
            await purchaseSchema.findOneAndDelete({ReferenceName2:row._id});
          } else if (row.Position === 'Last') {
            await purchaseSchema.findOneAndUpdate({ReferenceName2:row._id},{$set:{status: 'Estimated',ReferenceName2:''}});
          } else if (row.Position === 'Maintenance') {
            await maintenanceSchema.updateMany(
              { $or: [{ ReferenceName: String(row._id) }, { _id: row.ReferenceName }] },
              { $set: { Converted: false, ReferenceName: '', status: 'Close' } }
            );
          } else if (row.Position === 'Second' && (!row.ReferenceName2 || row.ReferenceName2 === 'null')) {
            await estimationSchema.findOneAndUpdate({ReferenceName:row._id},{$set:{status: 'Approved',ReferenceName:''}});
          }

          const deletedInvCustId = extractCustomerId(row.customerName);
          if (deletedInvCustId) {
            await recalculateAndSyncCustomerCredit(deletedInvCustId);
          }
        }));
        res.json({ msg: "Data successfully deleted." });
      } else {
        res.status(404).json({ msg: "Invoice not found" });
      }
    } catch (error) {
      return next(error);
    }
});

Route.route("/remove-invoice").delete(async (req, res) => {
  await invoiceSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/recurringinvoice", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await recurringInvoiceSchema
      .find()
      .then((result) => {
        res.json({
          data: result,
          message: "Data successfully fetched!",
          status: 200,
        });
      })
      .catch((err) => {
        return next(err);
      });
  }
);

Route.route("/create-recurringinvoice").post(async (req, res, next) => {
  await recurringInvoiceSchema
    .create(req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/get-recurringinvoice/:id").get(async (req, res, next) => {
  await recurringInvoiceSchema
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

Route.route("/update-recurringinvoice/:id").put(async (req, res, next) => {
  await recurringInvoiceSchema
    .findByIdAndUpdate(req.params.id, {
      $set: req.body,
    })
    .then((result) => {
      res.json({
        data: result,
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/delete-recurringinvoice/:id").delete(async (req, res) => {
  await recurringInvoiceSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully deleted.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-recurringinvoice").delete(async (req, res) => {
  await recurringInvoiceSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully deleted.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/retainerinvoice", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await retainerInvoiceSchema
      .find()
      .then((result) => {
        res.json({
          data: result,
          message: "Data successfully fetched!",
          status: 200,
        });
      })
      .catch((err) => {
        return next(err);
      });
  }
);

Route.route("/create-retainerinvoice").post(async (req, res, next) => {
  await retainerInvoiceSchema
    .create(req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/get-retainerinvoice/:id").get(async (req, res, next) => {
  await retainerInvoiceSchema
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

Route.route("/update-retainerinvoice/:id").put(async (req, res, next) => {
  await retainerInvoiceSchema
    .findByIdAndUpdate(req.params.id, {
      $set: req.body,
    })
    .then((result) => {
      res.json({
        data: result,
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/delete-retainerinvoice/:id").delete(async (req, res) => {
  await retainerInvoiceSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully Deleted.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-retainerinvoice").delete(async (req, res) => {
  await retainerInvoiceSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

module.exports = Route;
