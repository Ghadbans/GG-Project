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

const MONTH_NAME_MAP = {
  jan: 1, january: 1, janvier: 1, janv: 1,
  feb: 2, february: 2, fevrier: 2, fev: 2,
  mar: 3, march: 3, mars: 3,
  apr: 4, april: 4, avril: 4, avr: 4,
  may: 5, mai: 5,
  jun: 6, june: 6, juin: 6,
  jul: 7, july: 7, juillet: 7, juil: 7,
  aug: 8, august: 8, aout: 8,
  sep: 9, sept: 9, september: 9, septembre: 9,
  oct: 10, october: 10, octobre: 10,
  nov: 11, november: 11, novembre: 11,
  dec: 12, december: 12, decembre: 12,
};

function parseYearMonthValue(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !isNaN(raw.getTime())) {
    // Shift UTC >= 22:00 by +2h so DRC UTC+2 midnight timestamps (e.g. 2026-07-31T22:00:00.000Z) resolve to their local month (August 2026)
    const d = raw.getUTCHours() >= 22 ? new Date(raw.getTime() + 2 * 3600 * 1000) : raw;
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  }
  const s = String(raw).trim();
  if (!s) return null;

  // 1. ISO timestamp (e.g. "2024-11-11T22:00:00.000Z" or "2026-07-31T22:00:00.000Z")
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) {
      const shifted = dt.getUTCHours() >= 22 ? new Date(dt.getTime() + 2 * 3600 * 1000) : dt;
      return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1 };
    }
  }

  // 2. YYYY-MM or YYYY/MM or YYYY-MM-DD
  let m = s.match(/^(\d{4})[\/\-](\d{1,2})(?:[\/\-](\d{1,2}))?$/);
  if (m) {
    const yr = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10);
    if (mo >= 1 && mo <= 12) return { year: yr, month: mo };
  }

  // 3. MM/YYYY or MM-YYYY
  m = s.match(/^(\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    const mo = parseInt(m[1], 10);
    const yr = parseInt(m[2], 10);
    if (mo >= 1 && mo <= 12) return { year: yr, month: mo };
  }

  // 4. DD/MM/YYYY or DD-MM-YYYY
  m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    let yr = parseInt(m[3], 10);
    if (yr < 100) yr += 2000;
    const mo = parseInt(m[2], 10);
    if (mo >= 1 && mo <= 12) return { year: yr, month: mo };
  }

  // 5. English/French month name + 4-digit year (e.g. "AUGUST/2026", "Aug 2026", "AOÛT 2026", "2026-August")
  const norm = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const yrMatch = norm.match(/\b(19\d{2}|20\d{2})\b/);
  if (yrMatch) {
    const yr = parseInt(yrMatch[1], 10);
    const tokens = norm.replace(/[^a-z]+/g, ' ').trim().split(/\s+/);
    for (const tok of tokens) {
      if (MONTH_NAME_MAP[tok]) {
        return { year: yr, month: MONTH_NAME_MAP[tok] };
      }
    }
  }

  // 6. Generic JS Date fallback
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    const shifted = dt.getUTCHours() >= 22 ? new Date(dt.getTime() + 2 * 3600 * 1000) : dt;
    return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1 };
  }
  return null;
}

function resolvePayrollYearMonth(doc) {
  if (!doc) return null;
  return (
    parseYearMonthValue(doc.month) ||
    parseYearMonthValue(doc.weekFrom) ||
    parseYearMonthValue(doc.payDate) ||
    parseYearMonthValue(doc.createdAt) ||
    null
  );
}

