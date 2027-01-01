const express = require("express");
const Route = express.Router();

const { authenticate, getAuthorizedBranchFilter } = require("../Middleware/auth");
const { extractCustomerId, recalculateAndSyncCustomerCredit } = require("../utils/customerCreditUtils");
const { buildMissingFieldCondition } = require("../utils/projectIsolationUtils");
const { unlockQuotationIfOrphaned, unlockPurchaseIfOrphaned } = require("../utils/conversionUnlockUtils");
const { buildSearchDateConditions, buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");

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
        Position: 1,
        includeLetter: 1,
        attachedLetter: 1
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
            { 'Ref._id': { $in: pIds } }
          );
          if (objectId) {
            orConditions.push({ 'projectId': objectId });
          }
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
            // Rule 238 + Rule 240: Match composite ReferenceName strings & strip leading zeros (PUR-00159 == PUR-000159)
            const seenPurNums = new Set();
            for (const pName of pNames) {
              const rawToken = String(pName || '').trim();
              if (!rawToken) continue;
              const purMatch = /^PUR-0*([1-9][0-9]*)$/i.exec(rawToken);
              if (purMatch) {
                const n = purMatch[1];
                if (!seenPurNums.has(n)) {
                  seenPurNums.add(n);
                  const flexiblePurRe = new RegExp(`(^|[\\s,|;:])PUR-0*${n}(?![0-9])`, 'i');
                  orConditions.push(
                    { 'ReferenceName': flexiblePurRe },
                    { 'invoicePurchase': flexiblePurRe }
                  );
                }
              } else {
                const escapedPName = rawToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const purTokenRe = new RegExp(`(^|[\\s,|;:])${escapedPName}(?![0-9])`, 'i');
                orConditions.push(
                  { 'ReferenceName': purTokenRe },
                  { 'invoicePurchase': purTokenRe }
                );
              }
            }
          }
        }
        // Rule 238: Guard legacy fallback ONLY on missing `projectId` (Ref._id may hold Quotation or Purchase _id)
        const legacyInvNoProjIdGuard = cleanProjectId
          ? buildMissingFieldCondition('projectId', true)
          : null;
        if (cleanProjectName) {
          const escapedName = cleanProjectName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const exactNameRe = new RegExp('^' + escapedName + '$', 'i');
          const containsNameRe = new RegExp(`(^|[\\s,|;:-])${escapedName}($|[\\s,|;:-])`, 'i');
          const nameCond = {
            $or: [
              { 'Ref.projectName': exactNameRe },
              { 'ReferenceName': exactNameRe },
              { 'ReferenceName': containsNameRe },
              { 'invoiceSubject': exactNameRe },
              { 'invoiceSubject': containsNameRe }
            ]
          };
          orConditions.push(legacyInvNoProjIdGuard ? { $and: [legacyInvNoProjIdGuard, nameCond] } : nameCond);
        }
        if (cleanProjectNumber) {
          const pNum = Number(cleanProjectNumber);
          if (!isNaN(pNum) && pNum > 0) {
            const codeCond = {
              $or: [
                { 'ReferenceName': 'P-' + String(pNum).padStart(6, '0') },
                { 'ReferenceName': 'P-00' + pNum },
                { 'ReferenceName': 'P-' + pNum }
              ]
            };
            orConditions.push(legacyInvNoProjIdGuard ? { $and: [legacyInvNoProjIdGuard, codeCond] } : codeCond);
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



      const dateSearchConds = buildSearchDateConditions(['invoiceDate', 'invoiceDueDate'], search);
      if (dateSearchConds.length > 0) searchOr.push(...dateSearchConds);

      if (branchCondition) {
        query.$and = [branchCondition, { $or: searchOr }];
      } else {
        query.$or = searchOr;
      }
    } else if (branchCondition) {
      query.$or = branchCondition.$or;
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          invoiceNumber: 'invoiceNumber',
          invoiceName: 'invoiceName',
          customer: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          customerName: ['customerName.customerName', 'customerName.Customer', 'customerName'],
          status: 'status',
          invoiceSubject: 'invoiceSubject',
          subject: 'invoiceSubject',
          dateField: 'invoiceDate',
          invoiceDate: 'invoiceDate',
          date: 'invoiceDate',
          invoiceDueDate: 'invoiceDueDate',
          totalInvoice: 'totalInvoice',
          total: 'total',
          balanceDue: 'balanceDue',
          subTotal: 'subTotal'
        },
        dateFields: ['dateField', 'invoiceDate', 'date', 'invoiceDueDate'],
        numericFields: ['invoiceNumber', 'totalInvoice', 'total', 'balanceDue', 'subTotal']
      });
      mergeQueryCondition(query, colCond);
    }

    // Rule 237: Lightweight sidebar projection mode for fast All Invoice sidebar loading
    if (String(req.query.sidebar || '').toLowerCase() === 'true') {
      const [itemI, totalItem] = await Promise.all([
        invoiceSchema
          .find(query)
          .select('_id invoiceNumber invoiceName invoiceSubject customerName status invoiceDate totalInvoice')
          .sort({ _id: -1 })
          .allowDiskUse(true)
          .skip(skip)
          .limit(limitNum)
          .lean(),
        invoiceSchema.countDocuments(query),
      ]);
      return res.status(200).json({
        itemI,
        totalItem,
        totalPages: Math.ceil(totalItem / limitNum),
      });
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
    note,Create,shipping,adjustment,adjustmentNumber,totalInvoice,CheckTvA,tax,terms,Ref,
    includeLetter, attachedLetter, includeAssetControl, assetControlReport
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
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const branchId = req.body.branchId || req.query.branchId || 'HQ';

    // Rule 160: Server-side 409 Conflict Duplicate-Conversion Locks
    if (Position === 'Maintenance' && isValidObjectId(ReferenceName)) {
      const [srcMaint, dupMaintInv] = await Promise.all([
        maintenanceSchema.findById(ReferenceName).select('Converted status serviceName').lean(),
        invoiceSchema.findOne({ ReferenceName: { $in: [String(ReferenceName), toSafeObjectId(ReferenceName)] }, Position: 'Maintenance', status: { $nin: ['Void', 'Voided'] } }).select('invoiceName').lean()
      ]);
      if ((srcMaint && (srcMaint.Converted === true || srcMaint.Converted === 'true' || /^converted$/i.test(String(srcMaint.status || '')))) || dupMaintInv) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `This Maintenance Order has already been converted to an Invoice${dupMaintInv ? ` (${dupMaintInv.invoiceName})` : ''}.`
        });
      }
    } else if (Position === 'Last' && isValidObjectId(ReferenceName2)) {
      const [srcPur, dupPurInv] = await Promise.all([
        purchaseSchema.findById(ReferenceName2).select('status purchaseName ReferenceName2').lean(),
        invoiceSchema.findOne({ ReferenceName2: { $in: [String(ReferenceName2), toSafeObjectId(ReferenceName2)] }, status: { $nin: ['Void', 'Voided'] } }).select('invoiceName').lean()
      ]);
      if ((srcPur && /^invoiced$/i.test(String(srcPur.status || '')) && srcPur.ReferenceName2) || dupPurInv) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `This Purchase Request has already been converted to an Invoice${dupPurInv ? ` (${dupPurInv.invoiceName})` : ''}.`
        });
      }
    } else if (Position === 'Second' && isValidObjectId(ReferenceName) && (!ReferenceName2 || ReferenceName2 === 'null')) {
      const [srcEst, dupEstInv] = await Promise.all([
        estimationSchema.findById(ReferenceName).select('status estimateName').lean(),
        invoiceSchema.findOne({ ReferenceName: { $in: [String(ReferenceName), toSafeObjectId(ReferenceName)] }, Position: 'Second', status: { $nin: ['Void', 'Voided'] } }).select('invoiceName').lean()
      ]);
      if ((srcEst && /^converted$/i.test(String(srcEst.status || ''))) || dupEstInv) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `This Quotation has already been converted to an Invoice${dupEstInv ? ` (${dupEstInv.invoiceName})` : ''}.`
        });
      }
    }

    const matchStage = branchId === 'HQ'
      ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
      : { branchId };
    const safeTotalInvoice = Math.max(0, Math.round((Number(totalInvoice || 0)) * 100) / 100);
    const requestedNum = Number(invoiceNumber) || 0;

    let createdInv = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const aggResult = await invoiceSchema.aggregate([
        { $match: matchStage },
        { $group: { _id: null, maxNum: { $max: '$invoiceNumber' } } }
      ]);
      const maxNum = aggResult.length > 0 ? (Number(aggResult[0].maxNum) || 0) : 0;
      const finalNumber = (attempt === 0 && requestedNum > maxNum) ? requestedNum : maxNum + 1 + attempt;
      const finalInvName = 'INV-' + String(finalNumber).padStart(6, '0');
      req.body.invoiceNumber = finalNumber;
      req.body.invoiceName = finalInvName;

      // Rule 240: Resolve canonical projectId on Invoice creation (from req.body.projectId, Ref._id, or linked Purchase Request)
      let resolvedInvProjectId = req.body.projectId || (req.body.Ref && isValidObjectId(req.body.Ref._id) ? String(req.body.Ref._id) : null);
      if (!resolvedInvProjectId && isValidObjectId(ReferenceName2)) {
        try {
          const srcPurForProj = await purchaseSchema.findById(ReferenceName2).select('projectId projectName').lean();
          if (srcPurForProj?.projectId) {
            resolvedInvProjectId = String(srcPurForProj.projectId);
          } else if (srcPurForProj?.projectName && isValidObjectId(srcPurForProj.projectName._id)) {
            resolvedInvProjectId = String(srcPurForProj.projectName._id);
          }
        } catch (_) {}
      }

      // Rule 251: Carry over Asset Control Report from Maintenance -> Invoice (explicit payload or auto-fetched from source Maintenance Order)
      let finalIncludeAssetControl = Boolean(includeAssetControl);
      let finalAssetControlReport = (assetControlReport && typeof assetControlReport === 'object') ? assetControlReport : null;
      if (Position === 'Maintenance' && isValidObjectId(ReferenceName) && !finalAssetControlReport && includeAssetControl === undefined) {
        try {
          const srcMaintForAsset = await maintenanceSchema
            .findById(ReferenceName)
            .select('includeAssetControl assetControlReport')
            .lean();
          if (srcMaintForAsset?.includeAssetControl && srcMaintForAsset?.assetControlReport) {
            finalIncludeAssetControl = true;
            finalAssetControlReport = srcMaintForAsset.assetControlReport;
          }
        } catch (_) {}
      }

      try {
        createdInv = await invoiceSchema.create({
          customerName,
          invoiceNumber: finalNumber,
          invoiceDate,
          invoiceDueDate,
          invoiceSubject: finalSubject,
          invoicePurchase,
          invoiceDefect,
          status: finalStatus,
          items, Position,
          subTotal,
          ReferenceName, ReferenceName2,
          projectId: resolvedInvProjectId || null,
          total: 0,
          noteInfo,
          balanceDue: safeTotalInvoice,
          totalW, actionTaken,
          invoiceName: finalInvName,
          note, Create, shipping: Number(shipping || 0), adjustment, adjustmentNumber,
          totalInvoice: safeTotalInvoice, CheckTvA: Boolean(CheckTvA), tax: Number(tax || 0), terms, Ref,
          includeLetter: Boolean(includeLetter),
          attachedLetter: typeof attachedLetter === 'string' ? attachedLetter.trim() : '',
          includeAssetControl: finalIncludeAssetControl,
          assetControlReport: finalIncludeAssetControl ? finalAssetControlReport : null,
          branchId
        });
        break;
      } catch (createErr) {
        if (createErr && createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }

    // Atomically lock source document status after invoice creation
    if (createdInv && createdInv._id) {
      if (Position === 'Maintenance' && isValidObjectId(ReferenceName)) {
        await maintenanceSchema.findByIdAndUpdate(ReferenceName, {
          $set: { Converted: true, status: 'Converted', ReferenceName: String(createdInv._id) }
        }).catch(() => {});
      } else if (Position === 'Last' && isValidObjectId(ReferenceName2)) {
        await purchaseSchema.findByIdAndUpdate(ReferenceName2, {
          $set: { status: 'Invoiced', ReferenceName2: String(createdInv._id) }
        }).catch(() => {});
      } else if (Position === 'Second' && isValidObjectId(ReferenceName) && (!ReferenceName2 || ReferenceName2 === 'null')) {
        await estimationSchema.findByIdAndUpdate(ReferenceName, {
          $set: { status: 'Converted', ReferenceName: String(createdInv._id) }
        }).catch(() => {});
      }
    }

    let finalDoc = createdInv;
    if (createdInv && createdInv._id) {
      try {
        await syncInvoiceBalances([createdInv._id]);
        const synced = await invoiceSchema.findById(createdInv._id);
        if (synced) finalDoc = synced;
      } catch (_) {}
    }
    if (finalDoc && finalDoc._id) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      dispatchErpWebhook('invoice.created', {
        id: String(finalDoc._id),
        invoiceNumber: finalDoc.invoiceNumber,
        invoiceName: finalDoc.invoiceName,
        status: finalDoc.status,
        totalInvoice: Number(finalDoc.totalInvoice || 0),
        balanceDue: Number(finalDoc.balanceDue || 0),
        customerName: typeof finalDoc.customerName === 'string'
          ? finalDoc.customerName
          : (finalDoc.customerName?.Customer || finalDoc.customerName?.customerName || ''),
        invoiceDate: finalDoc.invoiceDate,
        branchId: finalDoc.branchId || branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: finalDoc.branchId || branchId || 'HQ' });
    }
    res.json({ data: finalDoc, message: "Data successfully added.", status: 200 });
   } catch (error) {
    next(error);
   }
});

