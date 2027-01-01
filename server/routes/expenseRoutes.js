const express = require("express");
const mongoose = require("mongoose");
const Route = express.Router();

function branchFilter(req) {
  const { branchId } = req.query;
  if (!branchId || branchId === 'ALL') return {};
  if (branchId === 'HQ') {
    return { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] };
  }
  return { branchId };
}
const { authenticate, isMasterOrCEO } = require("../Middleware/auth");
const { toSafeObjectId, cleanParamString } = require("../utils/objectIdUtils");
const { buildStrictExpenseProjectFilter } = require("../utils/projectIsolationUtils");
const { syncLinkedBankFeeExpense, deleteLinkedBankFeeExpense } = require("../utils/bankFeeUtils");
const { getUtcDayRange } = require("../utils/cashUtils");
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

const { object } = require("joi");

const parseSafeDate = (v) => {
  if (!v) return new Date();
  if (v instanceof Date && !isNaN(v.getTime())) return v;
  if (typeof v === 'object') {
    if (v.$d instanceof Date && !isNaN(v.$d.getTime())) return v.$d;
    if (v['$y'] !== undefined) {
      const d = new Date(
        Number(v['$y']),
        Number(v['$M'] !== undefined ? v['$M'] : 0),
        Number(v['$D'] !== undefined ? v['$D'] : 1),
        Number(v['$H'] !== undefined ? v['$H'] : 0),
        Number(v['$m'] !== undefined ? v['$m'] : 0),
        Number(v['$s'] !== undefined ? v['$s'] : 0)
      );
      if (!isNaN(d.getTime())) return d;
    }
  }
  const d = new Date(v);
  return isNaN(d.getTime()) ? new Date() : d;
};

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

