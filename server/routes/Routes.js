const express = require("express");
const Route = express.Router();
const { authenticate, requireCEO, requireCEOOrAdmin, isMasterOrCEO, isAdminOrCEO, getAuthorizedBranchFilter } = require("../Middleware/auth");
const crypto = require("crypto");
const { toSafeObjectId } = require("../utils/objectIdUtils");
const { normalizeCashAmountRows, computeCashDualTotals, getUtcDayRange, inferCashAccountType } = require("../utils/cashUtils");
const { syncLinkedBankFeeExpense, deleteLinkedBankFeeExpense } = require("../utils/bankFeeUtils");
const { upsertOrDedupeFrontendNotification, logPaymentAuditSnapshot } = require("../utils/historyUtils");
const { extractCustomerId, recalculateAndSyncCustomerCredit } = require("../utils/customerCreditUtils");
const { sanitizeCompanyProfilePayload, sanitizeCompanyProfileDoc } = require("../utils/logoSanitizer");
const { invalidateCurrencyConfigCache } = require("../utils/currencySnapshotPlugin");
const { filterModulesByTenantLicense } = require("../Middleware/moduleLicenseGuard");
const { resolveEffectiveTenantState } = require("../Middleware/tenantGuard");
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
const posTerminalSchema = require("../model/posTerminalSchema");
let departmentSchema = require("../model/departmentSchema");
let SupplierSchema = require("../model/suppliersSchema");
let RateReturnSchema = require("../model/rateReturnSchema");
const { syncInvoiceBalances, normalizePosBalances } = require("../utils/invoiceBalanceUtils");
const { buildCustomerFilter, applyCustomerFilter } = require("../utils/customerFilterUtils");
const { validateGoodsStockAvailability, isInactivePosStatus } = require("../model/stockUtils");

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

Route.route('/delete-branch').post(requireCEO, async (req, res, next) => {
  try {
    const branchIdToDelete = String(req.body.branchIdToDelete || '').trim();
    const targetBranch = String(req.body.transferToBranchId || req.body.transferBranchId || '').trim();

    if (!branchIdToDelete) {
      return res.status(400).json({ msg: 'branchIdToDelete is required' });
    }
    if (branchIdToDelete.toUpperCase() === 'HQ') {
      return res.status(400).json({ msg: 'Cannot delete the primary HQ branch.' });
    }

    const company = await companyProfileSchema.findOne({});
    if (targetBranch && targetBranch !== branchIdToDelete) {
      const targetExists = targetBranch === 'HQ' || (company?.branches || []).some((b) => b.branchId === targetBranch);
      if (!targetExists) {
        return res.status(400).json({ msg: `Target transfer branch "${targetBranch}" does not exist.` });
      }
      const optionalModels = [
        '../model/fleetSchema',
        '../model/inspectionReportSchema',
        '../model/bankAccountSchema',
        '../model/deliveryNoteSchema',
        '../model/attachmentSchema',
        '../model/posTerminalSchema',
        '../model/factoryProductSchema',
        '../model/blockProductionSchema',
        '../model/blockSalesSchema',
        '../model/blockDamageSchema',
        '../model/blockMixerSchema',
        '../model/blockConfigSchema',
      ].map((p) => { try { return require(p); } catch (_) { return null; } }).filter(Boolean);

      const modelsToUpdate = [
        customerSchema,
        estimationSchema,
        purchaseSchema,
        projectSchema,
        invoiceSchema,
        posSchema,
        paymentSchema,
        expenseSchema,
        dailyExpenseSchema,
        cashSchema,
        payRollSchema,
        employeeSchema,
        employeeAttendanceShema,
        planingSchema,
        employeeUserSchema,
        grantAccessSchema,
        itemSchema,
        itemPurchaseSchema,
        itemOutSchema,
        itemReturnSchema,
        purchaseOrderSchema,
        maintenanceSchema,
        SupplierSchema,
        rateSchema,
        paymentRateSchema,
        RateReturnSchema,
        notificationSchema,
        ...optionalModels,
      ];

      for (const Model of modelsToUpdate) {
        if (Model && typeof Model.updateMany === 'function') {
          await Model.updateMany(
            { branchId: branchIdToDelete },
            { $set: { branchId: targetBranch } }
          );
        }
      }
    }

    if (company && Array.isArray(company.branches)) {
      company.branches = company.branches.filter(b => b.branchId !== branchIdToDelete);
      await companyProfileSchema.updateOne({ _id: company._id }, { $set: { branches: company.branches } });
    }

    res.status(200).json({ msg: 'Branch successfully deleted and data transferred.' });
  } catch (err) {
    console.error('Error deleting branch:', err);
    res.status(500).json({ msg: 'Server error during branch deletion' });
  }
});
Route.route("/CalculateTotal").post(async (req, res, next) => {
  try {
    // Disabled legacy manual calculation route. Hooks now handle this automatically.
    res.status(200).json({msg:'calculation completed'})
  } catch (error) {
    return next(error);
  }
});

// Get all message

