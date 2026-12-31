const express = require("express");
const Route = express.Router();

const { authenticate, getAuthorizedBranchFilter } = require("../Middleware/auth");
const { recalculateAndSyncCustomerCredit } = require("../utils/customerCreditUtils");
const { buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");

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

Route.route("/customer", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await customerSchema
      .find(req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {})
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

function normalizeInternationalPhone(raw) {
  let cleaned = raw ? String(raw).replace(/[^0-9]/g, '') : '';
  if (cleaned.startsWith('00') && cleaned.length > 10) {
    cleaned = cleaned.slice(2);
  }
  return cleaned;
}

Route.route("/create-customer").post(async (req, res, next) => {
  try {
    let cleanPhone1 = normalizeInternationalPhone(req.body.customerCompanyPhone);
    let cleanPhone2 = normalizeInternationalPhone(req.body.customerPhone);

    if (!cleanPhone1 && cleanPhone2) {
      cleanPhone1 = cleanPhone2;
      cleanPhone2 = '';
    }

    if (!cleanPhone1 || cleanPhone1.length < 8 || cleanPhone1.length > 15) {
      return res.status(400).json({
        status: 400,
        message: "At least one valid phone number (8–15 digits with country code, e.g. 243XXXXXXXXX or 32478205830) is required."
      });
    }

    if (cleanPhone2 && (cleanPhone2.length < 8 || cleanPhone2.length > 15)) {
      return res.status(400).json({
        status: 400,
        message: "Phone Number 2 must contain 8–15 digits with country code (e.g. 243XXXXXXXXX or 32478205830)."
      });
    }

    req.body.customerCompanyPhone = cleanPhone1;
    req.body.customerPhone = cleanPhone2;
    // Financial Integrity Lock-Down (Rule 146): never accept client-sent credit on creation
    req.body.credit = 0;

    const result = await customerSchema.create(req.body);
    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-customer/:id").get(async (req, res, next) => {
  await customerSchema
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

Route.route("/update-customer/:id").put(async (req, res, next) => {
  const id = req.params.id;
  try {
    let objectId = null;
    try { objectId = new require('mongoose').Types.ObjectId(id); } catch (e) {}
    const idFilter = objectId ? { $in: [id, objectId] } : id;

    // Sanitize and validate phones if present
    if (req.body.customerCompanyPhone !== undefined) {
      const clean1 = normalizeInternationalPhone(req.body.customerCompanyPhone);
      if (clean1 && (clean1.length < 8 || clean1.length > 15)) {
        return res.status(400).json({ status: 400, message: "Phone Number 1 must contain 8–15 digits with country code." });
      }
      req.body.customerCompanyPhone = clean1;
    }

    if (req.body.customerPhone !== undefined) {
      const clean2 = normalizeInternationalPhone(req.body.customerPhone);
      if (clean2 && (clean2.length < 8 || clean2.length > 15)) {
        return res.status(400).json({ status: 400, message: "Phone Number 2 must contain 8–15 digits with country code." });
      }
      req.body.customerPhone = clean2;
    }

    // Financial Integrity Lock-Down (Rule 146): Zero frontend trust for customer.credit.
    // Always strip client-sent credit and recompute authoritatively from MongoDB payments if requested.
    const safeBody = { ...req.body };
    const creditSyncRequested = Object.prototype.hasOwnProperty.call(safeBody, 'credit');
    delete safeBody.credit;

    const { Customer, customerCompanyPhone, billingAddress, billingCity, customerEmail, companyName } = safeBody;
      
      // Build update object dynamically based on what was sent
      const updateObj = {};
      if (Customer !== undefined) updateObj['customerName.customerName'] = Customer;
      if (customerCompanyPhone !== undefined) updateObj['customerName.phone'] = customerCompanyPhone;
      
      if (billingAddress !== undefined || billingCity !== undefined) {
        // If either is updated, rebuild the address. If one is missing from req.body, it might get overwritten with 'undefined', but typical forms send the whole object.
        const addr = (billingAddress || '') + (billingCity ? ' ' + billingCity : '');
        updateObj['customerName.address'] = addr.trim();
      }
      
      if (customerEmail !== undefined) updateObj['customerName.email'] = customerEmail;
      if (companyName !== undefined) updateObj['customerName.companyName'] = companyName;

    const updateQuery = Object.keys(updateObj).length > 0 ? { $set: updateObj } : {};

    const updatePromises = [];
    if (Object.keys(safeBody).length > 0) {
      updatePromises.push(customerSchema.findByIdAndUpdate(id, { $set: safeBody }, { new: true }));
    } else {
      updatePromises.push(customerSchema.findById(id));
    }

    if (Object.keys(updateObj).length > 0) {
      updatePromises.push(invoiceSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
      updatePromises.push(estimationSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
      updatePromises.push(purchaseSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
      updatePromises.push(maintenanceSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
      updatePromises.push(projectSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
      updatePromises.push(paymentSchema.updateMany({ 'customerName._id': idFilter }, updateQuery));
    }

    const results = await Promise.all(updatePromises);
    let finalDoc = results[0];
    if (creditSyncRequested) {
      await recalculateAndSyncCustomerCredit(id);
      finalDoc = await customerSchema.findById(id);
    }
    res.json({ data: finalDoc, msg: "Data successfully updated." });
  } catch (error) {
    return next(error);
  }
});

// Authoritative server-side customer credit recalculation endpoint (Rule 146)
Route.route("/reconcile-customer-credit/:id").post(async (req, res, next) => {
  try {
    const syncRes = await recalculateAndSyncCustomerCredit(req.params.id);
    if (!syncRes) {
      return res.status(400).json({ msg: "Invalid customer ID" });
    }
    const updated = await customerSchema.findById(req.params.id);
    return res.json({ data: updated, credit: syncRes.credit, msg: "Customer credit reconciled from ledger." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-customer/:id").delete(async (req, res, next) => {
  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid Customer ID." });
    }
    const safeObjId = toSafeObjectId(id);
    const idVariants = [String(id), safeObjId].filter(Boolean);

    // Rule 160: Referential integrity delete guard
    const [hasInv, hasPay, hasPos, hasProj, hasEst, hasMaint] = await Promise.all([
      invoiceSchema.findOne({ 'customerName._id': { $in: idVariants } }).select('_id').lean(),
      paymentSchema.findOne({ $or: [{ 'customerName._id': { $in: idVariants } }, { customerId: { $in: idVariants } }] }).select('_id').lean(),
      posSchema.findOne({ 'customerName._id': { $in: idVariants } }).select('_id').lean(),
      projectSchema.findOne({ 'customerName._id': { $in: idVariants } }).select('_id').lean(),
      estimationSchema.findOne({ 'customerName._id': { $in: idVariants } }).select('_id').lean(),
      maintenanceSchema.findOne({ 'customerName._id': { $in: idVariants } }).select('_id').lean()
    ]);

    const blockers = [];
    if (hasInv) blockers.push('Invoices');
    if (hasPay) blockers.push('Payments');
    if (hasPos) blockers.push('POS Tickets');
    if (hasProj) blockers.push('Projects');
    if (hasEst) blockers.push('Quotations');
    if (hasMaint) blockers.push('Maintenance Orders');

    if (blockers.length > 0) {
      return res.status(400).json({
        error: `Cannot delete Customer because they have linked ${blockers.join(', ')}.`
      });
    }

    await customerSchema.findByIdAndRemove(id);
    res.json({ msg: "Data successfully Deleted." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-customer").delete(async (req, res, next) => {
  return res.status(400).json({ error: "Customer ID is required." });
});

Route.route("/customer-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      query.$or = [
        { Customer: regex },
        { customerFirstName: regex },
        { customerLastName: regex },
        { customerFullName: regex },
        { companyName: regex },
        { customerEmail: regex },
        { customerPhone: regex },
        { customerCompanyPhone: regex },
        { billingAddress: regex },
        { billingCity: regex }
      ];
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          Customer: 'Customer',
          customerFullName: 'customerFullName',
          customerEmail: 'customerEmail',
          customerPhone: ['customerPhone', 'customerCompanyPhone'],
          customerCompanyPhone: 'customerCompanyPhone',
          billingAddress: 'billingAddress',
          billingCity: 'billingCity',
          credit: 'credit'
        },
        numericFields: ['credit']
      });
      mergeQueryCondition(query, colCond);
    }

    const itemI = await customerSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await customerSchema.countDocuments(query);

    res.status(200).json({
      itemI,
      totalItem,
      totalPages: Math.ceil(totalItem / Number(limit))
    });
  } catch (error) {
    console.error("Error fetching customer-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = Route;
