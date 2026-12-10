const express = require("express");
const Route = express.Router();
const { toSafeObjectId } = require("../utils/objectIdUtils");
const { authenticate, getAuthorizedBranchFilter } = require("../Middleware/auth");

function branchFilter(req) {
  return getAuthorizedBranchFilter(req, req.query?.branchId);
}

function parseDateSafe(d) {
  if (!d) return null;
  if (d instanceof Date && !isNaN(d.getTime())) return d;
  const s = String(d).trim();
  if (!s) return null;
  const m1 = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m1) {
    let yr = parseInt(m1[3], 10);
    if (yr < 100) yr += 2000;
    const dt = new Date(Date.UTC(yr, parseInt(m1[2], 10) - 1, parseInt(m1[1], 10)));
    if (!isNaN(dt.getTime())) return dt;
  }
  const dt = new Date(s);
  return isNaN(dt.getTime()) ? null : dt;
}

function ymKey(d) {
  if (!d) return '';
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function isPayrollExpenseCategory(catStr) {
  const cat = String(catStr || '').toUpperCase();
  if (!cat) return false;
  return (
    cat.includes('FOOD') || cat.includes('NOURRITURE') ||
    cat.includes('ADVANCED') || cat.includes('ACCOMPTE') || cat.includes('AVANCE') ||
    cat.includes('TRANSPORT') ||
    cat.includes('LOAN') || cat.includes('PRET') ||
    cat.includes('ITEM LOST') || cat.includes('LOST') || cat.includes('PERDU') || cat.includes('DEDUCTION') ||
    cat.includes('BONUS') || cat.includes('PRIME') || cat.includes('RECOMPENSE')
  );
}

async function findOverlappingPayroll({ branchId, empId, empName, weekFrom, weekTo, month, excludeId }) {
  const empQuery = {};
  if (branchId && branchId !== 'ALL') empQuery.branchId = branchId;
  if (empId) {
    empQuery['employeeName.id'] = empId;
  } else if (empName) {
    empQuery['employeeName.name'] = empName;
  } else {
    return null;
  }
  if (excludeId) {
    const safeEx = toSafeObjectId(excludeId);
    if (safeEx) empQuery._id = { $ne: safeEx };
  }

  const existingList = await payRollSchema.find(empQuery).lean();
  const newFrom = weekFrom ? parseDateSafe(weekFrom) : null;
  const newTo = weekTo ? parseDateSafe(weekTo) : null;
  const newMonth = parseDateSafe(month);

  for (const ex of existingList) {
    const exFrom = ex.weekFrom ? parseDateSafe(ex.weekFrom) : null;
    const exTo = ex.weekTo ? parseDateSafe(ex.weekTo) : null;
    const exMonth = parseDateSafe(ex.month);
    const prLabel = `PR-${String(ex.payNumber || '').padStart(6, '0')}`;

    if (newFrom && newTo) {
      if (exFrom && exTo) {
        if (newFrom <= exTo && newTo >= exFrom) {
          return `${prLabel} (${ex.weekFrom} to ${ex.weekTo})`;
        }
      } else if (exMonth) {
        const exYM = ymKey(exMonth);
        if (exYM && (ymKey(newFrom) === exYM || ymKey(newTo) === exYM)) {
          return `${prLabel} (Monthly ${exYM})`;
        }
      }
    } else if (newMonth) {
      const newYM = ymKey(newMonth);
      if (exFrom && exTo) {
        if (ymKey(exFrom) === newYM || ymKey(exTo) === newYM) {
          return `${prLabel} (Weekly ${ex.weekFrom} to ${ex.weekTo})`;
        }
      } else if (exMonth && ymKey(exMonth) === newYM) {
        return `${prLabel} (Monthly ${newYM})`;
      }
    }
  }
  return null;
}

async function stampDeductedExpenses(payrollDoc) {
  try {
    const empId = payrollDoc?.employeeName?.id;
    if (!empId) return;
    const fromD = payrollDoc.weekFrom ? parseDateSafe(payrollDoc.weekFrom) : null;
    const toD = payrollDoc.weekTo ? parseDateSafe(payrollDoc.weekTo) : null;
    const monthD = parseDateSafe(payrollDoc.month);
    const targetYM = ymKey(monthD);

    const candidates = await expenseSchema.find({
      accountName: 'Employee',
      'employeeName.idRow': empId,
      $or: [{ deductedInPayrollId: '' }, { deductedInPayrollId: null }, { deductedInPayrollId: { $exists: false } }],
    }).select('_id expenseDate expenseCategory').lean();

    const matchedIds = [];
    for (const exp of candidates) {
      const cat = exp.expenseCategory?.expensesCategory || (typeof exp.expenseCategory === 'string' ? exp.expenseCategory : '');
      if (!isPayrollExpenseCategory(cat)) continue;
      const dt = parseDateSafe(exp.expenseDate);
      if (!dt) continue;
      let inRange = false;
      if (fromD && toD) {
        const endOfDay = new Date(toD.getTime() + 86399999);
        inRange = dt >= fromD && dt <= endOfDay;
      } else if (targetYM) {
        inRange = ymKey(dt) === targetYM;
      }
      if (inRange) matchedIds.push(exp._id);
    }

    if (matchedIds.length > 0) {
      await expenseSchema.updateMany(
        { _id: { $in: matchedIds } },
        { $set: { deductedInPayrollId: String(payrollDoc._id), deductedInPayrollNumber: payrollDoc.payNumber || null } }
      );
    }
  } catch (err) {
    console.error('[payroll] stampDeductedExpenses error:', err.message);
  }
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

Route.route("/payRoll", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await payRollSchema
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

Route.route("/get-last-saved-payRoll").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await payRollSchema.findOne(query).sort({
    payNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create payRoll
Route.route("/create-payRoll").post(async (req, res, next) => {

  try {
    if (req.body.amountPayUSD === null || req.body.amountPayUSD === undefined || isNaN(Number(req.body.amountPayUSD))) {
      req.body.amountPayUSD = 0;
    } else {
      req.body.amountPayUSD = Number(req.body.amountPayUSD);
    }
    if (req.body.amountPayFC === null || req.body.amountPayFC === undefined || isNaN(Number(req.body.amountPayFC))) {
      req.body.amountPayFC = 0;
    } else {
      req.body.amountPayFC = Number(req.body.amountPayFC);
    }
    if (req.body.amountPayUSD <= 0 && req.body.amountPayFC <= 0 && req.body.status === 'Partially-Paid') {
      req.body.status = 'UnPaid';
    }
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    req.body.branchId = branchId;
    const conflict = await findOverlappingPayroll({
      branchId,
      empId: req.body.employeeName?.id,
      empName: req.body.employeeName?.name,
      weekFrom: req.body.weekFrom,
      weekTo: req.body.weekTo,
      month: req.body.month,
    });
    if (conflict) {
      return res.status(409).json({
        status: 409,
        message: `Overlapping or duplicate PaySlip already exists for this employee: ${conflict}`,
      });
    }
    const result = await payRollSchema.create(req.body);
    await stampDeductedExpenses(result);
    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (error) {
    next(error);
  }
});

Route.route("/get-payRoll/:id").get(async (req, res, next) => {
  await payRollSchema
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

Route.route("/update-payRoll/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid payroll ID", status: 400 });
    if (req.body.amountPayUSD === null || req.body.amountPayUSD === undefined || isNaN(Number(req.body.amountPayUSD))) {
      req.body.amountPayUSD = 0;
    } else {
      req.body.amountPayUSD = Number(req.body.amountPayUSD);
    }
    if (req.body.amountPayFC === null || req.body.amountPayFC === undefined || isNaN(Number(req.body.amountPayFC))) {
      req.body.amountPayFC = 0;
    } else {
      req.body.amountPayFC = Number(req.body.amountPayFC);
    }
    if (req.body.amountPayUSD <= 0 && req.body.amountPayFC <= 0 && req.body.status === 'Partially-Paid') {
      req.body.status = 'UnPaid';
    }
    const result = await payRollSchema.findByIdAndUpdate(
      safeId,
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

Route.route("/delete-payRoll/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid payroll ID", status: 400 });
    await payRollSchema.findByIdAndRemove(safeId);
    // Release any Daily Expenses stamped by this PaySlip
    await expenseSchema.updateMany(
      { deductedInPayrollId: String(safeId) },
      { $set: { deductedInPayrollId: '', deductedInPayrollNumber: null } }
    );
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-payRoll").delete(async (req, res) => {
  await payRollSchema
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

Route.route("/payRoll-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField = '', filterValue = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    const trimmedSearch = String(search || '').trim();
    if (trimmedSearch) {
      const tokens = trimmedSearch.split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const isNum = !isNaN(Number(trimmedSearch));
      const prPrefixMatch = trimmedSearch.match(/^(?:PR|PAY)[-\s#]*0*(\d+)$/i);
      const parsedPayNum = prPrefixMatch ? Number(prPrefixMatch[1]) : (isNum ? Number(trimmedSearch) : null);

      query.$or = [
        { employeeName: regex },
        { 'employeeName.name': regex },
        { employeeDepartment: regex },
        { status: regex },
        { words: regex },
      ];
      if (parsedPayNum !== null && !isNaN(parsedPayNum)) {
        query.$or.push({ payNumber: parsedPayNum });
      }
      if (isNum) {
        query.$or.push({ daysW: Number(trimmedSearch) });
        query.$or.push({ totalPaidDollars: Number(trimmedSearch) });
        query.$or.push({ totalNet: Number(trimmedSearch) });
      }
    }

    const fField = String(filterField || '').trim();
    const fValue = String(filterValue || '').trim();
    if (fField && fValue) {
      const escaped = fValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const fRegex = new RegExp(escaped, 'i');
      const fieldMap = {
        customer: 'employeeName.name',
        employeeName: 'employeeName.name',
        status: 'status',
        employeeDepartment: 'employeeDepartment',
        payNumber: 'payNumber',
        daysW: 'daysW',
      };
      const dbField = fieldMap[fField];
      if (dbField === 'payNumber') {
        const pm = fValue.match(/^(?:PR|PAY)[-\s#]*0*(\d+)$/i);
        const num = pm ? Number(pm[1]) : Number(fValue);
        if (!isNaN(num)) query.payNumber = num;
      } else if (dbField === 'daysW') {
        const num = Number(fValue);
        if (!isNaN(num)) query.daysW = num;
      } else if (dbField) {
        query[dbField] = fRegex;
      }
    }

    const itemI = await payRollSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await payRollSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