Route.route("/get-invoice/:id").get(async (req, res, next) => {
  await invoiceSchema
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
    if ('includeLetter' in updatePayload) {
      updatePayload.includeLetter = Boolean(updatePayload.includeLetter);
    }
    if ('attachedLetter' in updatePayload) {
      updatePayload.attachedLetter = typeof updatePayload.attachedLetter === 'string' ? updatePayload.attachedLetter.trim() : '';
    }
    if ('includeAssetControl' in updatePayload) {
      updatePayload.includeAssetControl = Boolean(updatePayload.includeAssetControl);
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
    // Rule 187: Snapshot pre-conversion status when locking Invoice for Purchase conversion
    if (
      /^(make|purchased)$/i.test(String(updatePayload.invoicePurchase || '')) ||
      /^converted$/i.test(String(updatePayload.status || ''))
    ) {
      const existingInv = await invoiceSchema.findById(req.params.id).select('status previousStatus').lean();
      if (existingInv && !existingInv.previousStatus && !/^converted$/i.test(String(existingInv.status || ''))) {
        updatePayload.previousStatus = existingInv.status || 'Sent';
      }
      if (updatePayload.ReferenceName2 && !updatePayload.convertedRef) {
        updatePayload.convertedRef = String(updatePayload.ReferenceName2);
      }
      if (!updatePayload.convertedTo && /^(make|purchased)$/i.test(String(updatePayload.invoicePurchase || ''))) {
        updatePayload.convertedTo = 'Purchase';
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
      const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
      if (!isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid Invoice ID." });
      }
      const safeObjId = toSafeObjectId(id);
      const idVariants = [String(id), safeObjId].filter(Boolean);

      // Rule 160: Strict Referential-Integrity Delete Guards (Payments & Item Out stock issues)
      const [activePayment, linkedItemOut] = await Promise.all([
        paymentSchema.findOne({
          'TotalAmount.id': { $in: idVariants },
          status: { $nin: ['Voided', 'Void'] }
        }).select('paymentNumber').lean(),
        itemOutSchema.findOne({
          'reference._id': { $in: idVariants }
        }).select('outNumber').lean()
      ]);

      if (activePayment) {
        return res.status(400).json({
          error: `Cannot delete Invoice because it has active linked Payments (PAY-${String(activePayment.paymentNumber || '').padStart(6, '0')}). Please void or delete the payment(s) first.`
        });
      }
      if (linkedItemOut) {
        return res.status(400).json({
          error: `Cannot delete Invoice because it has linked Item Out stock records (OUT-${String(linkedItemOut.outNumber || '').padStart(6, '0')}). Please delete or return the stock issue first.`
        });
      }

      const invoiceFiltered = await invoiceSchema.find({ _id: id });
      if (invoiceFiltered && invoiceFiltered.length > 0) {
        await Promise.all(invoiceFiltered.map(async (row) => {
          await invoiceSchema.findOneAndDelete({ _id: row._id });

          if (row.ReferenceName === undefined && row.invoicePurchase === '') {
            await purchaseSchema.findOneAndDelete({ ReferenceName2: row._id });
          } else if (row.Position === 'Last') {
            await unlockPurchaseIfOrphaned([row.ReferenceName2], row._id);
          } else if (row.Position === 'Maintenance') {
            const maintOr = [{ ReferenceName: String(row._id) }];
            if (isValidObjectId(row.ReferenceName)) {
              maintOr.push({ _id: toSafeObjectId(row.ReferenceName) });
            }
            await maintenanceSchema.updateMany(
              { $or: maintOr },
              { $set: { Converted: false, ReferenceName: '', status: 'Close' } }
            );
          } else if (row.Position === 'Second' && (!row.ReferenceName2 || row.ReferenceName2 === 'null')) {
            await unlockQuotationIfOrphaned([row.ReferenceName], row._id);
          } else {
            // Rule 187: Fallback unlock for any Invoice linked to a Quotation or Project Purchase
            if (row.ReferenceName && row.Position !== 'Maintenance') {
              await unlockQuotationIfOrphaned([row.ReferenceName], row._id);
            }
            if (row.ReferenceName2 && row.ReferenceName2 !== 'null') {
              await unlockPurchaseIfOrphaned([row.ReferenceName2], row._id);
            }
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

Route.route("/remove-invoice").delete(async (req, res, next) => {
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

Route.route("/delete-recurringinvoice/:id").delete(async (req, res, next) => {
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

Route.route("/remove-recurringinvoice").delete(async (req, res, next) => {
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

Route.route("/delete-retainerinvoice/:id").delete(async (req, res, next) => {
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

Route.route("/remove-retainerinvoice").delete(async (req, res, next) => {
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