Route.route("/message", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    const msgFilter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
    if (req.tenantId) msgFilter.tenantId = req.tenantId;
    await messageSchema
      .find(msgFilter)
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

// Create message

Route.route("/create-message").post(async (req, res, next) => {
  try {
    const now = new Date();
    const payload = {
      ...req.body,
      nowDate: req.body.nowDate || now.toLocaleDateString(),
      nowTime: req.body.nowTime || now.toLocaleTimeString()
    };
    const message = new messageSchema(payload);
    await message.save();
    if (typeof req.emitToTenant === 'function') {
      req.emitToTenant('newMessage', message);
    }
    res.status(201).send('Message Saved Successfully');
} catch (error) {
    res.status(500).send('Error saving Message')
}
});
Route.route("/get-message/:id").get(async (req, res, next) => {
  await messageSchema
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
Route.route("/update-message/:id").put(async (req, res, next) => {
  await messageSchema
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
Route.route("/delete-message/:id").delete(async (req, res, next) => {
  await messageSchema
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


// Get all notification

Route.route("/notification", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const filter = branchFilter(req);
      if (req.tenantId) filter.tenantId = req.tenantId;
      if (req.query.idInfo) {
        filter.idInfo = req.query.idInfo;
      } else if (req.query.projectId) {
        filter.idInfo = req.query.projectId;
      }

      if (req.query.startDate && req.query.endDate) {
        const start = new Date(req.query.startDate);
        const end = new Date(req.query.endDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          filter.dateNotification = { $gte: start, $lte: end };
        }
      }

      if (req.query.search && req.query.search.trim()) {
        const sRegex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        appendAndCondition(filter, {
          $or: [
            { person: sRegex },
            { reason: sRegex },
            { branchId: sRegex }
          ]
        });
      }

      let query = notificationSchema.find(filter).sort({ dateNotification: -1, _id: -1 });
      if (req.query.limit) {
        const limitNum = parseInt(req.query.limit, 10);
        if (!isNaN(limitNum) && limitNum > 0) {
          query = query.limit(limitNum);
        }
      } else if (!req.query.idInfo && !req.query.projectId && req.query.all !== 'true') {
        query = query.limit(300);
      }

      const result = await query.lean().exec();
      res.json({
        data: result,
        notification: "Data successfully fetched!",
        status: 200,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Create notification

Route.route("/create-notification").post(async (req, res, next) => {
  try {
    await upsertOrDedupeFrontendNotification(req.body, req);
    res.status(201).send('notification Saved Successfully');
  } catch (error) {
    console.warn('create-notification non-fatal error:', error.message);
    res.status(200).send('notification Saved Successfully');
  }
});



// Get all customers


// Create customer



// Get single customer


// Update single customer


// Delete single customer



// Delete all customer



// Get all daily expenses




// Create daily expenses



// Get single daily expense


// Update single dailyexpense


// Delete single dailyexpense



// Delete all dailyexpense



// Get all Supplier



// Create Supplier



// Get single Supplier


// Update single Supplier


// Delete single Supplier



// Delete all Supplier



// get all dailyreport


Route.route("/dailyreport", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await dailyReportSchema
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

// Create daily dailyreport

Route.route("/create-dailyreport").post(async (req, res, next) => {
  await dailyReportSchema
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


// Get single dailyreport

Route.route("/get-dailyreport/:id").get(async (req, res, next) => {
  await dailyReportSchema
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

// Update single dailyreport

Route.route("/update-dailyreport/:id").put(async (req, res, next) => {
  await dailyReportSchema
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

// Delete single dailyreport

Route.route("/delete-dailyreport/:id").delete(async (req, res, next) => {
  await dailyReportSchema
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


// Delete all dailyreport

Route.route("/remove-dailyreport").delete(async (req, res, next) => {
  await dailyReportSchema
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


// get all employeeattendance



// Create employeeattendance



// Get single employeeattendance


// Update single employeeattendance


// Delete single employeeattendance



// Delete all employeeattendance


// get all planing


Route.route("/planing", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const filter = branchFilter(req);
      if (req.query.projectId) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.projectId); } catch (e) {}
        const pIds = objectId ? [req.query.projectId, objectId] : [req.query.projectId];
        appendAndCondition(filter, {
          $or: [
            { 'projectName._id': { $in: pIds } },
            { 'projectName': { $in: pIds } }
          ]
        });
      }
      if (req.query.startDate && req.query.endDate) {
        const s = new Date(req.query.startDate);
        const e = new Date(req.query.endDate);
        if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
          appendAndCondition(filter, {
            $or: [
              { planingDate: { $gte: s, $lte: e } },
              { planingDate: { $gte: req.query.startDate, $lte: req.query.endDate } }
            ]
          });
        }
      }
      const result = await planingSchema.find(filter).sort({ _id: -1 }).lean().exec();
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

// Create planing (with NaN/Infinity guard & per-day workNumber <= 1.0 over-allocation check)

Route.route("/create-planing").post(async (req, res, next) => {
  try {
    const rawBranch = req.body.branchId || req.query.branchId;
    const branchId = rawBranch && rawBranch !== 'ALL' ? rawBranch : 'HQ';
    const dayPay = Number(req.body.dayPayUSd);
    const workNum = Number(req.body.workNumber);
    if (!Number.isFinite(dayPay) || dayPay < 0) {
      return res.status(400).json({ status: 400, message: "Invalid daily labor rate (dayPayUSd). Please verify employee salary and exchange rate." });
    }
    if (!Number.isFinite(workNum) || workNum <= 0 || workNum > 1) {
      return res.status(400).json({ status: 400, message: "Work allocation (workNumber) must be between 0.1 and 1.0." });
    }
    const empId = String(req.body.employeeID || '').trim();
    const dt = req.body.planingDate ? new Date(req.body.planingDate) : null;
    if (empId && dt && !isNaN(dt.getTime())) {
      const start = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), 0, 0, 0, 0));
      const end = new Date(start.getTime() + 86400000);
      const existing = await planingSchema.find({
        ...buildHqAwareBranchScope(branchId),
        employeeID: empId,
        planingDate: { $gte: start, $lt: end },
      }).select('workNumber').lean();
      const alreadyAllocated = existing.reduce((s, r) => s + (Number(r.workNumber) || 0), 0);
      if (alreadyAllocated + workNum > 1.01) {
        return res.status(409).json({
          status: 409,
          message: `${req.body.employeeName || 'Employee'} is already allocated ${alreadyAllocated.toFixed(1)} day(s) on ${start.toISOString().slice(0, 10)} (cannot exceed 1.0 day).`,
        });
      }
    }
    const result = await planingSchema.create({ ...req.body, dayPayUSd: dayPay, workNumber: workNum, branchId });
    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});


// Get single planing

Route.route("/get-planing/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid planing ID", status: 400 });
  await planingSchema
    .findOne({ _id: safeId, ...branchFilter(req) })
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

// Update single planing

Route.route("/update-planing/:id").put(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid planing ID", status: 400 });
  const updates = { ...req.body };
  delete updates._id;
  delete updates.branchId;
  await planingSchema
    .findOneAndUpdate({ _id: safeId, ...branchFilter(req) }, {
      $set: updates,
    }, { new: true })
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

// Delete single planing

Route.route("/delete-planing/:id").delete(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid planing ID", status: 400 });
  await planingSchema
    .findOneAndRemove({ _id: safeId, ...branchFilter(req) })
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});


// Delete all planing (disabled for data safety)

Route.route("/remove-planing").delete(async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-planing is disabled for data safety." });
});

// get all payRoll




// Get single payRoll


// Update single payRoll


// Delete single payRoll



// Delete all payRoll



// get all employee



// Create employeeattendance



// Get single employee


// Update single employee


// Delete single employee



// Delete all employee



// get all employeeuser



// Create employeeuser





// Get single employeeuser


// Update single employeeuser


// Delete single employeeuser



// Delete all employeeuser



// get all invoice



// Get single invoice


// Update single invoice


// Delete single invoice



// Delete all invoice



// get all item



// Get single item


//Get Item that are less than 30%


// Delete single item



// Delete all item



// get all payment


Route.route("/payment", cors(corsOptionsDelegate)).get(
    async (req, res, next) => {
      try {
        const filter = {};
        if (req.query.branchId && req.query.branchId !== 'ALL') filter.branchId = req.query.branchId;
        if (req.query.customerId) {
          const custFilter = await buildCustomerFilter(req.query.customerId);
          applyCustomerFilter(filter, custFilter);
        }
        if (req.query.projectId) {
          filter['TotalAmount.id'] = req.query.projectId;
        }
        const result = await paymentSchema.find(filter).sort({ paymentNumber: -1, _id: -1 }).lean().exec();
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
Route.route("/get-last-saved-payment").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await paymentSchema.findOne(query).sort({
    paymentNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create payment
Route.route("/create-payment").post(async (req, res, next) => {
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

  //await paymentSchema
  const {
    customerName,
    amount,
    tax,
    bankCharge,
    modes,
    paymentDate,
    PaymentReceivedFC,
    PaymentReceivedUSD,
    paymentNumber,
    referenceNumber,
    description,
    remaining,Create,
    TotalAmount,
    excessAction,
    returnUSD,
    returnFC,
    transactionType,
    status,
    reason
  } = req.body
   try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const payMatchStage = branchId === 'HQ'
      ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
      : { branchId };
    const reqPayNum = Number(paymentNumber) || 0;

    // Rule 160: HQ-safe $max + 3-attempt E11000 retry loop for paymentNumber
    let createdResult = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const aggRes = await paymentSchema.aggregate([
        { $match: payMatchStage },
        { $group: { _id: null, maxNum: { $max: '$paymentNumber' } } }
      ]);
      const maxNum = aggRes.length > 0 ? (Number(aggRes[0].maxNum) || 0) : 0;
      const finalPayNum = (attempt === 0 && reqPayNum > maxNum) ? reqPayNum : maxNum + 1 + attempt;
      try {
        createdResult = await paymentSchema.create({
          customerName,
          amount,
          tax,
          bankCharge,
          modes,
          paymentDate,
          PaymentReceivedFC,
          PaymentReceivedUSD,
          paymentNumber: finalPayNum,
          referenceNumber,
          description,
          remaining,
          Create,
          TotalAmount,
          excessAction: excessAction || 'Credit',
          returnUSD: Number(returnUSD || 0),
          returnFC: Number(returnFC || 0),
          transactionType: transactionType || 'Payment',
          status: status || 'Cleared',
          reason: reason || 'Invoice',
          branchId
        });
        break;
      } catch (createErr) {
        if (createErr && createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }

    if (createdResult && (Number(req.body.bankFeeUSD || 0) > 0 || Number(req.body.bankFeeFC || 0) > 0 || req.body.bankAccountId || req.body.bankAccountName)) {
      let effectiveRate = Number(req.body.rate || 0);
      if (!(effectiveRate > 100)) {
        try {
          const latestRate = await rateSchema.findOne({}).sort({ _id: -1 }).lean();
          effectiveRate = Number(latestRate?.rate || 0) > 100 ? Number(latestRate.rate) : 2800;
        } catch (_) {
          effectiveRate = 2800;
        }
      }
      const feeDirection = String(createdResult.transactionType || '').trim().toLowerCase() === 'refund' ? 'withdrawal' : 'deposit';
      const feeExpId = await syncLinkedBankFeeExpense({
        sourceType: 'payment',
        sourceId: createdResult._id,
        sourceNumber: `PAY-${String(createdResult.paymentNumber || '').padStart(6, '0')}`,
        date: createdResult.paymentDate,
        branchId: createdResult.branchId || branchId || 'HQ',
        accountId: req.body.bankAccountId || '',
        accountName: req.body.bankAccountName || '',
        feeUSD: req.body.bankFeeUSD || 0,
        feeFC: req.body.bankFeeFC || 0,
        rate: effectiveRate,
        direction: feeDirection,
        actorName: req.user?.employeeName || createdResult.Create?.person || 'Admin',
      }).catch((e) => { console.error('[bankFee] create-payment sync error:', e.message); return null; });
      createdResult = await paymentSchema.findByIdAndUpdate(
        createdResult._id,
        {
          $set: {
            bankAccountId: req.body.bankAccountId || '',
            bankAccountName: req.body.bankAccountName || '',
            bankFeeUSD: Number(req.body.bankFeeUSD || 0),
            bankFeeFC: Number(req.body.bankFeeFC || 0),
            bankFeeSnapshot: req.body.bankFeeSnapshot || null,
            linkedFeeExpenseId: feeExpId || '',
          },
        },
        { new: true }
      );
    }

    if (createdResult && Array.isArray(TotalAmount)) {
      const invIds = TotalAmount.map(item => item?.id).filter(Boolean);
      if (invIds.length > 0) {
        await syncInvoiceBalances(invIds).catch(e => console.error("Error in syncInvoiceBalances:", e.message));
      }
    }

    const createdCustId = extractCustomerId(createdResult?.customerName || customerName);
    const creditMap = {};
    if (createdCustId) {
      const syncRes = await recalculateAndSyncCustomerCredit(createdCustId);
      if (syncRes) creditMap[createdCustId] = syncRes.credit;
    }
    await logPaymentAuditSnapshot({ action: 'Created', req, after: createdResult, creditMap });

    if (createdResult && createdResult._id) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      dispatchErpWebhook('payment.received', {
        id: String(createdResult._id),
        paymentNumber: createdResult.paymentNumber,
        modes: createdResult.modes,
        transactionType: createdResult.transactionType || 'Payment',
        amount: Number(createdResult.amount || 0),
        PaymentReceivedUSD: Number(createdResult.PaymentReceivedUSD || 0),
        PaymentReceivedFC: Number(createdResult.PaymentReceivedFC || 0),
        bankAccountName: createdResult.bankAccountName || '',
        customerName: typeof createdResult.customerName === 'string'
          ? createdResult.customerName
          : (createdResult.customerName?.Customer || createdResult.customerName?.customerName || ''),
        paymentDate: createdResult.paymentDate,
        branchId: createdResult.branchId || branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: createdResult.branchId || branchId || 'HQ' });
    }

    return res.json({
      data: createdResult,
      message: "Data successfully added.",
      status: 200,
    });
   } catch (error) {
    next(error);
   }
});


// Get single payment

Route.route("/get-payment/:id").get(async (req, res, next) => {
  await paymentSchema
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

// Update single payment

function collectPaymentInvoiceIds(paymentDoc) {
  if (!paymentDoc) return [];
  const ids = [];
  for (const item of (paymentDoc.TotalAmount || [])) {
    const id = item?.id || item?._id || item?.invoiceId;
    if (id) ids.push(String(id));
  }
  for (const ref of (paymentDoc.referenceNumber || [])) {
    const id = typeof ref === 'object' ? (ref?.id || ref?._id || ref?.invoiceId) : ref;
    if (id && String(id).length === 24) ids.push(String(id));
  }
  return Array.from(new Set(ids));
}

Route.route("/update-payment/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ msg: "Invalid payment ID" });
    const paymentBefore = await paymentSchema.findById(safeId);
    const updateBody = { ...req.body };
    delete updateBody._id;
    delete updateBody.__v;
    delete updateBody.Create;
    delete updateBody.branchId;
    let result = await paymentSchema.findByIdAndUpdate(safeId, {
      $set: updateBody,
    }, { new: true });

    if (result) {
      const isVoidedNow = String(result.status || '').toLowerCase() === 'voided';
      let effectiveRate = Number(req.body.rate || 0);
      if (!(effectiveRate > 100)) {
        try {
          const latestRate = await rateSchema.findOne({}).sort({ _id: -1 }).lean();
          effectiveRate = Number(latestRate?.rate || 0) > 100 ? Number(latestRate.rate) : 2800;
        } catch (_) {
          effectiveRate = 2800;
        }
      }
      const feeDirection = String(result.transactionType || '').trim().toLowerCase() === 'refund' ? 'withdrawal' : 'deposit';
      const feeExpId = await syncLinkedBankFeeExpense({
        sourceType: 'payment',
        sourceId: result._id,
        sourceNumber: `PAY-${String(result.paymentNumber || '').padStart(6, '0')}`,
        date: result.paymentDate,
        branchId: result.branchId || 'HQ',
        accountId: result.bankAccountId || '',
        accountName: result.bankAccountName || '',
        feeUSD: isVoidedNow ? 0 : (result.bankFeeUSD || 0),
        feeFC: isVoidedNow ? 0 : (result.bankFeeFC || 0),
        rate: effectiveRate,
        direction: feeDirection,
        actorName: req.user?.employeeName || 'Admin',
        existingExpenseId: paymentBefore?.linkedFeeExpenseId || result.linkedFeeExpenseId || null,
      }).catch((e) => { console.error('[bankFee] update-payment sync error:', e.message); return result.linkedFeeExpenseId || null; });
      if ((feeExpId || '') !== (result.linkedFeeExpenseId || '')) {
        result = await paymentSchema.findByIdAndUpdate(safeId, { $set: { linkedFeeExpenseId: feeExpId || '' } }, { new: true });
      }
    }

    const allIds = Array.from(new Set([
      ...collectPaymentInvoiceIds(paymentBefore),
      ...collectPaymentInvoiceIds(req.body)
    ]));
    if (allIds.length > 0) {
      await syncInvoiceBalances(allIds).catch(e => console.error("Error in syncInvoiceBalances:", e.message));
    }

    const affectedCustIds = Array.from(new Set([
      extractCustomerId(paymentBefore?.customerName),
      extractCustomerId(result?.customerName || req.body?.customerName)
    ].filter(Boolean)));
    const creditMap = {};
    for (const cid of affectedCustIds) {
      const syncRes = await recalculateAndSyncCustomerCredit(cid);
      if (syncRes) creditMap[cid] = syncRes.credit;
    }
    await logPaymentAuditSnapshot({ action: 'Modified', req, before: paymentBefore, after: result, creditMap });

    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

// Delete single payment

Route.route("/delete-payment/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ msg: "Invalid payment ID" });
    const paymentBefore = await paymentSchema.findById(safeId);
    if (paymentBefore?.linkedFeeExpenseId) {
      await deleteLinkedBankFeeExpense(paymentBefore.linkedFeeExpenseId);
    }
    await paymentSchema.findByIdAndRemove(safeId);

    const invIds = collectPaymentInvoiceIds(paymentBefore);
    if (invIds.length > 0) {
      await syncInvoiceBalances(invIds).catch(e => console.error("Error in syncInvoiceBalances:", e.message));
    }

    const deletedCustId = extractCustomerId(paymentBefore?.customerName);
    const creditMap = {};
    if (deletedCustId) {
      const syncRes = await recalculateAndSyncCustomerCredit(deletedCustId);
      if (syncRes) creditMap[deletedCustId] = syncRes.credit;
    }
    await logPaymentAuditSnapshot({ action: 'Deleted', req, before: paymentBefore, creditMap });

    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});


// Delete all payment

Route.route("/remove-payment").delete(async (req, res, next) => {
  await paymentSchema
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


// get all purchase




// Get single purchase


// Update single purchase


// Delete single purchase



// Delete all purchase



// get all recurringinvoice



// Create recurringinvoice



// Get single recurringinvoice


// Update single recurringinvoice


// Delete single recurringinvoice



// Delete all recurringinvoice



// get all retainerinvoice



// Create retainerinvoice



// Get single retainerinvoice


// Update single retainerinvoice


// Delete single retainerinvoice



// Delete all retainerinvoice



// get all companyProfile


Route.route("/companyProfile", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await companyProfileSchema
      .find()
      .then((result) => {
        const sanitized = (result || []).map((doc) => sanitizeCompanyProfileDoc(doc));
        res.json({
          data: sanitized,
          message: "Data successfully fetched!",
          status: 200,
        });
      })
      .catch((err) => {
        return next(err);
      });
  }
);

// Create companyProfile

Route.route("/create-companyProfile").post(requireCEOOrAdmin, async (req, res, next) => {
  const safePayload = sanitizeCompanyProfilePayload(req.body);
  await companyProfileSchema
    .create(safePayload)
    .then((result) => {
      res.json({
        data: sanitizeCompanyProfileDoc(result),
        message: "Data successfully added.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});


// Get single companyProfile

Route.route("/get-companyProfile/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid companyProfile ID", status: 400 });
  await companyProfileSchema
    .findById(safeId)
    .then((result) => {
      res.json({
        data: sanitizeCompanyProfileDoc(result),
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

// Update Layout & Print settings (persisted per-company in MongoDB for SaaS multi-tenancy)

Route.route("/companyProfile/layout-config").put(async (req, res, next) => {
  try {
    const authUser = req.user || {};
    const authRole = String(authUser.role || '').trim().toUpperCase();
    const authName = String(authUser.employeeName || authUser.userName || '').trim().toUpperCase();
    let allowed =
      isAdminOrCEO(authUser) ||
      authName === 'GG' ||
      authRole === 'CEO' ||
      authRole === 'ADMIN' ||
      authRole === 'SUPERADMIN';

    if (!allowed && req.user) {
      const userId = String(authUser._id || authUser.id || '');
      const userNameLower = authName.toLowerCase();
      const accessDocs = await grantAccessSchema.find({
        $or: [
          ...(userId ? [{ userID: userId }] : []),
          ...(userNameLower ? [{ employeeName: { $regex: new RegExp(`^${userNameLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }] : []),
        ],
      }).lean();
      allowed = (accessDocs || []).some((doc) =>
        Array.isArray(doc.modules) &&
        doc.modules.some((m) => {
          const name = typeof m === 'string' ? m : (m?.moduleName || m?.name || m?.module || '');
          return name === 'Layout-Print' && (m?.access?.editM || m?.access?.viewM);
        })
      );
    }

    if (!allowed) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions to update Layout & Print settings", status: 403 });
    }

    const incoming = req.body && typeof req.body.layoutConfig === 'object' ? req.body.layoutConfig : req.body;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return res.status(400).json({ message: "Invalid layoutConfig payload", status: 400 });
    }

    const existing = await companyProfileSchema.findOne({});
    if (!existing) {
      const created = await companyProfileSchema.create({
        companyName: req.tenant?.companyName || 'Company Profile',
        layoutConfig: incoming,
        branchId: 'HQ',
      });
      return res.json({
        data: sanitizeCompanyProfileDoc(created),
        layoutConfig: created.layoutConfig || {},
        msg: "Layout & Print settings saved.",
        status: 200,
      });
    }

    const updated = await companyProfileSchema.findByIdAndUpdate(
      existing._id,
      { $set: { layoutConfig: incoming } },
      { new: true }
    );
    return res.json({
      data: sanitizeCompanyProfileDoc(updated),
      layoutConfig: updated?.layoutConfig || {},
      msg: "Layout & Print settings saved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// Update Localization, Legal Registration Fields, Tax & Payout Channels (Rule 224 / SaaS Phase 1B)
Route.route("/companyProfile/localization-tax").put(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const safePayload = sanitizeCompanyProfilePayload(req.body || {});
    const allowedFields = [
      'registrationFields',
      'taxConfig',
      'mobileMoneyDetails',
      'phones',
      'rccm',
      'natId',
      'bankName',
      'entitled',
      'bankAccount',
      'codeSwift',
      'termsCondition',
    ];
    const updates = {};
    for (const k of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(safePayload, k)) {
        updates[k] = safePayload[k];
      }
    }

    const existing = await companyProfileSchema.findOne({});
    if (!existing) {
      const created = await companyProfileSchema.create({
        companyName: req.tenant?.companyName || 'Company Profile',
        branchId: 'HQ',
        ...updates,
      });
      return res.json({
        data: sanitizeCompanyProfileDoc(created),
        msg: "Localization & Tax settings saved.",
        status: 200,
      });
    }

    const updated = await companyProfileSchema.findByIdAndUpdate(
      existing._id,
      { $set: updates },
      { new: true }
    );
    return res.json({
      data: sanitizeCompanyProfileDoc(updated),
      msg: "Localization & Tax settings saved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// Update Per-Tenant Dynamic Dual Currency Configuration (Rule 225 / SaaS Phase 1C)
Route.route("/companyProfile/currency-config").put(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const rawConfig = req.body?.currencyConfig || req.body || {};
    const safePayload = sanitizeCompanyProfilePayload({ currencyConfig: rawConfig });
    const currencyConfig = safePayload.currencyConfig;
    if (!currencyConfig) {
      return res.status(400).json({ message: "Valid currencyConfig is required", status: 400 });
    }

    const existing = await companyProfileSchema.findOne({});
    if (!existing) {
      const created = await companyProfileSchema.create({
        companyName: req.tenant?.companyName || 'Company Profile',
        branchId: 'HQ',
        currencyConfig,
      });
      return res.json({
        data: sanitizeCompanyProfileDoc(created),
        currencyConfig: created.currencyConfig,
        msg: "Currency configuration saved.",
        status: 200,
      });
    }

    const updated = await companyProfileSchema.findByIdAndUpdate(
      existing._id,
      { $set: { currencyConfig } },
      { new: true }
    );
    invalidateCurrencyConfigCache(req.tenantId);
    return res.json({
      data: sanitizeCompanyProfileDoc(updated),
      currencyConfig: updated?.currencyConfig || currencyConfig,
      msg: "Currency configuration saved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// Update single companyProfile

Route.route("/update-companyProfile/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: "Invalid companyProfile ID", status: 400 });
    const existing = await companyProfileSchema.findById(safeId).lean();
    const safePayload = sanitizeCompanyProfilePayload(req.body);
    delete safePayload._id;

    // Rule 211: Preserve existing qrSecret on root HQ and each branch so general edits never wipe QR keys
    if (existing) {
      if (!safePayload.qrSecret && existing.qrSecret) {
        safePayload.qrSecret = existing.qrSecret;
      }
      if (Array.isArray(safePayload.branches) && Array.isArray(existing.branches)) {
        const secretByBranchId = new Map(
          existing.branches.map((b) => [String(b?.branchId || '').trim().toUpperCase(), b?.qrSecret || ''])
        );
        safePayload.branches = safePayload.branches.map((b) => {
          if (!b || typeof b !== 'object') return b;
          const key = String(b.branchId || '').trim().toUpperCase();
          if (!b.qrSecret && secretByBranchId.get(key)) {
            return { ...b, qrSecret: secretByBranchId.get(key) };
          }
          return b;
        });
      }
    }

    const result = await companyProfileSchema.findByIdAndUpdate(
      safeId,
      { $set: safePayload },
      { new: true }
    );
    res.json({
      data: sanitizeCompanyProfileDoc(result),
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

// Delete single companyProfile

Route.route("/delete-companyProfile/:id").delete(requireCEO, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid companyProfile ID", status: 400 });
  await companyProfileSchema
    .findByIdAndRemove(safeId)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});


// Delete all companyProfile

Route.route("/remove-companyProfile").delete(async (req, res, next) => {
  await companyProfileSchema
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


// -------------get all estimation-------------------




// Get single estimation


// Update single estimation


// Delete single estimation



// Delete all estimation


// -------------get all pos-------------------


async function resolveUserPosTerminalScope(req) {
  if (!req.user || isMasterOrCEO(req.user)) {
    return { canViewAll: true, terminal: null };
  }
  if (req.user.isAgentServiceAccount && req.user.posViewAllTerminals === true) {
    return { canViewAll: true, terminal: null };
  }
  const uid = String(req.user._id || '');
  const uName = String(req.user.employeeName || '').trim();
  const gaOr = [];
  if (uid) gaOr.push({ userID: uid });
  if (uName) gaOr.push({ employeeName: new RegExp(`^${uName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
  const ga = gaOr.length > 0 ? await grantAccessSchema.findOne({ $or: gaOr }).lean() : null;
  if (ga && ga.posViewAllTerminals === true) {
    return { canViewAll: true, terminal: null };
  }
  const termOr = [];
  if (uid) termOr.push({ cashierId: uid });
  if (uName) termOr.push({ cashierName: new RegExp(`^${uName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
  const assigned = termOr.length > 0
    ? await posTerminalSchema.findOne({ isActive: true, $or: termOr }).lean()
    : null;
  return { canViewAll: false, terminal: assigned || null };
}

function buildTerminalMatchCondition(terminal) {
  if (!terminal) return { _id: { $in: [] } };
  const tId = String(terminal._id || '');
  const tName = String(terminal.name || '').trim().toUpperCase();
  const orList = [];
  if (tId) orList.push({ posTerminalId: tId });
  if (tName) orList.push({ posTerminalName: tName });
  if (terminal.isDefault || tName === 'POS ONE') {
    orList.push({ posTerminalName: '' }, { posTerminalName: null }, { posTerminalName: { $exists: false } });
  }
  return { $or: orList };
}

function appendAndCondition(filter, cond) {
  if (!cond || Object.keys(cond).length === 0) return filter;
  if (!filter.$and) filter.$and = [];
  filter.$and.push(cond);
  return filter;
}

function isTicketOwnedByScope(ticket, scope) {
  if (!scope || scope.canViewAll) return true;
  if (!scope.terminal || !ticket) return false;
  const tId = String(scope.terminal._id || '');
  const tName = String(scope.terminal.name || '').trim().toUpperCase();
  const docTId = String(ticket.posTerminalId || '').trim();
  const docTName = String(ticket.posTerminalName || '').trim().toUpperCase();
  if (tId && docTId && docTId === tId) return true;
  if (tName && docTName && docTName === tName) return true;
  if (!docTName && (scope.terminal.isDefault || tName === 'POS ONE')) return true;
  return false;
}

Route.route("/pos", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const isSummary = req.query.summary === 'true';
      const projection = isSummary
        ? {
            factureNumber: 1, invoiceDate: 1, time: 1, customerName: 1, status: 1,
            subTotal: 1, totalFC: 1, totalUSD: 1, tax: 1, rate: 1, totalInvoice: 1,
            balanceDue: 1, CheckTvA: 1, TotalAmountPaid: 1, remaining: 1,
            credit: 1, creditUsd: 1, creditFC: 1, note: 1, Create: 1,
            refundedAmountFC: 1, refundedAmountUSD: 1, refundedCashFC: 1, refundedCashUSD: 1,
            refunds: 1, posTerminalId: 1, posTerminalName: 1, cashierName: 1, branchId: 1,
            // Rule 182: Preserve full line-item fields (itemName, itemDescription, newDescription, itemRate, itemQty, itemCost, itemAmount, idRow, refundedQty)
            items: 1
          }
        : {};
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? buildHqAwareBranchScope(req.query.branchId) : {};
      if (req.query.customerId) {
        const custFilter = await buildCustomerFilter(req.query.customerId);
        applyCustomerFilter(filter, custFilter);
      }

      const posScope = await resolveUserPosTerminalScope(req);
      if (!posScope.canViewAll) {
        appendAndCondition(filter, buildTerminalMatchCondition(posScope.terminal));
      } else if (req.query.posTerminalName && req.query.posTerminalName !== 'ALL') {
        const reqTerm = String(req.query.posTerminalName).trim().toUpperCase();
        if (reqTerm === 'POS ONE') {
          appendAndCondition(filter, { $or: [{ posTerminalName: 'POS ONE' }, { posTerminalName: '' }, { posTerminalName: null }, { posTerminalName: { $exists: false } }] });
        } else {
          appendAndCondition(filter, { posTerminalName: reqTerm });
        }
      }


      if (req.query.itemId) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.itemId); } catch (e) {}
        
        if (objectId) {
          filter['items'] = { $elemMatch: { 'itemName._id': { $in: [req.query.itemId, objectId] } } };
        } else {
          filter['items'] = { $elemMatch: { 'itemName._id': req.query.itemId } };
        }
      }

      const result = await posSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);
Route.route("/get-last-saved-pos").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await posSchema.findOne(query).sort({
    factureNumber: -1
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

// Create pos
Route.route("/create-pos").post(async (req, res, next) => {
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

 // await posSchema
 const{
  customerName,
  factureNumber,
  invoiceDate,
  time,TotalAmountPaid,remaining,credit,creditUsd,creditFC,
  status,
  items:itemFilter,
  subTotal,
  totalFC,
  totalUSD,tax,
  rate,
  Create
  ,balanceDue,
  note,
  totalInvoice,
  CheckTvA,
  posTerminalId,
  posTerminalName,
  cashierName
} = req.body
 try {
  const posNorm = normalizePosBalances({ totalInvoice, TotalAmountPaid, status });
  if (!isInactivePosStatus(posNorm.status)) {
    const stockCheck = await validateGoodsStockAvailability({
      items: itemFilter,
      qtyField: 'itemQty',
      subtractRefunded: true
    });
    if (!stockCheck.ok) {
      return res.status(400).json({
        code: 'INSUFFICIENT_STOCK',
        message: stockCheck.message,
        violations: stockCheck.violations
      });
    }
  }
  const branchId = req.body.branchId || req.query.branchId || 'HQ';
  const posScope = await resolveUserPosTerminalScope(req);
  let resolvedTerminalId = String(posTerminalId || '').trim();
  let resolvedTerminalName = String(posTerminalName || 'POS ONE').trim().toUpperCase();
  let resolvedCashierName = String(cashierName || '').trim().toUpperCase();
  if (!posScope.canViewAll) {
    if (!posScope.terminal) {
      return res.status(403).json({
        status: 403,
        message: "No POS Terminal is assigned to your account. Ask Admin to assign you a POS Terminal in Finance -> POS Terminals."
      });
    }
    resolvedTerminalId = String(posScope.terminal._id);
    resolvedTerminalName = String(posScope.terminal.name || 'POS ONE').trim().toUpperCase();
    resolvedCashierName = String(posScope.terminal.cashierName || req.user?.employeeName || '').trim().toUpperCase();
  }
  const posMatchStage = branchId === 'HQ'
    ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
    : { branchId };
  const reqFactNum = Number(factureNumber) || 0;

  // Rule 160: HQ-safe $max + 3-attempt E11000 retry loop for POS factureNumber
  let createdPos = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const aggPos = await posSchema.aggregate([
      { $match: posMatchStage },
      { $group: { _id: null, maxNum: { $max: '$factureNumber' } } }
    ]);
    const maxPosNum = aggPos.length > 0 ? (Number(aggPos[0].maxNum) || 0) : 0;
    const finalFactNum = (attempt === 0 && reqFactNum > maxPosNum) ? reqFactNum : maxPosNum + 1 + attempt;
    try {
      createdPos = await posSchema.create({
        customerName,
        factureNumber: finalFactNum,
        invoiceDate,
        time, TotalAmountPaid, remaining, credit, creditUsd, creditFC,
        status: posNorm.status,
        items: itemFilter,
        subTotal,
        totalFC,
        totalUSD, tax,
        rate,
        Create,
        balanceDue: posNorm.balanceDue,
        note,
        totalInvoice,
        CheckTvA: Boolean(CheckTvA || Number(tax || 0) > 0),
        posTerminalId: resolvedTerminalId,
        posTerminalName: resolvedTerminalName,
        cashierName: resolvedCashierName,
        branchId
      });
      break;
    } catch (createErr) {
      if (createErr && createErr.code === 11000 && attempt < 2) continue;
      throw createErr;
    }
  }
  res.json({
    data: createdPos,
    message: "Data successfully added.",
    status: 200,
  });
 } catch (error) {
  next(error);
 }
});



  // Refund POS
  Route.route("/refund-pos/:id").post(async (req, res, next) => {
    try {
      const posId = req.params.id;
      const { items, TotalAmountPaid, remaining, status, subTotal, totalFC, totalUSD, tax, balanceDue } = req.body;
      
      const posSchema = require('../model/posSchema');
      const posDoc = await posSchema.findById(posId);
      
      if (!posDoc) {
        return res.status(404).json({ message: "POS Invoice not found" });
      }

      posDoc.items = items;
      posDoc.TotalAmountPaid = TotalAmountPaid;
      posDoc.remaining = remaining;
      posDoc.subTotal = subTotal;
      posDoc.totalFC = totalFC;
      posDoc.totalUSD = totalUSD;
      posDoc.tax = tax;
      if (req.body.totalInvoice !== undefined) posDoc.totalInvoice = req.body.totalInvoice;
      if (req.body.refundedAmountFC !== undefined) posDoc.refundedAmountFC = req.body.refundedAmountFC;
      if (req.body.refundedAmountUSD !== undefined) posDoc.refundedAmountUSD = req.body.refundedAmountUSD;
      if (req.body.refundedCashFC !== undefined) posDoc.refundedCashFC = req.body.refundedCashFC;
      if (req.body.refundedCashUSD !== undefined) posDoc.refundedCashUSD = req.body.refundedCashUSD;
      // Rule 161: Append dated refund entry so Day-3 refunds post cash outflow on Day 3
      const deltaCashFC = Math.max(0, Number(req.body.deltaCashFC ?? req.body.refundEntry?.cashFC ?? 0) || 0);
      const deltaCashUSD = Math.max(0, Number(req.body.deltaCashUSD ?? req.body.refundEntry?.cashUSD ?? 0) || 0);
      const deltaAmountFC = Math.max(0, Number(req.body.deltaAmountFC ?? req.body.refundEntry?.amountFC ?? 0) || 0);
      const deltaAmountUSD = Math.max(0, Number(req.body.deltaAmountUSD ?? req.body.refundEntry?.amountUSD ?? 0) || 0);
      if (deltaCashFC > 0 || deltaCashUSD > 0 || deltaAmountFC > 0 || deltaAmountUSD > 0) {
        if (!Array.isArray(posDoc.refunds)) posDoc.refunds = [];
        posDoc.refunds.push({
          date: req.body.refundEntry?.date ? new Date(req.body.refundEntry.date) : new Date(),
          cashFC: deltaCashFC,
          cashUSD: deltaCashUSD,
          amountFC: deltaAmountFC,
          amountUSD: deltaAmountUSD,
          items: Array.isArray(req.body.refundEntry?.items) ? req.body.refundEntry.items : [],
          processedBy: req.user?.employeeName || req.body.refundEntry?.processedBy || 'Admin'
        });
      }
      const refundNorm = normalizePosBalances({
        totalInvoice: posDoc.totalInvoice,
        TotalAmountPaid: posDoc.TotalAmountPaid,
        status
      });
      posDoc.status = refundNorm.status;
      posDoc.balanceDue = refundNorm.balanceDue;
      
      await posDoc.save(); // Triggers the stock hook

      res.status(200).json({
        data: posDoc,
        message: "Refund processed successfully.",
        status: 200
      });
    } catch (error) {
      next(error);
    }
  });

  // Get single pos

Route.route("/get-pos/:id").get(async (req, res, next) => {
  try {
    const result = await posSchema.findById(req.params.id);
    if (!result) return res.status(404).json({ status: 404, message: "POS ticket not found." });
    const posScope = await resolveUserPosTerminalScope(req);
    if (!isTicketOwnedByScope(result, posScope)) {
      return res.status(403).json({ status: 403, message: "Access denied: this POS ticket belongs to another terminal." });
    }
    res.json({
      data: result,
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// Update single pos

Route.route("/update-pos/:id").put(async (req, res, next) => {
  try {
    if (req.body.customerName !== undefined && !isValidCustomer(req.body.customerName)) {
      return res.status(400).json({ message: "Customer Name is required." });
    }
    const existingPos = await posSchema.findById(req.params.id).lean();
    if (!existingPos) return res.status(404).json({ status: 404, message: "POS ticket not found." });
    const posScope = await resolveUserPosTerminalScope(req);
    if (!isTicketOwnedByScope(existingPos, posScope)) {
      return res.status(403).json({ status: 403, message: "Access denied: cannot modify another terminal's POS ticket." });
    }
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.__v;
    if (!posScope.canViewAll && posScope.terminal) {
      updatePayload.posTerminalId = String(posScope.terminal._id);
      updatePayload.posTerminalName = String(posScope.terminal.name || 'POS ONE').trim().toUpperCase();
    }
    if (existingPos) {
      const merged = { ...existingPos, ...updatePayload };
      const posNorm = normalizePosBalances(merged);
      updatePayload.balanceDue = posNorm.balanceDue;
      updatePayload.status = posNorm.status;
    }
    if (updatePayload.items !== undefined && !isInactivePosStatus(updatePayload.status || existingPos?.status)) {
      const stockCheck = await validateGoodsStockAvailability({
        items: updatePayload.items,
        qtyField: 'itemQty',
        existingItems: isInactivePosStatus(existingPos?.status) ? [] : (existingPos?.items || []),
        subtractRefunded: true
      });
      if (!stockCheck.ok) {
        return res.status(400).json({
          code: 'INSUFFICIENT_STOCK',
          message: stockCheck.message,
          violations: stockCheck.violations
        });
      }
    }
    const result = await posSchema.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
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

// Delete single pos

Route.route("/delete-pos/:id").delete(async (req, res, next) => {
  try {
    const existingPos = await posSchema.findById(req.params.id).lean();
    if (existingPos) {
      const posScope = await resolveUserPosTerminalScope(req);
      if (!isTicketOwnedByScope(existingPos, posScope)) {
        return res.status(403).json({ status: 403, message: "Access denied: cannot delete another terminal's POS ticket." });
      }
    }
    await posSchema.findByIdAndRemove(req.params.id);
    res.json({
      msg: "Data successfully delete.",
    });
  } catch (err) {
    return next(err);
  }
});


// Delete all pos

Route.route("/remove-pos").delete(async (req, res, next) => {
  await posSchema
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

// -------------get all expensesMonthlyTotal-------------------



// Create expensesMonthlyTotal



// Get single expensesMonthlyTotal


// Update single expensesMonthlyTotal


// Delete single expensesMonthlyTotal



// Delete all expensesMonthlyTotal




// -------------get all projects-------------------



// Update single projects


// Delete single projects



// Delete all projects


// -------------get all expense-------------------




// Get single expense


// Update single expense


// Delete single expense



// Delete all expense


// -------------get all maintenance-------------------



// Get single maintenance


// Update single maintenance


// Delete single maintenance



// Delete all maintenance


// -------------get all itemUnit-------------------


// Create itemUnit



// -------------get all expensesCategory-------------------


// Create expensesCategory



// Get single expensesCategory


// Update single expensesCategory


// Delete single expensesCategory



// Delete all expensesCategory


// -------------get all department-------------------


// Create department



// Get single department


// Update single department


// Delete single department



// Delete all department


// -------------get all rate-------------------

Route.route("/rate", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const result = await rateSchema.find(branchFilter(req)).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) { next(err); }
  }
);

// Create rate

Route.route("/create-rate").post(requireCEOOrAdmin, async (req, res, next) => {
  const val = Number(req.body.rate);
  if (!Number.isFinite(val) || val <= 0) {
    return res.status(400).json({ status: 400, message: "Exchange rate must be a positive number (> 0)." });
  }
  const branchId = req.body.branchId && req.body.branchId !== 'ALL' ? req.body.branchId : 'HQ';
  await rateSchema.create({ ...req.body, rate: val, branchId })
    .then((result) => { res.json({ data: result, message: "Data successfully added.", status: 200 }); })
    .catch((err) => { return next(err); });
});

// Get single rate

Route.route("/get-rate/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rate ID", status: 400 });
  await rateSchema.findById(safeId)
    .then((result) => { res.json({ data: result, message: "Data successfully retrieved.", status: 200 }); })
    .catch((err) => { return next(err); });
});

// Update single rate

Route.route("/update-rate/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rate ID", status: 400 });
  if (req.body.rate !== undefined) {
    const val = Number(req.body.rate);
    if (!Number.isFinite(val) || val <= 0) {
      return res.status(400).json({ status: 400, message: "Exchange rate must be a positive number (> 0)." });
    }
    req.body.rate = val;
  }
  await rateSchema.findByIdAndUpdate(safeId, { $set: req.body }, { new: true })
    .then((result) => { res.json({ data: result, msg: "Data successfully updated." }); })
    .catch((err) => { return next(err); });
});

// Delete single rate

Route.route("/delete-rate/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rate ID", status: 400 });
  await rateSchema.findByIdAndRemove(safeId)
    .then(() => { res.json({ msg: "Data successfully updated." }); })
    .catch((err) => { return next(err); });
});

// Delete all rate

Route.route("/remove-rate").delete(requireCEO, async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-rate is disabled for data safety." });
});


// -------------get all rateReturn-------------------

Route.route("/rateReturn", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const result = await RateReturnSchema.find(branchFilter(req)).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) { next(err); }
  }
);

// Create rateReturn

Route.route("/create-rateReturn").post(requireCEOOrAdmin, async (req, res, next) => {
  const val = Number(req.body.rateR);
  if (!Number.isFinite(val) || val <= 0) {
    return res.status(400).json({ status: 400, message: "Return rate must be a positive number (> 0)." });
  }
  const branchId = req.body.branchId && req.body.branchId !== 'ALL' ? req.body.branchId : 'HQ';
  await RateReturnSchema.create({ ...req.body, rateR: val, branchId })
    .then((result) => { res.json({ data: result, message: "Data successfully added.", status: 200 }); })
    .catch((err) => { return next(err); });
});

// Get single rateReturn

Route.route("/get-rateReturn/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rateReturn ID", status: 400 });
  await RateReturnSchema.findById(safeId)
    .then((result) => { res.json({ data: result, message: "Data successfully retrieved.", status: 200 }); })
    .catch((err) => { return next(err); });
});

// Update single rateReturn

Route.route("/update-rateReturn/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rateReturn ID", status: 400 });
  if (req.body.rateR !== undefined) {
    const val = Number(req.body.rateR);
    if (!Number.isFinite(val) || val <= 0) {
      return res.status(400).json({ status: 400, message: "Return rate must be a positive number (> 0)." });
    }
    req.body.rateR = val;
  }
  await RateReturnSchema.findByIdAndUpdate(safeId, { $set: req.body }, { new: true })
    .then((result) => { res.json({ data: result, msg: "Data successfully updated." }); })
    .catch((err) => { return next(err); });
});

// Delete single rateReturn

Route.route("/delete-rateReturn/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid rateReturn ID", status: 400 });
  await RateReturnSchema.findByIdAndRemove(safeId)
    .then(() => { res.json({ msg: "Data successfully updated." }); })
    .catch((err) => { return next(err); });
});

// Delete all rateReturn

Route.route("/remove-rateReturn").delete(requireCEO, async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-rateReturn is disabled for data safety." });
});


// -------------get all paymentRate-------------------

Route.route("/paymentRate", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const result = await paymentRateSchema.find(branchFilter(req)).lean();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) { next(err); }
  }
);

// Create paymentRate

Route.route("/create-paymentRate").post(requireCEOOrAdmin, async (req, res, next) => {
  const val = Number(req.body.paymentRate);
  if (!Number.isFinite(val) || val <= 0) {
    return res.status(400).json({ status: 400, message: "Payment rate must be a positive number (> 0)." });
  }
  const branchId = req.body.branchId && req.body.branchId !== 'ALL' ? req.body.branchId : 'HQ';
  await paymentRateSchema.create({ ...req.body, paymentRate: val, branchId })
    .then((result) => { res.json({ data: result, message: "Data successfully added.", status: 200 }); })
    .catch((err) => { return next(err); });
});

// Get single paymentRate

Route.route("/get-paymentRate/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid paymentRate ID", status: 400 });
  await paymentRateSchema.findById(safeId)
    .then((result) => { res.json({ data: result, message: "Data successfully retrieved.", status: 200 }); })
    .catch((err) => { return next(err); });
});


// Update single paymentRate

Route.route("/update-paymentRate/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid paymentRate ID", status: 400 });
  if (req.body.paymentRate !== undefined) {
    const val = Number(req.body.paymentRate);
    if (!Number.isFinite(val) || val <= 0) {
      return res.status(400).json({ status: 400, message: "Payment rate must be a positive number (> 0)." });
    }
    req.body.paymentRate = val;
  }
  await paymentRateSchema
    .findByIdAndUpdate(safeId, {
      $set: req.body,
    }, { new: true })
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

// Delete single paymentRate

Route.route("/delete-paymentRate/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid paymentRate ID", status: 400 });
  await paymentRateSchema
    .findByIdAndRemove(safeId)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});


// Delete all paymentRate

Route.route("/remove-paymentRate").delete(async (req, res, next) => {
  await paymentRateSchema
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

// -------------get all itemCode-------------------


// Create itemCode



// Get single itemCode


// Update single itemCode


// Delete single itemCode



// Delete all itemCode


// -------------get all itemOut-------------------



// Get single itemOut


// Update single itemOut


// Delete single itemOut



// Delete all itemOut


// -------------get all purchaseOrder-------------------



// Get single purchaseOrder


// Update single purchaseOrder


// Delete single purchaseOrder



// Delete all purchaseOrder


// -------------get all grantAccess-------------------

Route.route("/grantAccess", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const query = isAdminOrCEO(req.user)
        ? {}
        : { $or: [{ userID: String(req.user?._id || '') }, { employeeName: req.user?.employeeName }] };
      const result = await grantAccessSchema.find(query);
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
Route.route("/get-last-saved-grantAccess").get(requireCEOOrAdmin, async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await grantAccessSchema.findOne(query).sort({ _id: -1 }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Live tenant licensing & subscription status for authenticated client hydration (Rule 226 / SaaS Phase 1D)
Route.route("/tenant/me").get(async (req, res) => {
  const tenant = req.tenant || null;
  const state = resolveEffectiveTenantState(tenant, new Date());
  return res.json({
    data: {
      tenantId: req.tenantId || tenant?.tenantId || 'global-gate-sarl',
      companyName: tenant?.companyName || '',
      planName: tenant?.planName || 'Enterprise',
      status: tenant?.status || 'active',
      effectiveStatus: state.effectiveStatus,
      isTrial: Boolean(tenant?.isTrial),
      maxActiveUsers: tenant?.maxActiveUsers ?? 999,
      enabledModules: Array.isArray(tenant?.enabledModules) ? tenant.enabledModules : [],
      enabledSubModules: Array.isArray(tenant?.enabledSubModules) ? tenant.enabledSubModules : [],
      subscriptionExpiresAt: tenant?.subscriptionExpiresAt || null,
      gracePeriodDays: tenant?.gracePeriodDays ?? 7,
      graceEndsAt: state.graceEndsAt ? state.graceEndsAt.toISOString() : null,
      scheduledDeleteAt: tenant?.scheduledDeleteAt || null,
      readOnlyMessage: state.readOnlyMessage || null,
      isSuperAdmin: Boolean(req.user?.isSuperAdmin),
      superAdminRole: req.user?.superAdminRole || 'none',
      superAdminPermissions: req.user?.superAdminPermissions || {},
    },
    status: 200,
  });
});

// Create grantAccess
Route.route("/create-grantAccess").post(requireCEOOrAdmin, async (req, res, next) => {
  const { employeeName, userID, modules, branches, costVisibility, notificationVisibility, messageVisibility, backupVisibility, marketing, whatsappInvoice, invoiceSignStamp, inspectionReport, posViewAllTerminals, manageBankAccounts, searchByImage, viewAllTechReports, branchId } = req.body;
  const cleanBranches = Array.isArray(branches) ? branches.map((b) => String(b || '').trim()).filter(Boolean) : [];
  if (cleanBranches.length === 0) {
    return res.status(400).json({
      code: 'ASSIGNED_BRANCHES_REQUIRED',
      message: 'Please assign at least one branch before saving.',
    });
  }
  const irMod = Array.isArray(modules)
    ? modules.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport')
    : null;
  const resolvedInspectionFlag = irMod && irMod.access
    ? Boolean(irMod.access.readM || irMod.access.createM || irMod.access.viewM || irMod.access.editM || irMod.access.deleteM)
    : Boolean(inspectionReport);
  const licensedModules = req.user?.isSuperAdmin ? modules : filterModulesByTenantLicense(req.tenant, modules);
  await grantAccessSchema
    .create({ employeeName, userID, modules: licensedModules, branches: cleanBranches, costVisibility, notificationVisibility, messageVisibility, backupVisibility, marketing, whatsappInvoice, invoiceSignStamp: Boolean(invoiceSignStamp), inspectionReport: resolvedInspectionFlag, posViewAllTerminals: Boolean(posViewAllTerminals), manageBankAccounts: Boolean(manageBankAccounts), searchByImage: Boolean(searchByImage), viewAllTechReports: Boolean(viewAllTechReports), branchId })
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


// Get single grantAccess

Route.route("/get-grantAccess/:id").get(requireCEOOrAdmin, async (req, res, next) => {
  await grantAccessSchema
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

// Update single grantAccess

Route.route("/update-grantAccess/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  const { employeeName, userID, modules, branches, costVisibility, notificationVisibility, messageVisibility, backupVisibility, marketing, whatsappInvoice, invoiceSignStamp, inspectionReport, posViewAllTerminals, manageBankAccounts, searchByImage, viewAllTechReports, branchId } = req.body;
  if (branches !== undefined) {
    const cleanBranches = Array.isArray(branches) ? branches.map((b) => String(b || '').trim()).filter(Boolean) : [];
    if (cleanBranches.length === 0) {
      return res.status(400).json({
        code: 'ASSIGNED_BRANCHES_REQUIRED',
        message: 'Please assign at least one branch before saving.',
      });
    }
  }
  const cleanBranchesVal = branches !== undefined
    ? (Array.isArray(branches) ? branches.map((b) => String(b || '').trim()).filter(Boolean) : [])
    : undefined;
  const irMod = Array.isArray(modules)
    ? modules.find((m) => String(m?.moduleName || '').trim().toLowerCase().replace(/[\s_-]+/g, '') === 'inspectionreport')
    : null;
  const resolvedInspectionFlag = irMod && irMod.access
    ? Boolean(irMod.access.readM || irMod.access.createM || irMod.access.viewM || irMod.access.editM || irMod.access.deleteM)
    : (inspectionReport !== undefined ? Boolean(inspectionReport) : undefined);
  const licensedUpdateModules = modules !== undefined
    ? (req.user?.isSuperAdmin ? modules : filterModulesByTenantLicense(req.tenant, modules))
    : undefined;
  const setFields = {
    ...(employeeName !== undefined && { employeeName }),
    ...(userID !== undefined && { userID }),
    ...(licensedUpdateModules !== undefined && { modules: licensedUpdateModules }),
    ...(cleanBranchesVal !== undefined && { branches: cleanBranchesVal }),
    ...(costVisibility !== undefined && { costVisibility: Boolean(costVisibility) }),
    ...(notificationVisibility !== undefined && { notificationVisibility: Boolean(notificationVisibility) }),
    ...(messageVisibility !== undefined && { messageVisibility: Boolean(messageVisibility) }),
    ...(backupVisibility !== undefined && { backupVisibility: Boolean(backupVisibility) }),
    ...(marketing !== undefined && { marketing: Boolean(marketing) }),
    ...(whatsappInvoice !== undefined && { whatsappInvoice: Boolean(whatsappInvoice) }),
    ...(invoiceSignStamp !== undefined && { invoiceSignStamp: Boolean(invoiceSignStamp) }),
    ...(resolvedInspectionFlag !== undefined && { inspectionReport: resolvedInspectionFlag }),
    ...(posViewAllTerminals !== undefined && { posViewAllTerminals: Boolean(posViewAllTerminals) }),
    ...(manageBankAccounts !== undefined && { manageBankAccounts: Boolean(manageBankAccounts) }),
    ...(searchByImage !== undefined && { searchByImage: Boolean(searchByImage) }),
    ...(viewAllTechReports !== undefined && { viewAllTechReports: Boolean(viewAllTechReports) }),
    ...(branchId !== undefined && { branchId }),
  };
  await grantAccessSchema
    .findByIdAndUpdate(
      req.params.id,
      {
        $set: setFields,
      },
      { new: true }
    )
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

// Delete single grantAccess

Route.route("/delete-grantAccess/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  await grantAccessSchema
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


// Delete all grantAccess

Route.route("/remove-grantAccess").delete(requireCEOOrAdmin, async (req, res, next) => {
  await grantAccessSchema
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

// -------------get all itemReturn-------------------



// Get single itemReturn


// Update single itemReturn


// Delete single itemReturn



// Delete all itemReturn


// -------------get all comment-------------------

Route.route("/comment", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    const query = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
    if (req.query.idInfo) {
      query["CommentInfo.idInfo"] = req.query.idInfo;
    }
    await commentSchema
      .find(query)
      .lean()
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

// Create comment

Route.route("/create-comment").post(async (req, res, next) => {
  await commentSchema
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


// Get single comment

Route.route("/get-comment/:id").get(async (req, res, next) => {
  await commentSchema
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

// Update single comment

Route.route("/update-comment/:id").put(async (req, res, next) => {
  await commentSchema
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

// Delete single comment

Route.route("/delete-comment/:id").delete(async (req, res, next) => {
  await commentSchema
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


// Delete all comment

Route.route("/remove-comment").delete(async (req, res, next) => {
  await commentSchema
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

// -------------get all cash-------------------

Route.route("/cash", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    const filter = req.query.branchId && req.query.branchId !== 'ALL' ? buildHqAwareBranchScope(req.query.branchId) : {};
    await cashSchema
      .find(filter)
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
Route.route("/get-last-saved-cash").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? buildHqAwareBranchScope(branchId) : {};
    const last = await cashSchema.findOne(query).sort({ cashDate: -1 }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Helper: Detect forbidden manual Bank / Mobile Money rows in Today's Cash (Rule 169)
async function findForbiddenBankCashRows(rows, branchId) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const bankAccountModel = require("../model/bankAccountSchema");
  let registeredNames = new Set();
  try {
    const branchQ = branchId && branchId !== 'ALL' ? buildHqAwareBranchScope(branchId) : {};
    const accts = await bankAccountModel.find(branchQ).select('name').lean();
    registeredNames = new Set(accts.map((a) => String(a?.name || '').trim().toUpperCase()).filter(Boolean));
  } catch (_) {}
  const forbidden = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const noteUpper = String(row.note || '').trim().toUpperCase();
    const isBank =
      inferCashAccountType(row) === 'Bank / Mobile Money' ||
      Boolean(row.bankAccountId) ||
      (noteUpper && registeredNames.has(noteUpper));
    if (isBank) {
      forbidden.push(noteUpper || 'BANK / MOBILE MONEY');
    }
  }
  return forbidden;
}

// Create cash (with per-branch calendar-day duplicate guard, strict FC/USD normalization & Rule 169 Bank lock)
Route.route("/create-cash").post(async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || "HQ";
    const parsedDate = req.body.cashDate ? new Date(req.body.cashDate) : new Date();
    const safeDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const forbiddenBankRows = await findForbiddenBankCashRows(req.body.amount, branchId);
    if (forbiddenBankRows.length > 0) {
      return res.status(400).json({
        status: 400,
        code: 'BANK_ACCOUNT_AUTO_MANAGED',
        message: `Manual Bank / Mobile Money entries (${forbiddenBankRows.join(', ')}) are not allowed in Today's Cash. Manage opening balances in Finance -> Bank & Mobile Money Accounts Manager.`,
      });
    }

    const dayRange = getUtcDayRange(safeDate);
    if (dayRange) {
      const existing = await cashSchema
        .findOne({
          branchId,
          cashDate: { $gte: dayRange.start, $lt: dayRange.end },
        })
        .lean();
      if (existing) {
        return res.status(409).json({
          message: "Today's cash already exists for this date.",
          existingId: existing._id,
          existingCashNumber: existing.cashNumber,
          status: 409,
        });
      }
    }

    let targetNum = Number(req.body.cashNumber);
    if (!targetNum || isNaN(targetNum)) {
      const last = await cashSchema.findOne({ branchId }).sort({ cashNumber: -1 }).lean();
      targetNum = (Number(last?.cashNumber) || 0) + 1;
    }

    const normalizedAmount = normalizeCashAmountRows(req.body.amount, req.body.rate);
    const dual = computeCashDualTotals(normalizedAmount);

    const payload = {
      ...req.body,
      branchId,
      cashDate: safeDate,
      cashNumber: targetNum,
      amount: normalizedAmount,
      totalCashFC: dual.totalCashFC,
      totalCashUSD: dual.totalCashUSD,
      totalCash: dual.totalCashUSD,
    };
    delete payload._id;

    const result = await cashSchema.create(payload);
    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});


// Get single cash

Route.route("/get-cash/:id").get(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid cash ID", status: 400 });
    }
    const result = await cashSchema.findById(safeId);
    res.json({
      data: result,
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

// Update single cash

Route.route("/update-cash/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid cash ID", status: 400 });
    }
    const existingCash = await cashSchema.findById(safeId).lean();
    if (!existingCash) {
      return res.status(404).json({ message: "Cash record not found.", status: 404 });
    }
    if (existingCash.status === 'Close' && !isMasterOrCEO(req.user) && req.body?.status !== 'Open') {
      return res.status(409).json({
        status: 409,
        message: "This day's cash ledger is closed. Only CEO/Admin can modify or reopen it.",
      });
    }
    const updatePayload = { ...req.body };
    delete updatePayload._id;

    if (Array.isArray(updatePayload.amount)) {
      const forbiddenBankRows = await findForbiddenBankCashRows(
        updatePayload.amount,
        existingCash.branchId || req.body.branchId || "HQ"
      );
      if (forbiddenBankRows.length > 0) {
        return res.status(400).json({
          status: 400,
          code: 'BANK_ACCOUNT_AUTO_MANAGED',
          message: `Manual Bank / Mobile Money entries (${forbiddenBankRows.join(', ')}) are not allowed in Today's Cash. Manage opening balances in Finance -> Bank & Mobile Money Accounts Manager.`,
        });
      }
      const normalizedAmount = normalizeCashAmountRows(updatePayload.amount, updatePayload.rate);
      const dual = computeCashDualTotals(normalizedAmount);
      updatePayload.amount = normalizedAmount;
      updatePayload.totalCashFC = dual.totalCashFC;
      updatePayload.totalCashUSD = dual.totalCashUSD;
      updatePayload.totalCash = dual.totalCashUSD;
    }

    const result = await cashSchema.findByIdAndUpdate(
      safeId,
      { $set: updatePayload },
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

// Delete single cash

Route.route("/delete-cash/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid cash ID", status: 400 });
    }
    const existingCash = await cashSchema.findById(safeId).lean();
    if (existingCash?.status === 'Close' && !isMasterOrCEO(req.user)) {
      return res.status(409).json({
        status: 409,
        message: "Cannot delete a closed day's cash ledger.",
      });
    }
    await cashSchema.findByIdAndRemove(safeId);
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});


// Delete all cash (disabled for data safety)

Route.route("/remove-cash").delete(requireCEO, async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-cash is disabled for data safety." });
});

// -------------get all itemPurchase-------------------


// Get single itemPurchase


// Update single itemPurchase


// Delete single itemPurchase




// Delete all itemPurchase



// -------------get all hidden-------------------

Route.route("/hidden", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await hiddenSchema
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

// Create hidden

Route.route("/create-hidden").post(async (req, res, next) => {
  await hiddenSchema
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


// Delete single hidden

Route.route("/delete-hidden/:id").delete(async (req, res, next) => {
  await hiddenSchema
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


const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(String(file.mimetype || '').toLowerCase())) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported image format'));
  }
});

// Post Images

Route.route('/upload-image').post(upload.single('image'), async (req, res)=> {
  try {
    const newImage = await imageSchema.create({
      fileName: req.file.originalname,
      data: req.file.buffer,
      contentType: req.file.mimetype,
      employeeName: req.body.employeeName,
    })
    const imageUrl= `/image/${newImage._id}`;
    res.status(200).json({imageUrl}) 
  } catch (error) {
    res.status(500).send('error')
  }
});
Route.route("/image", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await imageSchema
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

//get Image 

Route.route("/get-image/:name").get(async (req, res, next) => {
 // await imageSchema
 try {
  const image = await imageSchema.findOne({employeeName: req.params.name});
  res.status(200).json({data:image })
 } catch (error) {
  next(error)
 }
});

// Delete single image

Route.route("/delete-image/:id").delete(async (req, res, next) => {
  await imageSchema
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


// =====================================================================
// FACTORY ROUTES (Legacy /block-* paths preserved 100% backward-compatible)
// =====================================================================
const BlockConfig = require("../model/blockConfigSchema");
const BlockProduction = require("../model/blockProductionSchema");
const BlockDamage = require("../model/blockDamageSchema");
const BlockSales = require("../model/blockSalesSchema");
const BlockMixer = require("../model/blockMixerSchema");

function buildHqAwareBranchScope(branchId) {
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

// Helper: build authorized branchId + optional date range filter
function branchFilter(req, includeDateRange = false) {
  const authScope = getAuthorizedBranchFilter(req, req.query.branchId);
  let filter = {};
  if (authScope && authScope.branchId) {
    filter = buildHqAwareBranchScope(authScope.branchId);
  } else if (authScope && Object.keys(authScope).length > 0) {
    filter = { ...authScope };
  }
  if (includeDateRange) {
    const { fromDate, toDate } = req.query;
    if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = String(fromDate).slice(0, 10);
      if (toDate) filter.date.$lte = String(toDate).slice(0, 10);
    }
  }
  return filter;
}

function resolveFactoryWriteBranchId(req) {
  const raw = req.body?.branchId || req.query?.branchId;
  if (raw && raw !== 'ALL') return String(raw).trim();
  const userBranch = req.user?.branchId;
  if (userBranch && userBranch !== 'ALL') return String(userBranch).trim();
  return 'HQ';
}

function stripUnsafeFactoryUpdate(body) {
  const clean = { ...(body || {}) };
  delete clean._id;
  delete clean.id;
  delete clean.branchId;
  return clean;
}

async function computeAvailableFactoryStock(branchId, blockType, excludeSaleId = null) {
  const scope = buildHqAwareBranchScope(branchId);
  const [prods, dmgs, sales] = await Promise.all([
    BlockProduction.find({ ...scope, blockType }).select('totalBlocks').lean(),
    BlockDamage.find({ ...scope, blockType }).select('damagedBlocks').lean(),
    BlockSales.find({ ...scope, blockType }).select('_id quantity quantitySold').lean(),
  ]);
  const produced = prods.reduce((s, p) => s + (Number(p.totalBlocks) || 0), 0);
  const damaged = dmgs.reduce((s, d) => s + (Number(d.damagedBlocks) || 0), 0);
  const sold = sales
    .filter((x) => !excludeSaleId || String(x._id) !== String(excludeSaleId))
    .reduce((s, x) => s + (Number(x.quantitySold ?? x.quantity) || 0), 0);
  return { produced, damaged, sold, available: produced - damaged - sold };
}

// ---------- block-config ----------

Route.route("/block-config").get(async (req, res, next) => {
  try {
    const filter = branchFilter(req);
    const data = await BlockConfig.find(filter).sort({ lastUpdated: -1 }).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/block-config2").get(async (req, res, next) => {
  try {
    const filter = branchFilter(req);
    const data = await BlockConfig.find(filter).sort({ lastUpdated: -1 }).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/upsert-block-config").post(async (req, res, next) => {
  try {
    const targetBranch = resolveFactoryWriteBranchId(req);
    const blockType = req.body.blockType || 'GLOBAL';
    const payload = stripUnsafeFactoryUpdate(req.body);
    const filter = { blockType, branchId: targetBranch };
    const doc = await BlockConfig.findOneAndUpdate(
      filter,
      { $set: { ...payload, blockType, branchId: targetBranch, lastUpdated: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});

// Alias: frontend calls create-block-config to save pricing config
Route.route("/create-block-config").post(async (req, res, next) => {
  try {
    const targetBranch = resolveFactoryWriteBranchId(req);
    const blockType = req.body.blockType || 'GLOBAL';
    const payload = stripUnsafeFactoryUpdate(req.body);
    const filter = { blockType, branchId: targetBranch };
    const doc = await BlockConfig.findOneAndUpdate(
      filter,
      { $set: { ...payload, blockType, branchId: targetBranch, lastUpdated: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: "Config saved successfully" });
  } catch (err) { next(err); }
});


// ---------- block-production ----------

Route.route("/block-production").get(async (req, res, next) => {
  try {
    const data = await BlockProduction.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/block-production2").get(async (req, res, next) => {
  try {
    const data = await BlockProduction.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/create-block-production").post(async (req, res, next) => {
  try {
    const targetBranch = resolveFactoryWriteBranchId(req);
    const { allowDuplicate, ...rest } = req.body || {};
    const dateStr = String(rest.date || '').trim();
    const blockType = String(rest.blockType || '').trim();
    const machineNo = String(rest.machineNo || '').trim();
    if (!dateStr || !blockType) {
      return res.status(400).json({ status: 400, message: "Date and product type are required." });
    }
    const sacksUsed = Number(rest.sacksUsed);
    const totalBlocks = Number(rest.totalBlocks);
    if (!Number.isFinite(sacksUsed) || sacksUsed < 0 || !Number.isFinite(totalBlocks) || totalBlocks < 0) {
      return res.status(400).json({ status: 400, message: "Sacks used and total produced must be valid non-negative numbers." });
    }
    if (!allowDuplicate && machineNo) {
      const dup = await BlockProduction.findOne({
        ...buildHqAwareBranchScope(targetBranch),
        date: dateStr,
        machineNo,
        blockType,
      }).lean();
      if (dup) {
        return res.status(409).json({
          status: 409,
          message: `A production run for ${blockType} on Machine ${machineNo} (${dateStr}) already exists. Edit the existing run instead.`,
        });
      }
    }
    const doc = await BlockProduction.create({ ...rest, branchId: targetBranch });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: "Saved successfully" });
  } catch (err) { next(err); }
});
Route.route("/update-block-production/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid production ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    const doc = await BlockProduction.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Production record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});

// POST alias — frontend may POST with id in body
Route.route("/update-block-production").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid production ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    const doc = await BlockProduction.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Production record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/delete-block-production").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid production ID." });
    const scope = branchFilter(req);
    const existing = await BlockProduction.findOne({ _id: safeId, ...scope }).lean();
    if (!existing) return res.status(404).json({ status: 404, message: "Production record not found." });
    const linkedDamages = await BlockDamage.countDocuments({ productionId: String(safeId) });
    if (linkedDamages > 0) {
      return res.status(409).json({
        status: 409,
        message: `Cannot delete this production run because ${linkedDamages} damage record(s) reference it. Delete the linked damage record(s) first.`,
      });
    }
    await BlockProduction.findOneAndDelete({ _id: safeId, ...scope });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ status: 200, message: "Deleted successfully" });
  } catch (err) { res.status(500).json({ status: 500, message: err.message }); }
});


// ---------- block-damage ----------

Route.route("/block-damage").get(async (req, res, next) => {
  try {
    const data = await BlockDamage.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/block-damage2").get(async (req, res, next) => {
  try {
    const data = await BlockDamage.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/create-block-damage").post(async (req, res, next) => {
  try {
    const targetBranch = resolveFactoryWriteBranchId(req);
    const damagedBlocks = Number(req.body?.damagedBlocks);
    if (!Number.isFinite(damagedBlocks) || damagedBlocks <= 0) {
      return res.status(400).json({ status: 400, message: "Damaged quantity must be greater than 0." });
    }
    if (req.body?.productionId) {
      const prodId = toSafeObjectId(req.body.productionId);
      if (prodId) {
        const prod = await BlockProduction.findById(prodId).select('totalBlocks').lean();
        if (prod && damagedBlocks > (Number(prod.totalBlocks) || 0)) {
          return res.status(400).json({
            status: 400,
            message: `Damaged quantity (${damagedBlocks}) cannot exceed produced quantity (${prod.totalBlocks}).`,
          });
        }
      }
    }
    const damageRate = req.body?.damageRate !== undefined ? Math.max(0, Number(req.body.damageRate) || 0) : 3000;
    const totalCost = req.body?.totalCost !== undefined ? Number(req.body.totalCost) : damagedBlocks * damageRate;
    const doc = await BlockDamage.create({
      ...req.body,
      damagedBlocks,
      damageRate,
      totalCost,
      branchId: targetBranch,
    });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: "Saved successfully" });
  } catch (err) { next(err); }
});
Route.route("/update-block-damage/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid damage ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    if (updates.damagedBlocks !== undefined) {
      const dmgQty = Number(updates.damagedBlocks);
      if (!Number.isFinite(dmgQty) || dmgQty <= 0) {
        return res.status(400).json({ status: 400, message: "Damaged quantity must be greater than 0." });
      }
      updates.damagedBlocks = dmgQty;
    }
    const doc = await BlockDamage.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Damage record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});

// POST alias
Route.route("/update-block-damage").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid damage ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    const doc = await BlockDamage.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Damage record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/delete-block-damage").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid damage ID." });
    const deleted = await BlockDamage.findOneAndDelete({ _id: safeId, ...branchFilter(req) });
    if (!deleted) return res.status(404).json({ status: 404, message: "Damage record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ status: 200, message: "Deleted successfully" });
  } catch (err) { res.status(500).json({ status: 500, message: err.message }); }
});


// ---------- block-sales ----------

Route.route("/block-sales").get(async (req, res, next) => {
  try {
    const data = await BlockSales.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/block-sales2").get(async (req, res, next) => {
  try {
    const data = await BlockSales.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/create-block-sales").post(async (req, res, next) => {
  try {
    const targetBranch = resolveFactoryWriteBranchId(req);
    const { skipStockCheck, ...rest } = req.body || {};
    const clientName = String(rest.clientName || '').trim();
    const blockType = String(rest.blockType || '').trim();
    const qty = Number(rest.quantitySold ?? rest.quantity);
    const pricePerUnit = Number(rest.pricePerUnit);
    if (!clientName || !blockType) {
      return res.status(400).json({ status: 400, message: "Client name and product are required." });
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ status: 400, message: "Quantity sold must be greater than 0." });
    }
    if (!Number.isFinite(pricePerUnit) || pricePerUnit < 0) {
      return res.status(400).json({ status: 400, message: "Price per unit must be a valid non-negative number." });
    }
    if (!skipStockCheck) {
      const stockInfo = await computeAvailableFactoryStock(targetBranch, blockType);
      if (stockInfo.produced > 0 && qty > stockInfo.available) {
        return res.status(400).json({
          status: 400,
          message: `Insufficient finished stock for "${blockType}". Available: ${Math.max(0, stockInfo.available)}, Requested: ${qty}.`,
        });
      }
    }
    const totalAmount = Number.isFinite(Number(rest.totalAmount)) && Number(rest.totalAmount) >= 0
      ? Number(rest.totalAmount)
      : Number((qty * pricePerUnit).toFixed(2));
    const paymentStatus = rest.paymentStatus || 'Unpaid';
    const paymentMethod = paymentStatus === 'Paid' ? (rest.paymentMethod || 'Cash') : (rest.paymentMethod || '');
    const accountName = paymentStatus === 'Paid' ? String(rest.accountName || '').trim() : '';

    const doc = await BlockSales.create({
      ...rest,
      clientName,
      blockType,
      quantity: qty,
      quantitySold: qty,
      pricePerUnit,
      totalAmount,
      paymentStatus,
      paymentMethod,
      accountName,
      branchId: targetBranch,
    });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: "Saved successfully" });
  } catch (err) { next(err); }
});
Route.route("/update-block-sales/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid sales ID." });
    const scope = branchFilter(req);
    const existing = await BlockSales.findOne({ _id: safeId, ...scope }).lean();
    if (!existing) return res.status(404).json({ status: 404, message: "Sales record not found." });

    const updates = stripUnsafeFactoryUpdate(req.body);
    if (updates.quantitySold !== undefined || updates.quantity !== undefined) {
      const qty = Number(updates.quantitySold ?? updates.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ status: 400, message: "Quantity sold must be greater than 0." });
      }
      updates.quantity = qty;
      updates.quantitySold = qty;
      const targetType = updates.blockType || existing.blockType;
      const stockInfo = await computeAvailableFactoryStock(existing.branchId || 'HQ', targetType, safeId);
      if (stockInfo.produced > 0 && qty > stockInfo.available) {
        return res.status(400).json({
          status: 400,
          message: `Insufficient finished stock for "${targetType}". Available: ${Math.max(0, stockInfo.available)}, Requested: ${qty}.`,
        });
      }
    }
    if (updates.pricePerUnit !== undefined) {
      const ppu = Number(updates.pricePerUnit);
      if (!Number.isFinite(ppu) || ppu < 0) {
        return res.status(400).json({ status: 400, message: "Price per unit must be non-negative." });
      }
      updates.pricePerUnit = ppu;
    }
    const finalQty = updates.quantitySold ?? existing.quantitySold ?? existing.quantity ?? 0;
    const finalPpu = updates.pricePerUnit ?? existing.pricePerUnit ?? 0;
    if (updates.totalAmount === undefined || !Number.isFinite(Number(updates.totalAmount))) {
      updates.totalAmount = Number((finalQty * finalPpu).toFixed(2));
    }

    const doc = await BlockSales.findOneAndUpdate(
      { _id: safeId, ...scope },
      { $set: updates },
      { new: true }
    );
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});

// POST alias
Route.route("/update-block-sales").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid sales ID." });
    const scope = branchFilter(req);
    const updates = stripUnsafeFactoryUpdate(req.body);
    if (updates.quantitySold !== undefined || updates.quantity !== undefined) {
      const qty = Number(updates.quantitySold ?? updates.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ status: 400, message: "Quantity sold must be greater than 0." });
      }
      updates.quantity = qty;
      updates.quantitySold = qty;
    }
    const doc = await BlockSales.findOneAndUpdate(
      { _id: safeId, ...scope },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Sales record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/delete-block-sales").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid sales ID." });
    const deleted = await BlockSales.findOneAndDelete({ _id: safeId, ...branchFilter(req) });
    if (!deleted) return res.status(404).json({ status: 404, message: "Sales record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ status: 200, message: "Deleted successfully" });
  } catch (err) { res.status(500).json({ status: 500, message: err.message }); }
});


// ---------- block-mixer ----------

Route.route("/block-mixer").get(async (req, res, next) => {
  try {
    const data = await BlockMixer.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/block-mixer2").get(async (req, res, next) => {
  try {
    const data = await BlockMixer.find(branchFilter(req, true)).sort({ date: -1 }).allowDiskUse(true).lean();
    res.json({ data, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/create-block-mixer").post(async (req, res, next) => {
  try {
    const branchId = resolveFactoryWriteBranchId(req);
    let mixerRatePerSack = req.body.mixerRatePerSack;
    if (mixerRatePerSack === undefined || mixerRatePerSack === null || mixerRatePerSack === '') {
      const config = await BlockConfig.findOne(buildHqAwareBranchScope(branchId)).sort({ lastUpdated: -1 }).lean();
      mixerRatePerSack = config?.mixerRatePerSack !== undefined ? Number(config.mixerRatePerSack) : 300;
    }
    const doc = await BlockMixer.create({ ...req.body, branchId, mixerRatePerSack: Number(mixerRatePerSack) || 300 });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: "Saved successfully" });
  } catch (err) { next(err); }
});
Route.route("/update-block-mixer/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid mixer ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    const doc = await BlockMixer.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Mixer record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});

// POST alias
Route.route("/update-block-mixer").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid mixer ID." });
    const updates = stripUnsafeFactoryUpdate(req.body);
    const doc = await BlockMixer.findOneAndUpdate(
      { _id: safeId, ...branchFilter(req) },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ status: 404, message: "Mixer record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200 });
  } catch (err) { next(err); }
});
Route.route("/delete-block-mixer").post(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.body?.id || req.body?._id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid mixer ID." });
    const deleted = await BlockMixer.findOneAndDelete({ _id: safeId, ...branchFilter(req) });
    if (!deleted) return res.status(404).json({ status: 404, message: "Mixer record not found." });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ status: 200, message: "Deleted successfully" });
  } catch (err) { res.status(500).json({ status: 500, message: err.message }); }
});


// =====================================================================
// IMAGE ENDPOINT â€” supports lookup by employeeName OR MongoDB _id
// Fixes HTTP 400 errors when worker thumbnails are loaded by _id
// =====================================================================

Route.route("/get-image/:name").get(async (req, res, next) => {
  try {
    const name = req.params.name;
    let image = null;
    // If the param looks like a MongoDB ObjectId, search by _id
    if (/^[a-f\d]{24}$/i.test(name)) {
      image = await imageSchema.findById(name);
    }
    // Fall back to searching by employeeName (original behaviour)
    if (!image) {
      image = await imageSchema.findOne({ employeeName: name });
    }
    res.status(200).json({ data: image });
  } catch (error) {
    next(error);
  }
});
Route.route("/estimate-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    if (search) {
      const trimmed = search.trim();
      const escapedSearch = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      const orConditions = [
        { 'customerName.customerName': regex },
        { estimateSubject: regex },
        { status: regex },
        { estimateName: regex }
      ];
      const numericMatch = trimmed.match(/\d+/);
      if (numericMatch) {
        const num = parseInt(numericMatch[0], 10);
        if (!isNaN(num)) {
          orConditions.push({ estimateNumber: num });
        }
      }
      query.$or = orConditions;
    }
    const itemI = await estimationSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await estimationSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});
Route.route("/pos-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    const posScope = await resolveUserPosTerminalScope(req);
    if (!posScope.canViewAll) {
      appendAndCondition(query, buildTerminalMatchCondition(posScope.terminal));
    } else if (req.query.posTerminalName && req.query.posTerminalName !== 'ALL') {
      const reqTerm = String(req.query.posTerminalName).trim().toUpperCase();
      if (reqTerm === 'POS ONE') {
        appendAndCondition(query, { $or: [{ posTerminalName: 'POS ONE' }, { posTerminalName: '' }, { posTerminalName: null }, { posTerminalName: { $exists: false } }] });
      } else {
        appendAndCondition(query, { posTerminalName: reqTerm });
      }
    }
    if (search && search.trim()) {
      const trimmed = search.trim();
      const escapedSearch = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      const orConditions = [
        { status: regex },
        { 'customerName.customerName': regex },
        { posTerminalName: regex },
        { cashierName: regex },
        { note: regex }
      ];
      const numMatch = trimmed.match(/\d+/);
      if (numMatch) {
        const parsedNum = parseInt(numMatch[0], 10);
        if (!isNaN(parsedNum)) orConditions.push({ factureNumber: parsedNum });
      }
      appendAndCondition(query, { $or: orConditions });
    }
    const itemI = await posSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await posSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});
Route.route("/payment-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    if (search) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      const numClean = search.trim().replace(/^([Pp][Aa][Yy]|[-_\s])*/, '');
      const searchNum = (!isNaN(Number(numClean)) && numClean !== '') ? Number(numClean) : (!isNaN(Number(search)) ? Number(search) : null);
      
      let matchingCustomerIds = [];
      try {
        const matchingCustomers = await customerSchema.find({
          $or: [
            { Customer: regex },
            { customerName: regex },
            { customerFullName: regex },
            { companyName: regex }
          ]
        }, '_id').lean();
        matchingCustomerIds = matchingCustomers.map(c => c._id);
      } catch (err) {}

      query.$or = [
        { description: regex },
        { paymentNumber: regex },
        ...(searchNum !== null ? [{ paymentNumber: searchNum }] : []),
        ...(matchingCustomerIds.length > 0 ? [{ customerName: { $in: matchingCustomerIds } }] : [])
      ];
    }
    const itemI = await paymentSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).populate('customerName');
    const totalItem = await paymentSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});



// ─── SECURE BACKUP EXPORT ENDPOINT ─────────────────────────────────────────
const mongoose_backup = require('mongoose');
const EXCLUDED_BACKUP_COLLECTIONS = new Set(['whatsappcloudsessions', 'system.indexes']);

Route.get('/backup-export', async (req, res) => {
  try {
    const envSecret = process.env.BACKUP_SECRET;
    const providedSecret = typeof req.query.secret === 'string' ? req.query.secret : '';
    let hasValidSecret = false;
    if (envSecret && providedSecret) {
      const a = Buffer.from(providedSecret, 'utf8');
      const b = Buffer.from(envSecret, 'utf8');
      hasValidSecret = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    let hasBackupPermission = isMasterOrCEO(req.user);
    if (!hasBackupPermission && req.user) {
      const ga = await grantAccessSchema.findOne({
        $or: [{ userID: String(req.user._id) }, { employeeName: req.user.employeeName }]
      }).lean();
      hasBackupPermission = Boolean(ga && ga.backupVisibility === true);
    }

    if (!hasBackupPermission && !hasValidSecret) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const db = mongoose_backup.connection.db;
    const collectionsRaw = await db.listCollections().toArray();
    const allowedCollections = collectionsRaw
      .map(c => c.name)
      .filter(name => !EXCLUDED_BACKUP_COLLECTIONS.has(name));

    const { col } = req.query;
    if (col) {
      if (!allowedCollections.includes(col)) {
        return res.status(403).json({ error: 'Collection not permitted for export' });
      }
      const projection = col === 'employeeusers' ? { password: 0, verificationCode: 0 } : {};
      const data = await db.collection(col).find({}, { projection }).toArray();
      return res.status(200).json({ data });
    }

    res.status(200).json({
      exportedAt: new Date().toISOString(),
      collections: allowedCollections
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Rule 246: Fast _id-scoped Reference lookup for Purchase, Quotation (estimation), and Invoice views
// Eliminates full-collection client downloads and prevents bare-number / "null" string cross-linking.
Route.route("/references/:entityType/:id").get(async (req, res, next) => {
  try {
    const { isValidObjectId, toSafeObjectId } = require('../utils/objectIdUtils');
    const entityType = String(req.params.entityType || '').trim().toLowerCase();
    const id = String(req.params.id || '').trim();
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid record ID.' });
    }
    const cleanRefId = (val) => {
      const s = String(val || '').trim();
      return isValidObjectId(s) ? s : '';
    };
    const idVariants = [id, toSafeObjectId(id)].filter(Boolean);

    if (entityType === 'purchase') {
      const currentPurchase = await purchaseSchema.findById(id).lean();
      if (!currentPurchase) {
        return res.status(404).json({ error: 'Purchase Request not found.' });
      }
      const refEstId = cleanRefId(currentPurchase.ReferenceName);
      const refInvId = cleanRefId(currentPurchase.ReferenceName2);

      const estOr = [{ ReferenceName: { $in: idVariants } }];
      if (refEstId) estOr.push({ _id: toSafeObjectId(refEstId) });

      const invOr = [{ ReferenceName2: { $in: idVariants } }];
      if (refInvId) invOr.push({ _id: toSafeObjectId(refInvId) });

      const [estimates, directInvoices] = await Promise.all([
        estimationSchema.find({ $or: estOr }).select('estimateNumber estimateName estimateDate estimateSubject status customerName total subTotal ReferenceName').lean(),
        invoiceSchema.find({ $or: invOr }).select('invoiceNumber invoiceName invoiceDate invoiceSubject status customerName total totalInvoice subTotal ReferenceName ReferenceName2 projectId').lean(),
      ]);

      let invoices = directInvoices;
      // Safe legacy fallback: only if no direct ReferenceName2 link exists AND refEstId is a valid ObjectId,
      // match invoices linked to that exact Quotation within the same customer
      if (invoices.length === 0 && refEstId) {
        const purCustId = cleanRefId(currentPurchase.customerName?._id);
        const fallbackQuery = { ReferenceName: { $in: [refEstId, toSafeObjectId(refEstId)].filter(Boolean) } };
        if (purCustId) fallbackQuery['customerName._id'] = { $in: [purCustId, toSafeObjectId(purCustId)].filter(Boolean) };
        invoices = await invoiceSchema
          .find(fallbackQuery)
          .select('invoiceNumber invoiceName invoiceDate invoiceSubject status customerName total totalInvoice subTotal ReferenceName ReferenceName2 projectId')
          .lean();
      }

      return res.json({ data: { entity: currentPurchase, estimates, invoices }, status: 200 });
    }

    if (entityType === 'estimation' || entityType === 'estimate' || entityType === 'quotation') {
      const currentEst = await estimationSchema.findById(id).lean();
      if (!currentEst) {
        return res.status(404).json({ error: 'Quotation not found.' });
      }
      const validEstRef = cleanRefId(currentEst.ReferenceName);
      const refVariants = validEstRef ? [validEstRef, toSafeObjectId(validEstRef)].filter(Boolean) : [];

      const invOr = [{ ReferenceName: { $in: idVariants } }];
      const purOr = [{ ReferenceName: { $in: idVariants } }];
      const maintOr = [{ ReferenceName: { $in: idVariants } }];
      if (validEstRef) {
        invOr.push({ _id: toSafeObjectId(validEstRef) }, { ReferenceName: { $in: refVariants } });
        purOr.push({ _id: toSafeObjectId(validEstRef) }, { ReferenceName: { $in: refVariants } });
        maintOr.push({ _id: toSafeObjectId(validEstRef) });
      }

      const [invoices, purchases, maintenances] = await Promise.all([
        invoiceSchema.find({ $or: invOr }).select('invoiceNumber invoiceName invoiceDate invoiceSubject status customerName total totalInvoice subTotal ReferenceName ReferenceName2').lean(),
        purchaseSchema.find({ $or: purOr }).select('purchaseNumber purchaseName purchaseDate status customerName projectName ReferenceName ReferenceName2 purchaseAmount2').lean(),
        maintenanceSchema.find({ $or: maintOr }).select('serviceNumber serviceName serviceDate status customerName ReferenceName').lean(),
      ]);

      const purInvIds = [...new Set(purchases.map((p) => cleanRefId(p.ReferenceName2)).filter(Boolean))];
      const invoices2 = purInvIds.length > 0
        ? await invoiceSchema
            .find({ _id: { $in: purInvIds.map((x) => toSafeObjectId(x)).filter(Boolean) } })
            .select('invoiceNumber invoiceName invoiceDate invoiceSubject status customerName total totalInvoice subTotal ReferenceName ReferenceName2')
            .lean()
        : [];

      return res.json({ data: { entity: currentEst, invoices, invoices2, purchases, maintenances }, status: 200 });
    }

    if (entityType === 'invoice') {
      const currentInv = await invoiceSchema.findById(id).lean();
      if (!currentInv) {
        return res.status(404).json({ error: 'Invoice not found.' });
      }
      const validInvRef = cleanRefId(currentInv.ReferenceName);
      const validInvRef2 = cleanRefId(currentInv.ReferenceName2);

      const estOr = [{ ReferenceName: { $in: idVariants } }];
      if (validInvRef) estOr.push({ _id: toSafeObjectId(validInvRef) });

      const purOr = [{ ReferenceName2: { $in: idVariants } }];
      if (validInvRef2) purOr.push({ _id: toSafeObjectId(validInvRef2) });

      const maintOr = [{ ReferenceName: { $in: idVariants } }];
      if (currentInv.invoiceName && String(currentInv.invoiceName).trim()) {
        maintOr.push({ ReferenceName: String(currentInv.invoiceName).trim() });
      }
      if (validInvRef) {
        maintOr.push({ _id: toSafeObjectId(validInvRef) });
      }

      const [estimates, purchases, maintenances] = await Promise.all([
        estimationSchema.find({ $or: estOr }).select('estimateNumber estimateName estimateDate estimateSubject status customerName total subTotal ReferenceName').lean(),
        purchaseSchema.find({ $or: purOr }).lean(),
        maintenanceSchema.find({ $or: maintOr }).lean(),
      ]);

      const purEstIds = [...new Set(purchases.map((p) => cleanRefId(p.ReferenceName)).filter(Boolean))];
      const estimates2 = purEstIds.length > 0
        ? await estimationSchema
            .find({ _id: { $in: purEstIds.map((x) => toSafeObjectId(x)).filter(Boolean) } })
            .select('estimateNumber estimateName estimateDate estimateSubject status customerName total subTotal ReferenceName')
            .lean()
        : [];

      return res.json({ data: { entity: currentInv, estimates, estimates2, purchases, maintenances }, status: 200 });
    }

    return res.status(400).json({ error: 'Unsupported entityType. Use purchase, estimation, or invoice.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = Route;


// Trigger Railway restart after MongoDB upgrade

