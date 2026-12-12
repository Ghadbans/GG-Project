const express = require("express");
const Route = express.Router();
const { toSafeObjectId } = require("../utils/objectIdUtils");
const { authenticate, getAuthorizedBranchFilter } = require("../Middleware/auth");

function buildHqBranchQuery(branchId) {
  if (!branchId || branchId === 'ALL') return {};
  if (branchId === 'HQ') {
    return {
      $or: [
        { branchId: 'HQ' },
        { branchId: '' },
        { branchId: null },
        { branchId: { $exists: false } },
      ],
    };
  }
  return { branchId };
}

function branchFilter(req) {
  const auth = getAuthorizedBranchFilter(req, req.query?.branchId);
  if (auth && auth.branchId) return buildHqBranchQuery(auth.branchId);
  return auth || {};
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
  const empQuery = branchId && branchId !== 'ALL' ? { ...buildHqBranchQuery(branchId) } : {};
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
      .find(branchFilter(req))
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
    const query = branchFilter(req);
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
    const rawBranch = req.body.branchId || req.query.branchId;
    const branchId = rawBranch && rawBranch !== 'ALL' ? rawBranch : 'HQ';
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

    // Atomic payNumber assignment with 3-attempt E11000 retry loop
    const reqNum = Number(req.body.payNumber) || 0;
    const matchStage = buildHqBranchQuery(branchId);
    let result = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const agg = await payRollSchema.aggregate([
        { $match: matchStage },
        { $group: { _id: null, maxNum: { $max: '$payNumber' } } },
      ]);
      const maxNum = agg.length > 0 ? (Number(agg[0].maxNum) || 0) : 0;
      const finalPayNum = (attempt === 0 && reqNum > maxNum) ? reqNum : maxNum + 1 + attempt;
      try {
        result = await payRollSchema.create({ ...req.body, payNumber: finalPayNum });
        break;
      } catch (createErr) {
        if (createErr && createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }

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
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid payroll ID", status: 400 });
    const result = await payRollSchema.findOne({ _id: safeId, ...branchFilter(req) });
    if (!result) return res.status(404).json({ message: "Payroll not found.", status: 404 });
    res.json({
      data: result,
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/update-payRoll/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid payroll ID", status: 400 });
    const existing = await payRollSchema.findOne({ _id: safeId, ...branchFilter(req) }).lean();
    if (!existing) return res.status(404).json({ message: "Payroll not found.", status: 404 });

    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.branchId;

    // Rule 165: NEVER zero out amountPayUSD/amountPayFC on partial updates (e.g. status-only update)
    if (Object.prototype.hasOwnProperty.call(updatePayload, 'amountPayUSD')) {
      const n = Number(updatePayload.amountPayUSD);
      updatePayload.amountPayUSD = isNaN(n) ? 0 : n;
    }
    if (Object.prototype.hasOwnProperty.call(updatePayload, 'amountPayFC')) {
      const n = Number(updatePayload.amountPayFC);
      updatePayload.amountPayFC = isNaN(n) ? 0 : n;
    }
    const effectiveUSD = Object.prototype.hasOwnProperty.call(updatePayload, 'amountPayUSD')
      ? updatePayload.amountPayUSD
      : (Number(existing.amountPayUSD) || 0);
    const effectiveFC = Object.prototype.hasOwnProperty.call(updatePayload, 'amountPayFC')
      ? updatePayload.amountPayFC
      : (Number(existing.amountPayFC) || 0);
    if (effectiveUSD <= 0 && effectiveFC <= 0 && updatePayload.status === 'Partially-Paid') {
      updatePayload.status = 'UnPaid';
    }

    // Overlap check when dates or employee are modified
    const periodOrEmpTouched =
      Object.prototype.hasOwnProperty.call(updatePayload, 'weekFrom') ||
      Object.prototype.hasOwnProperty.call(updatePayload, 'weekTo') ||
      Object.prototype.hasOwnProperty.call(updatePayload, 'month') ||
      Object.prototype.hasOwnProperty.call(updatePayload, 'employeeName');
    if (periodOrEmpTouched) {
      const mergedEmp = updatePayload.employeeName || existing.employeeName;
      const conflict = await findOverlappingPayroll({
        branchId: existing.branchId || 'HQ',
        empId: mergedEmp?.id,
        empName: mergedEmp?.name,
        weekFrom: Object.prototype.hasOwnProperty.call(updatePayload, 'weekFrom') ? updatePayload.weekFrom : existing.weekFrom,
        weekTo: Object.prototype.hasOwnProperty.call(updatePayload, 'weekTo') ? updatePayload.weekTo : existing.weekTo,
        month: Object.prototype.hasOwnProperty.call(updatePayload, 'month') ? updatePayload.month : existing.month,
        excludeId: safeId,
      });
      if (conflict) {
        return res.status(409).json({
          status: 409,
          message: `Overlapping or duplicate PaySlip already exists for this employee: ${conflict}`,
        });
      }
    }

    const result = await payRollSchema.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updatePayload },
      { new: true }
    );

    // Re-sync deductedInPayrollId stamps whenever full payslip edit/recalc occurs
    if (periodOrEmpTouched || Object.prototype.hasOwnProperty.call(updatePayload, 'totalActualDeduction')) {
      await expenseSchema.updateMany(
        { deductedInPayrollId: String(safeId) },
        { $set: { deductedInPayrollId: '', deductedInPayrollNumber: null } }
      );
      await stampDeductedExpenses(result);
    }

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
    const deleted = await payRollSchema.findOneAndRemove({ _id: safeId, ...branchFilter(req) });
    if (!deleted) return res.status(404).json({ message: "Payroll not found.", status: 404 });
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

Route.route("/remove-payRoll").delete(async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-payRoll is disabled for data safety." });
});

Route.route("/payRoll-Information").get(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 100,
      search = '',
      filterField = '',
      filterValue = '',
      periodMode = 'all',
      year = '',
      month = '',
      status = 'ALL',
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const baseQuery = branchFilter(req);

    // Optional period filter (Month / Year / All) on `month` (accrual month of PaySlip)
    const pMode = String(periodMode || 'all').toLowerCase();
    const yrNum = parseInt(year, 10);
    const moNum = parseInt(month, 10);
    if (pMode === 'month' && !isNaN(yrNum) && !isNaN(moNum) && moNum >= 1 && moNum <= 12) {
      const startDate = new Date(Date.UTC(yrNum, moNum - 1, 1, 0, 0, 0, 0));
      const endDate = new Date(Date.UTC(yrNum, moNum, 0, 23, 59, 59, 999));
      baseQuery.month = { $gte: startDate, $lte: endDate };
    } else if (pMode === 'year' && !isNaN(yrNum)) {
      const startDate = new Date(Date.UTC(yrNum, 0, 1, 0, 0, 0, 0));
      const endDate = new Date(Date.UTC(yrNum, 11, 31, 23, 59, 59, 999));
      baseQuery.month = { $gte: startDate, $lte: endDate };
    }

    // Compute period-wide KPI summary BEFORE applying status filter so all 3 cards stay populated
    const periodDocs = await payRollSchema
      .find(baseQuery)
      .select('status totalNet totalPaidDollars CreditFC CreditUSD amountPayFC amountPayUSD rate')
      .lean();

    const summary = {
      all: { count: 0, totalFC: 0, totalUSD: 0 },
      paid: { count: 0, totalFC: 0, totalUSD: 0 },
      unpaid: { count: 0, totalFC: 0, totalUSD: 0 },
    };
    for (const d of periodDocs) {
      const st = String(d.status || '').trim().toLowerCase();
      const netFC = Math.max(0, Number(d.totalNet) || 0);
      const rateVal = Number(d.rate) > 0 ? Number(d.rate) : 0;
      const netUSD = Number(d.totalPaidDollars) > 0
        ? Number(d.totalPaidDollars)
        : (rateVal > 0 ? netFC / rateVal : 0);

      summary.all.count += 1;
      summary.all.totalFC += netFC;
      summary.all.totalUSD += netUSD;

      if (st === 'paid') {
        summary.paid.count += 1;
        summary.paid.totalFC += netFC;
        summary.paid.totalUSD += netUSD;
      } else {
        const remFC = (Number(d.CreditFC) > 0) ? Number(d.CreditFC) : netFC;
        const remUSD = (Number(d.CreditUSD) > 0) ? Number(d.CreditUSD) : netUSD;
        summary.unpaid.count += 1;
        summary.unpaid.totalFC += remFC;
        summary.unpaid.totalUSD += remUSD;
      }
    }
    summary.all.totalFC = Math.round(summary.all.totalFC * 100) / 100;
    summary.all.totalUSD = Math.round(summary.all.totalUSD * 100) / 100;
    summary.paid.totalFC = Math.round(summary.paid.totalFC * 100) / 100;
    summary.paid.totalUSD = Math.round(summary.paid.totalUSD * 100) / 100;
    summary.unpaid.totalFC = Math.round(summary.unpaid.totalFC * 100) / 100;
    summary.unpaid.totalUSD = Math.round(summary.unpaid.totalUSD * 100) / 100;

    const query = { ...baseQuery };

    // Apply KPI status filter
    const cleanStatus = String(status || 'ALL').trim().toLowerCase();
    if (cleanStatus === 'paid') {
      query.status = /^paid$/i;
    } else if (cleanStatus === 'unpaid') {
      query.status = { $not: /^paid$/i };
    }

    const trimmedSearch = String(search || '').trim();
    if (trimmedSearch) {
      const tokens = trimmedSearch.split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const isNum = !isNaN(Number(trimmedSearch));
      const prPrefixMatch = trimmedSearch.match(/^(?:PR|PAY)[-\s#]*0*(\d+)$/i);
      const parsedPayNum = prPrefixMatch ? Number(prPrefixMatch[1]) : (isNum ? Number(trimmedSearch) : null);

      const searchOr = [
        { employeeName: regex },
        { 'employeeName.name': regex },
        { employeeDepartment: regex },
        { status: regex },
        { words: regex },
      ];
      if (parsedPayNum !== null && !isNaN(parsedPayNum)) {
        searchOr.push({ payNumber: parsedPayNum });
      }
      if (isNum) {
        searchOr.push({ daysW: Number(trimmedSearch) });
        searchOr.push({ totalPaidDollars: Number(trimmedSearch) });
        searchOr.push({ totalNet: Number(trimmedSearch) });
      }
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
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
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)), summary });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