function matchesPayrollPeriod(doc, periodMode, yrNum, moNum) {
  const mode = String(periodMode || 'all').toLowerCase();
  if (mode === 'all') return true;
  const ym = resolvePayrollYearMonth(doc);
  if (!ym) return false;
  if (mode === 'year') {
    return !isNaN(yrNum) ? ym.year === yrNum : true;
  }
  if (mode === 'month') {
    if (!isNaN(yrNum) && !isNaN(moNum) && moNum >= 1 && moNum <= 12) {
      return ym.year === yrNum && ym.month === moNum;
    }
    return true;
  }
  return true;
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
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 100);
    const skip = (pageNum - 1) * limitNum;
    const baseQuery = branchFilter(req);

    // Rule 175: Fetch branch-scoped payrolls and apply multi-format period matching in JS
    // because historical records store `month` as BSON String (1,317+ docs) while newer records store BSON Date.
    const pMode = String(periodMode || 'all').toLowerCase();
    const yrNum = parseInt(year, 10);
    const moNum = parseInt(month, 10);

    const allBranchDocs = await payRollSchema.find(baseQuery).sort({ _id: -1 }).lean();
    const periodDocs = pMode === 'all'
      ? allBranchDocs
      : allBranchDocs.filter((d) => matchesPayrollPeriod(d, pMode, yrNum, moNum));

    // Compute period-wide KPI summary BEFORE applying status/search filters (preserving negative Net Pay accurately)
    const summary = {
      all: { count: 0, totalFC: 0, totalUSD: 0 },
      paid: { count: 0, totalFC: 0, totalUSD: 0 },
      unpaid: { count: 0, totalFC: 0, totalUSD: 0 },
    };
    for (const d of periodDocs) {
      const st = String(d.status || '').trim().toLowerCase();
      const netFC = Number(d.totalNet) || 0;
      const rateVal = Number(d.rate) > 0 ? Number(d.rate) : 0;
      const hasPaidDollars = d.totalPaidDollars !== undefined && d.totalPaidDollars !== null && d.totalPaidDollars !== '' && !isNaN(Number(d.totalPaidDollars));
      const netUSD = hasPaidDollars ? Number(d.totalPaidDollars) : (rateVal > 0 ? netFC / rateVal : 0);

      summary.all.count += 1;
      summary.all.totalFC += netFC;
      summary.all.totalUSD += netUSD;

      if (st === 'paid') {
        summary.paid.count += 1;
        summary.paid.totalFC += netFC;
        summary.paid.totalUSD += netUSD;
      } else {
        const hasCreditFC = d.CreditFC !== undefined && d.CreditFC !== null && d.CreditFC !== '' && Number(d.CreditFC) !== 0;
        const hasCreditUSD = d.CreditUSD !== undefined && d.CreditUSD !== null && d.CreditUSD !== '' && Number(d.CreditUSD) !== 0;
        const remFC = hasCreditFC ? Number(d.CreditFC) : netFC;
        const remUSD = hasCreditUSD ? Number(d.CreditUSD) : netUSD;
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

    // Apply KPI status filter
    const cleanStatus = String(status || 'ALL').trim().toLowerCase();
    let filtered = periodDocs;
    if (cleanStatus === 'paid') {
      filtered = filtered.filter((d) => String(d.status || '').trim().toLowerCase() === 'paid');
    } else if (cleanStatus === 'unpaid') {
      filtered = filtered.filter((d) => String(d.status || '').trim().toLowerCase() !== 'paid');
    }

    // Apply search filter
    const trimmedSearch = String(search || '').trim();
    if (trimmedSearch) {
      const tokens = trimmedSearch.split(/\s+/).filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1
        ? new RegExp(tokens.map((t) => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const isNum = !isNaN(Number(trimmedSearch));
      const prPrefixMatch = trimmedSearch.match(/^(?:PR|PAY)[-\s#]*0*(\d+)$/i);
      const parsedPayNum = prPrefixMatch ? Number(prPrefixMatch[1]) : (isNum ? Number(trimmedSearch) : null);

      filtered = filtered.filter((d) => {
        const empStr = typeof d.employeeName === 'string'
          ? d.employeeName
          : (d.employeeName?.name || d.employeeName?.employeeName || '');
        if (regex.test(empStr)) return true;
        if (regex.test(String(d.employeeDepartment || ''))) return true;
        if (regex.test(String(d.status || ''))) return true;
        if (regex.test(String(d.words || ''))) return true;
        if (d.payDate && regex.test(new Date(d.payDate).toISOString().slice(0, 10))) return true;
        if (d.month && regex.test(String(d.month))) return true;
        if (parsedPayNum !== null && !isNaN(parsedPayNum) && Number(d.payNumber) === parsedPayNum) return true;
        if (isNum) {
          const n = Number(trimmedSearch);
          if (Number(d.daysW) === n || Number(d.totalPaidDollars) === n || Number(d.totalNet) === n) return true;
        }
        return false;
      });
    }

    // Apply column filter (supports date/month/text/numeric & operators)
    const fField = String(filterField || '').trim();
    const fOp = String(req.query.filterOperator || 'contains').trim().toLowerCase();
    const fValue = String(filterValue || '').trim();
    if (fField && (fValue || fOp === 'isempty' || fOp === 'isnotempty')) {
      const anyTokens = fOp === 'isanyof'
        ? fValue.split(',').map((t) => t.trim()).filter(Boolean)
        : [fValue];
      const fRegexes = anyTokens.map((tok) => {
        const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pat = fOp === 'equals' || fOp === '=' || fOp === 'is' ? `^${escaped}$`
          : fOp === 'startswith' ? `^${escaped}`
          : fOp === 'endswith' ? `${escaped}$`
          : escaped;
        return new RegExp(pat, 'i');
      });
      const matchesAny = (str) => fRegexes.some((rx) => rx.test(String(str || '')));
      filtered = filtered.filter((d) => {
        if (fField === 'customer' || fField === 'employeeName') {
          const empStr = typeof d.employeeName === 'string'
            ? d.employeeName
            : (d.employeeName?.name || d.employeeName?.employeeName || '');
          return matchesAny(empStr);
        }
        if (fField === 'status') return matchesAny(d.status);
        if (fField === 'employeeDepartment') return matchesAny(d.employeeDepartment);
        if (fField === 'payDate' || fField === 'date' || fField === 'dataField' || fField === 'month') {
          const dt = d.payDate ? new Date(d.payDate) : null;
          const dmy = dt && !isNaN(dt.getTime())
            ? `${String(dt.getUTCDate()).padStart(2, '0')}/${String(dt.getUTCMonth() + 1).padStart(2, '0')}/${dt.getUTCFullYear()}`
            : '';
          const ymd = dt && !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : '';
          const monthStr = String(d.month || '');
          return matchesAny(dmy) || matchesAny(ymd) || matchesAny(monthStr);
        }
        if (fField === 'payNumber') {
          return anyTokens.some((tok) => {
            const pm = tok.match(/^(?:PR|PAY)[-\s#]*0*(\d+)$/i);
            const num = pm ? Number(pm[1]) : Number(tok);
            return !isNaN(num) && Number(d.payNumber) === num;
          });
        }
        if (fField === 'daysW') {
          return anyTokens.some((tok) => {
            const num = Number(tok);
            return !isNaN(num) && Number(d.daysW) === num;
          });
        }
        return true;
      });
    }

    const totalItem = filtered.length;
    const itemI = filtered.slice(skip, skip + limitNum);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / limitNum), summary });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

Route._test = {
  parseYearMonthValue,
  resolvePayrollYearMonth,
  matchesPayrollPeriod,
};

module.exports = Route;
