const express = require("express");
const Route = express.Router();
const { toSafeObjectId } = require("../utils/objectIdUtils");
const { ACTIVE_EMPLOYEE_QUERY } = require("../utils/employeeStatusUtils");

const { authenticate, requireCEOOrAdmin, isAdminOrCEO, isMasterOrCEO, invalidateUserAuthCache, getAuthorizedBranchFilter } = require("../Middleware/auth");
const bcrypt = require("bcrypt");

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

Route.route("/employeeattendance", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await employeeAttendanceShema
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

Route.route("/create-employeeattendance").post(async (req, res, next) => {
  try {
    const rawBranch = req.body.branchId || req.query.branchId;
    const branchId = rawBranch && rawBranch !== 'ALL' ? rawBranch : 'HQ';
    const empId = String(req.body.id || '').trim();
    const dt = req.body.timeIn ? new Date(req.body.timeIn) : null;
    if (empId && dt && !isNaN(dt.getTime())) {
      const start = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), 0, 0, 0, 0));
      const end = new Date(start.getTime() + 86400000);
      const dup = await employeeAttendanceShema.findOne({
        ...buildHqBranchQuery(branchId),
        id: empId,
        timeIn: { $gte: start, $lt: end },
      }).lean();
      if (dup) {
        return res.status(409).json({
          status: 409,
          message: `Attendance for ${req.body.name || 'this employee'} on ${start.toISOString().slice(0, 10)} already exists. Edit the existing record instead.`,
        });
      }
    }
    const payload = { ...req.body, branchId };
    if (payload.observation && !['P', 'H'].includes(String(payload.observation).trim().toUpperCase())) {
      payload.daysWN = 0;
    }
    const result = await employeeAttendanceShema.create(payload);
    res.json({
      data: result,
      message: "Data successfully added.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-employeeattendance/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid attendance ID", status: 400 });
  await employeeAttendanceShema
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

Route.route("/update-employeeattendance/:id").put(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid attendance ID", status: 400 });
  const updates = { ...req.body };
  delete updates._id;
  delete updates.branchId;
  await employeeAttendanceShema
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

Route.route("/delete-employeeattendance/:id").delete(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid attendance ID", status: 400 });
  await employeeAttendanceShema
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

Route.route("/remove-employeeattendance").delete(async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-employeeattendance is disabled for data safety." });
});

Route.route("/employee", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    const filter = { ...branchFilter(req) };
    if (String(req.query.activeOnly || '').trim().toLowerCase() === 'true') {
      filter.status = ACTIVE_EMPLOYEE_QUERY.status;
    }
    await employeeSchema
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

Route.route("/create-employee").post(async (req, res, next) => {
  const rawBranch = req.body.branchId || req.query.branchId;
  const branchId = rawBranch && rawBranch !== 'ALL' ? rawBranch : 'HQ';
  await employeeSchema
    .create({ ...req.body, branchId })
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

Route.route("/get-last-saved-employee").get(async (req, res, next) => {
  try {
    const last = await employeeSchema.findOne(branchFilter(req)).sort({ _id: -1 }).exec();
    res.json(last);
  } catch (error) {
    next(error);
  }
});

const getEmployeeByIdHandler = async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) {
    return res.status(400).json({ message: "Invalid employee ID", status: 400 });
  }
  await employeeSchema
    .findById(safeId)
    .then((result) => {
      if (!result) {
        return res.status(404).json({ message: "Employee not found", status: 404 });
      }
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
};

Route.route("/get-employee/:id").get(getEmployeeByIdHandler);
Route.route("/employee/:id").get(getEmployeeByIdHandler);

Route.route("/update-employee/:id").put(async (req, res, next) => {
  const id = req.params.id;
  const safeId = toSafeObjectId(id);
  if (!safeId) {
    return res.status(400).json({ message: "Invalid employee ID", status: 400 });
  }
  const { employeeName } = req.body;
  try {
    const beforeEmp = await employeeSchema.findById(safeId).lean();
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    if (!updatePayload.branchId || updatePayload.branchId === 'ALL') {
      updatePayload.branchId = beforeEmp?.branchId || 'HQ';
    }
    const result = await employeeSchema.findByIdAndUpdate(
      safeId,
      { $set: updatePayload },
      { new: true }
    );
    if (employeeName) {
      await Promise.all([
        expenseSchema.updateMany(
          { 'employeeName.idRow': id },
          { $set: { 'employeeName.$[elem].employee': employeeName } },
          { arrayFilters: [{ 'elem.idRow': id }] }
        ),
        payRollSchema.updateMany({ 'employeeName.id': id }, { $set: { 'employeeName.name': employeeName } }),
        itemOutSchema.updateMany({ 'reference._id': id }, { $set: { 'reference.referenceName': employeeName } }),
        itemReturnSchema.updateMany({ 'reference._id': id }, { $set: { 'reference.referenceName': employeeName } }),
        employeeAttendanceShema.updateMany({ id }, { $set: { name: employeeName } }),
        planingSchema.updateMany({ employeeID: id }, { $set: { employeeName } }),
        ...(beforeEmp?.employeeName && beforeEmp.employeeName !== employeeName
          ? [employeeUserSchema.updateMany({ employeeName: beforeEmp.employeeName }, { $set: { employeeName } })]
          : []),
      ]);
    }
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (error) {
    return next(error);
  }
});

Route.route("/delete-employee/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid employee ID." });
    const emp = await employeeSchema.findById(safeId).lean();
    if (!emp) return res.status(404).json({ status: 404, message: "Employee not found." });

    const idStr = String(safeId);
    const [prCount, expCount, attCount, planCount, outCount] = await Promise.all([
      payRollSchema.countDocuments({ 'employeeName.id': idStr }),
      expenseSchema.countDocuments({ 'employeeName.idRow': idStr }),
      employeeAttendanceShema.countDocuments({ id: idStr }),
      planingSchema.countDocuments({ employeeID: idStr }),
      itemOutSchema.countDocuments({ 'reference._id': idStr }),
    ]);

    if (prCount > 0 || expCount > 0 || attCount > 0 || planCount > 0 || outCount > 0) {
      return res.status(409).json({
        status: 409,
        message: `Cannot delete employee "${emp.employeeName}" because linked records exist (${prCount} payrolls, ${expCount} expenses, ${attCount} attendance, ${planCount} planning, ${outCount} item outs). Mark their status as Resigned or Fired instead.`,
      });
    }

    await employeeSchema.findByIdAndRemove(safeId);
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-employee").delete(requireCEOOrAdmin, async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-employee is disabled for data safety." });
});

Route.route("/employeeuser", cors(corsOptionsDelegate)).get(
  requireCEOOrAdmin,
  async (req, res, next) => {
    await employeeUserSchema
      .find()
      .select("-password -verificationCode")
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

Route.route("/create-employeeuser").post(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const { employeeName, employeeEmail, password, role, branchId, branches } = req.body;
    if (String(role || '').trim().toUpperCase() === 'CEO' && !isMasterOrCEO(req.user)) {
      return res.status(403).json({ status: 403, message: "Forbidden: only CEO/GG can create CEO accounts." });
    }
    const payload = {
      employeeName,
      employeeEmail,
      role,
      branchId: branchId && branchId !== 'ALL' ? branchId : 'HQ',
      ...(Array.isArray(branches) ? { branches } : {}),
    };
    if (password) {
      payload.password = await bcrypt.hash(String(password), 10);
    }
    const result = await employeeUserSchema.create(payload);
    const safeResult = result.toObject ? result.toObject() : { ...result };
    delete safeResult.password;
    delete safeResult.verificationCode;
    res.json({
      data: safeResult,
      message: "Account successfully created",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-employeeuser/:id").get(async (req, res, next) => {
  try {
    if (!isAdminOrCEO(req.user) && String(req.user?._id) !== String(req.params.id)) {
      return res.status(403).json({ message: "Forbidden: cannot view another user account" });
    }
    const result = await employeeUserSchema
      .findById(req.params.id)
      .select("-password -verificationCode");
    res.json({
      data: result,
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/update-employeeuser/:id").put(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid user ID." });
    const targetUser = await employeeUserSchema.findById(safeId).lean();
    if (!targetUser) return res.status(404).json({ status: 404, message: "User account not found." });

    const targetIsCEO = targetUser.employeeName === 'GG' || String(targetUser.role || '').toUpperCase() === 'CEO';
    if (targetIsCEO && !isMasterOrCEO(req.user)) {
      return res.status(403).json({ status: 403, message: "Forbidden: only CEO/GG can modify a CEO account." });
    }
    if (req.body.role && String(req.body.role).trim().toUpperCase() === 'CEO' && !isMasterOrCEO(req.user)) {
      return res.status(403).json({ status: 403, message: "Forbidden: only CEO/GG can assign CEO role." });
    }

    const { employeeName, employeeEmail, password, role, branchId, branches } = req.body;
    const updates = {};
    if (employeeName !== undefined) updates.employeeName = employeeName;
    if (employeeEmail !== undefined) updates.employeeEmail = employeeEmail;
    if (role !== undefined) updates.role = role;
    if (branchId !== undefined && branchId !== 'ALL') updates.branchId = branchId;
    if (Array.isArray(branches)) updates.branches = branches;
    if (password && String(password).trim() !== '') {
      updates.password = await bcrypt.hash(String(password), 10);
    }
    const result = await employeeUserSchema
      .findByIdAndUpdate(safeId, { $set: updates }, { new: true })
      .select("-password -verificationCode");
    invalidateUserAuthCache(safeId);
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-employeeuser/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ status: 400, message: "Invalid user ID." });
    if (String(req.user?._id) === String(safeId)) {
      return res.status(400).json({ status: 400, message: "You cannot delete your own active account." });
    }
    const targetUser = await employeeUserSchema.findById(safeId).lean();
    if (!targetUser) return res.status(404).json({ status: 404, message: "User account not found." });
    if (targetUser.employeeName === 'GG' || String(targetUser.role || '').toUpperCase() === 'CEO') {
      return res.status(403).json({ status: 403, message: "Forbidden: CEO/GG master accounts cannot be deleted." });
    }
    await employeeUserSchema.findByIdAndRemove(safeId);
    await grantAccessSchema.deleteMany({ userID: String(safeId) });
    invalidateUserAuthCache(safeId);
    res.json({
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-employeeuser").delete(requireCEOOrAdmin, async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-employeeuser is disabled for data safety." });
});

Route.route("/department", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await departmentSchema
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

Route.route("/create-department").post(async (req, res, next) => {
  await departmentSchema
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

Route.route("/get-department/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid department ID", status: 400 });
  await departmentSchema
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

Route.route("/update-department/:id").put(async (req, res, next) => {
  await departmentSchema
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

Route.route("/delete-department/:id").delete(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) return res.status(400).json({ message: "Invalid department ID", status: 400 });
  await departmentSchema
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

Route.route("/remove-department").delete(async (req, res, next) => {
  return res.status(403).json({ status: 403, message: "Bulk remove-department is disabled for data safety." });
});

Route.route("/employee-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const query = branchFilter(req);
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const searchOr = [
        { employeeName: regex },
        { employeeEmail: regex },
        { employeePhone: regex },
        { employeeId: regex },
        { department: regex },
        { employeeRole: regex },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }
    const itemI = await employeeSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await employeeSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
