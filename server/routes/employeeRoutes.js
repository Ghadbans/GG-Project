const express = require("express");
const Route = express.Router();
const { toSafeObjectId } = require("../utils/objectIdUtils");

const { authenticate, requireCEOOrAdmin, isAdminOrCEO, invalidateUserAuthCache, getAuthorizedBranchFilter } = require("../Middleware/auth");
const bcrypt = require("bcrypt");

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

Route.route("/employeeattendance", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await employeeAttendanceShema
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

Route.route("/create-employeeattendance").post(async (req, res, next) => {
  await employeeAttendanceShema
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

Route.route("/get-employeeattendance/:id").get(async (req, res, next) => {
  await employeeAttendanceShema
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

Route.route("/update-employeeattendance/:id").put(async (req, res, next) => {
  await employeeAttendanceShema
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

Route.route("/delete-employeeattendance/:id").delete(async (req, res) => {
  await employeeAttendanceShema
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

Route.route("/remove-employeeattendance").delete(async (req, res) => {
  await employeeAttendanceShema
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

Route.route("/employee", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await employeeSchema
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

Route.route("/create-employee").post(async (req, res, next) => {
  await employeeSchema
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

Route.route("/get-last-saved-employee").get(async (req, res, next) => {
  try {
    const last = await employeeSchema.findOne().sort({ _id: -1 }).exec();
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
    const result = await employeeSchema.findByIdAndUpdate(
      safeId,
      { $set: req.body },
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

Route.route("/delete-employee/:id").delete(async (req, res) => {
  await employeeSchema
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

Route.route("/remove-employee").delete(async (req, res) => {
  await employeeSchema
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
    const payload = { employeeName, employeeEmail, role, branchId, branches };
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
    const { employeeName, employeeEmail, password, role, branchId, branches } = req.body;
    const updates = {};
    if (employeeName !== undefined) updates.employeeName = employeeName;
    if (employeeEmail !== undefined) updates.employeeEmail = employeeEmail;
    if (role !== undefined) updates.role = role;
    if (branchId !== undefined) updates.branchId = branchId;
    if (branches !== undefined) updates.branches = branches;
    if (password && String(password).trim() !== '') {
      updates.password = await bcrypt.hash(String(password), 10);
    }
    const result = await employeeUserSchema
      .findByIdAndUpdate(req.params.id, { $set: updates }, { new: true })
      .select("-password -verificationCode");
    invalidateUserAuthCache(req.params.id);
    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-employeeuser/:id").delete(requireCEOOrAdmin, async (req, res, next) => {
  await employeeUserSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      invalidateUserAuthCache(req.params.id);
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-employeeuser").delete(requireCEOOrAdmin, async (req, res, next) => {
  await employeeUserSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      invalidateUserAuthCache(req.params.id);
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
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
  await departmentSchema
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

Route.route("/delete-department/:id").delete(async (req, res) => {
  await departmentSchema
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

Route.route("/remove-department").delete(async (req, res) => {
  await departmentSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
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
      query.$or = [{ employeeName: regex }, { employeeLastName: regex }, { email: regex }, { phone: regex }];
    }
    const itemI = await employeeSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await employeeSchema.countDocuments(query);
    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