Route.route("/dailyexpense", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await dailyExpenseSchema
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

Route.route("/create-dailyexpense").post(async (req, res, next) => {
  await dailyExpenseSchema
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

Route.route("/get-dailyexpense/:id").get(async (req, res, next) => {
  await dailyExpenseSchema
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

Route.route("/update-dailyexpense/:id").put(async (req, res, next) => {
  await dailyExpenseSchema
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

Route.route("/delete-dailyexpense/:id").delete(async (req, res, next) => {
  await dailyExpenseSchema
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

Route.route("/remove-dailyexpense").delete(async (req, res, next) => {
  await dailyExpenseSchema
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

Route.route("/expensesMonthlyTotal", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await dailyExpensesMonthlyTotalSchema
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

Route.route("/create-expensesMonthlyTotal").post(async (req, res, next) => {
  await dailyExpensesMonthlyTotalSchema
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

Route.route("/get-expensesMonthlyTotal/:id").get(async (req, res, next) => {
  await dailyExpensesMonthlyTotalSchema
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

Route.route("/update-expensesMonthlyTotal/:id").put(async (req, res, next) => {
  await dailyExpensesMonthlyTotalSchema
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

Route.route("/delete-expensesMonthlyTotal/:id").delete(async (req, res, next) => {
  await dailyExpensesMonthlyTotalSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully delete.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-expensesMonthlyTotal").delete(async (req, res, next) => {
  await dailyExpensesMonthlyTotalSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully delete.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/expense", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const summary = req.query.summary === 'true';
      const projection = {};
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
      const cleanMaintenanceId = cleanParamString(req.query.maintenanceId);

      // Rule 180: Strict 1-to-1 project isolation for Daily Expenses (authoritative accountNameInfo._id first; legacy name fallback only when _id is missing)
      const strictExpenseProjFilter = buildStrictExpenseProjectFilter({
        projectId: req.query.projectId,
        projectName: req.query.projectName
      });
      if (strictExpenseProjFilter) {
        Object.assign(filter, strictExpenseProjFilter);
      }
      if (cleanMaintenanceId) {
        const objectId = toSafeObjectId(cleanMaintenanceId);
        if (objectId) {
          filter['accountNameInfo._id'] = { $in: [cleanMaintenanceId, objectId] };
        } else {
          filter['accountNameInfo._id'] = cleanMaintenanceId;
        }
      }

      const result = await expenseSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/get-last-saved-expense").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await expenseSchema.findOne(query).sort({ expenseNumber: -1 }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
async function isCashDayClosed(dateVal, branchId) {
  const dayRange = getUtcDayRange(dateVal);
  if (!dayRange) return false;
  const branchScope = !branchId || branchId === 'HQ'
    ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
    : { branchId };
  const closedDoc = await cashSchema.findOne({
    ...branchScope,
    cashDate: { $gte: dayRange.start, $lt: dayRange.end },
    status: 'Close',
  }).select('_id cashNumber status').lean();
  return Boolean(closedDoc);
}

// Create expense
Route.route("/create-expense").post(async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const safeExpDate = parseSafeDate(req.body.expenseDate);
    if (!req.body.isAutoBankFee && !isMasterOrCEO(req.user)) {
      const closed = await isCashDayClosed(safeExpDate, branchId);
      if (closed) {
        return res.status(409).json({
          status: 409,
          message: "This day's cash ledger is closed. Reopen the day in Daily Cash before adding expenses.",
        });
      }
    }
    let targetNum = Number(req.body.expenseNumber);
    if (!targetNum || isNaN(targetNum)) {
      const highest = await expenseSchema.findOne(branchId ? { branchId } : {}).sort({
        expenseNumber: -1
      }).exec();
      targetNum = (highest?.expenseNumber || 0) + 1;
    } else {
      const existing = await expenseSchema.findOne({ branchId, expenseNumber: targetNum }).exec();
      if (existing) {
        const highest = await expenseSchema.findOne({ branchId }).sort({ expenseNumber: -1 }).exec();
        targetNum = Math.max(targetNum, (highest?.expenseNumber || 0)) + 1;
      }
    }

    const docData = {
      ...req.body,
      branchId,
      expenseNumber: targetNum,
      expenseDate: parseSafeDate(req.body.expenseDate),
    };
    if (docData._id && (!mongoose.Types.ObjectId.isValid(docData._id) || String(docData._id).length !== 24)) {
      delete docData._id;
    }

    let result;
    try {
      result = await expenseSchema.create(docData);
    } catch (createErr) {
      if (createErr.code === 11000) {
        const highest = await expenseSchema.findOne({ branchId }).sort({ expenseNumber: -1 }).exec();
        docData.expenseNumber = (highest?.expenseNumber || 0) + 1;
        result = await expenseSchema.create(docData);
      } else {
        throw createErr;
      }
    }

    if (result && !result.isAutoBankFee && (Number(result.bankFeeUSD || 0) > 0 || Number(result.bankFeeFC || 0) > 0)) {
      const feeExpId = await syncLinkedBankFeeExpense({
        sourceType: 'expense',
        sourceId: result._id,
        sourceNumber: `D-${String(result.expenseNumber || '').padStart(6, '0')}`,
        date: result.expenseDate,
        branchId: result.branchId || branchId || 'HQ',
        accountId: result.paidFromAccountId || '',
        accountName: result.paidFromAccountName || '',
        feeUSD: result.bankFeeUSD || 0,
        feeFC: result.bankFeeFC || 0,
        rate: result.rate || 2300,
        direction: 'withdrawal',
        actorName: req.user?.employeeName || result.Create?.person || 'Admin',
      }).catch((e) => { console.error('[bankFee] create-expense sync error:', e.message); return null; });
      if (feeExpId) {
        result = await expenseSchema.findByIdAndUpdate(result._id, { $set: { linkedFeeExpenseId: feeExpId } }, { new: true });
      }
    }

    if (result && result._id && !result.isAutoBankFee) {
      const { dispatchErpWebhook, isEmployeePayrollAdvanceExpense } = require('../utils/webhookDispatcher');
      const isEmpPayrollAdvance = isEmployeePayrollAdvanceExpense(result);
      dispatchErpWebhook('expense.created', {
        id: String(result._id),
        expenseNumber: result.expenseNumber,
        expenseDate: result.expenseDate,
        accountName: result.accountName || '',
        expenseCategory: typeof result.expenseCategory === 'string'
          ? result.expenseCategory
          : (result.expenseCategory?.expensesCategory || result.expenseCategory?.name || ''),
        amount: Number(result.amount || 0),
        total: Number(result.total || 0),
        paidFromAccountName: result.paidFromAccountName || '',
        description: result.description || result.reason || '',
        isEmpPayrollAdvance,
        branchId: result.branchId || branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: result.branchId || branchId || 'HQ' });
    }

    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (error) {
    next(error);
  }
});

Route.route("/get-expense/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid expense ID", status: 400 });
  await expenseSchema
    .findById(safeId)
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

Route.route("/update-expense/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid expense ID", status: 400 });
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.isAutoBankFee;
    delete updateData.deductedInPayrollId;
    delete updateData.deductedInPayrollNumber;
    if (updateData.expenseDate) {
      updateData.expenseDate = parseSafeDate(updateData.expenseDate);
    }
    const beforeExp = await expenseSchema.findById(safeId).lean();
    if (!beforeExp) return res.status(404).json({ message: "Expense not found.", status: 404 });
    if (beforeExp.isAutoBankFee) {
      const refNum = beforeExp?.sourceRef?.number || beforeExp?.sourceRef?.type || 'its source transaction';
      return res.status(409).json({
        status: 409,
        message: `This BANK FEES expense is managed automatically by ${refNum}. Edit the source transaction instead.`,
      });
    }
    if (beforeExp.deductedInPayrollId && req.query?.force !== 'true') {
      const prLabel = beforeExp?.deductedInPayrollNumber
        ? `PR-${String(beforeExp.deductedInPayrollNumber).padStart(6, '0')}`
        : beforeExp.deductedInPayrollId;
      return res.status(409).json({
        status: 409,
        message: `This employee expense has already been deducted in PaySlip ${prLabel}. Delete or adjust the PaySlip first.`,
      });
    }
    if (!isMasterOrCEO(req.user)) {
      const targetBranch = beforeExp.branchId || 'HQ';
      const origClosed = await isCashDayClosed(beforeExp.expenseDate, targetBranch);
      const newClosed = updateData.expenseDate ? await isCashDayClosed(updateData.expenseDate, targetBranch) : false;
      if (origClosed || newClosed) {
        return res.status(409).json({
          status: 409,
          message: "This day's cash ledger is closed. Reopen the day in Daily Cash before editing expenses.",
        });
      }
    }
    let result = await expenseSchema.findByIdAndUpdate(safeId, {
      $set: updateData,
    }, { new: true });
    if (result && !result.isAutoBankFee && (beforeExp?.linkedFeeExpenseId || Number(result.bankFeeUSD || 0) > 0 || Number(result.bankFeeFC || 0) > 0)) {
      const feeExpId = await syncLinkedBankFeeExpense({
        sourceType: 'expense',
        sourceId: result._id,
        sourceNumber: `D-${String(result.expenseNumber || '').padStart(6, '0')}`,
        date: result.expenseDate,
        branchId: result.branchId || 'HQ',
        accountId: result.paidFromAccountId || '',
        accountName: result.paidFromAccountName || '',
        feeUSD: result.bankFeeUSD || 0,
        feeFC: result.bankFeeFC || 0,
        rate: result.rate || 2300,
        direction: 'withdrawal',
        actorName: req.user?.employeeName || 'Admin',
        existingExpenseId: beforeExp?.linkedFeeExpenseId || result.linkedFeeExpenseId || null,
      }).catch((e) => { console.error('[bankFee] update-expense sync error:', e.message); return result.linkedFeeExpenseId || null; });
      if ((feeExpId || '') !== (result.linkedFeeExpenseId || '')) {
        result = await expenseSchema.findByIdAndUpdate(req.params.id, { $set: { linkedFeeExpenseId: feeExpId || '' } }, { new: true });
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

Route.route("/delete-expense/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid expense ID", status: 400 });
    const beforeExp = await expenseSchema.findById(safeId).lean();
    if (beforeExp?.isAutoBankFee) {
      const refNum = beforeExp?.sourceRef?.number || beforeExp?.sourceRef?.type || 'its source transaction';
      return res.status(409).json({
        status: 409,
        message: `This BANK FEES expense is managed automatically by ${refNum}. Edit or delete the source transaction instead.`,
      });
    }
    if (beforeExp?.deductedInPayrollId && req.query?.force !== 'true') {
      const prLabel = beforeExp?.deductedInPayrollNumber
        ? `PR-${String(beforeExp.deductedInPayrollNumber).padStart(6, '0')}`
        : beforeExp.deductedInPayrollId;
      return res.status(409).json({
        status: 409,
        message: `This employee expense has already been deducted in PaySlip ${prLabel}. Delete or adjust the PaySlip first.`,
      });
    }
    if (beforeExp && !isMasterOrCEO(req.user)) {
      const closed = await isCashDayClosed(beforeExp.expenseDate, beforeExp.branchId || 'HQ');
      if (closed) {
        return res.status(409).json({
          status: 409,
          message: "This day's cash ledger is closed. Reopen the day in Daily Cash before deleting expenses.",
        });
      }
    }
    if (beforeExp?.linkedFeeExpenseId) {
      await deleteLinkedBankFeeExpense(beforeExp.linkedFeeExpenseId);
    }
    await expenseSchema.findByIdAndRemove(safeId);
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-expense").delete(async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-expense is disabled for data safety." });
});

Route.route("/expensesCategory", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await dailyExpensesCategorySchema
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

// Legacy /migrate-home-to-receivables removed in v3.7.68 (Rule 164 security hardening)

Route.route("/create-expensesCategory").post(async (req, res, next) => {
  try {
    const cleanName = String(req.body.expensesCategory || '').trim();
    if (!cleanName) {
      return res.status(400).json({ message: "Category name is required.", status: 400 });
    }
    const escaped = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await dailyExpensesCategorySchema
      .findOne({ expensesCategory: new RegExp(`^${escaped}$`, 'i') })
      .lean();
    if (existing) {
      return res.status(409).json({
        message: `Category "${existing.expensesCategory}" already exists.`,
        status: 409,
      });
    }
    const result = await dailyExpensesCategorySchema.create({ ...req.body, expensesCategory: cleanName });

    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-expensesCategory/:id").get(async (req, res, next) => {
  await dailyExpensesCategorySchema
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

Route.route("/update-expensesCategory/:id").put(async (req, res, next) => {
  try {
    const categoryId = req.params.id;
    const newName = (req.body.expensesCategory || '').trim();

    if (!newName) {
      return res.status(400).json({ error: "Category name is required" });
    }

    // 1. Fetch current category to get the old name
    const existingCategory = await dailyExpensesCategorySchema.findById(categoryId);
    const oldName = existingCategory ? existingCategory.expensesCategory : null;

    // 2. Update category document
    const updatedCategory = await dailyExpensesCategorySchema.findByIdAndUpdate(
      categoryId,
      { $set: { expensesCategory: newName } },
      { new: true }
    );

    let cascadedExpenseCount = 0;
    let cascadedDailyExpenseCount = 0;

    // 3. Cascade update to expense records if oldName exists or by category ID
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const orConditions = [
      { "expenseCategory._id": categoryId },
      { "expenseCategory._id": new mongoose.Types.ObjectId(categoryId) }
    ];
    if (oldName) {
      const oldRegex = new RegExp(`^${escapeRegex(oldName)}$`, 'i');
      orConditions.push({ "expenseCategory.expensesCategory": oldRegex });
      orConditions.push({ "expenseCategory": oldRegex });
    }

    const r1 = await expenseSchema.updateMany(
      { $or: orConditions },
      {
        $set: {
          "expenseCategory.expensesCategory": newName,
          "expenseCategory._id": categoryId
        }
      }
    );
    cascadedExpenseCount = r1.modifiedCount || 0;

    if (oldName) {
      const oldRegex = new RegExp(`^${escapeRegex(oldName)}$`, 'i');
      const r2 = await dailyExpenseSchema.updateMany(
        { expenseCategory: oldRegex },
        { $set: { expenseCategory: newName } }
      );
      cascadedDailyExpenseCount = r2.modifiedCount || 0;
    }

    res.json({
      data: updatedCategory,
      msg: "Category updated and cascaded successfully.",
      cascadedExpenseCount,
      cascadedDailyExpenseCount
    });
  } catch (err) {
    console.error("Error updating category with cascade:", err);
    return next(err);
  }
});

Route.route("/delete-expensesCategory/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid category ID", status: 400 });
    const cat = await dailyExpensesCategorySchema.findById(safeId).lean();
    if (!cat) return res.status(404).json({ message: "Category not found", status: 404 });

    const idStr = String(cat._id);
    const orChecks = [
      { 'expenseCategory._id': idStr },
      { 'expenseCategory._id': safeId },
    ];
    if (cat.expensesCategory) {
      const escaped = String(cat.expensesCategory).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      orChecks.push({ 'expenseCategory.expensesCategory': new RegExp(`^${escaped}$`, 'i') });
      orChecks.push({ expenseCategory: new RegExp(`^${escaped}$`, 'i') });
    }
    const inUse = await expenseSchema.findOne({ $or: orChecks }).lean();
    if (inUse) {
      return res.status(409).json({
        status: 409,
        message: `Category "${cat.expensesCategory}" is linked to existing expenses and cannot be deleted.`,
      });
    }
    await dailyExpensesCategorySchema.findByIdAndRemove(safeId);
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-expensesCategory").delete(async (req, res, next) => {
  await dailyExpensesCategorySchema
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

Route.route("/dailyExpense-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    if (search) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      query.$or = [{ expenseName: regex }, { description: regex }];
    }
    const itemI = await dailyExpenseSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await dailyExpenseSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

Route.route("/expense-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterOperator, filterValue } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (search) {
      const trimmed = search.trim();
      const escapedSearch = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      const isNum = !isNaN(Number(trimmed)) && trimmed !== '';
      // Support voucher prefixes like "D-016996", "D-16996", "d16996"
      const voucherMatch = trimmed.match(/^d-?0*(\d+)$/i);
      const parsedVoucherNum = voucherMatch ? Number(voucherMatch[1]) : null;

      const orConditions = [
        { description: regex },
        { accountName: regex },
        { paidFromAccountName: regex },
        { employeeName: regex },
        { 'employeeName.employee': regex },
        { expenseCategory: regex },
        { 'expenseCategory.expensesCategory': regex },
        { accountNameInfo: regex },
        { 'accountNameInfo.name': regex },
        ...buildSearchDateConditions(['expenseDate'], trimmed)
      ];
      if (parsedVoucherNum !== null && !isNaN(parsedVoucherNum)) {
        orConditions.push({ expenseNumber: parsedVoucherNum });
      }
      if (isNum) {
        const nVal = Number(trimmed);
        orConditions.push({ expenseNumber: nVal });
        orConditions.push({ amount: nVal });
        orConditions.push({ total: nVal });
      }
      mergeQueryCondition(query, { $or: orConditions });
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator,
        filterValue,
        fieldMap: {
          date: 'expenseDate',
          data: 'expenseDate',
          dataField: 'expenseDate',
          expenseDate: 'expenseDate',
          number: 'expenseNumber',
          expenseNumber: 'expenseNumber',
          category: ['expenseCategory.expensesCategory', 'expenseCategory'],
          name: ['accountNameInfo.name', 'accountName'],
          accountName: 'accountName',
          employee: ['employeeName.employee', 'employeeName'],
          description: 'description',
          paidFromAccountName: 'paidFromAccountName',
          total: 'total',
          amount: 'amount'
        },
        dateFields: ['date', 'data', 'expenseDate'],
        numericFields: ['number', 'expenseNumber', 'total', 'amount']
      });
      mergeQueryCondition(query, colCond);
    }
    const itemI = await expenseSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await expenseSchema.countDocuments(query);

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    console.error("Error fetching expense-Information:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = Route;
