const express = require("express");
const Route = express.Router();
const qrcode = require("qrcode");
const { toSafeObjectId } = require("../utils/objectIdUtils");
const { ACTIVE_EMPLOYEE_QUERY, isActiveEmployee } = require("../utils/employeeStatusUtils");
const {
  ATTENDANCE_TIMEZONE,
  getLubumbashiDateKey,
  getLubumbashiTimeParts,
  getLubumbashiDayBounds,
  computeDaysWN,
  validateGeofence,
  generateQrSecret,
  buildStaticQrToken,
  buildRotatingQrToken,
  verifyBranchQrToken,
  isFactoryEmployee,
  resolveBranchConfigFromProfile,
  resolveEmployeeForUser,
} = require("../utils/attendanceUtils");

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
    const dt = req.body.timeIn ? new Date(req.body.timeIn) : new Date();
    const { dateKey, startUtc, endUtc } = getLubumbashiDayBounds(dt);
    if (empId && !isNaN(dt.getTime())) {
      const dup = await employeeAttendanceShema.findOne({
        ...buildHqBranchQuery(branchId),
        id: empId,
        $or: [
          { attendanceDate: dateKey },
          { timeIn: { $gte: startUtc, $lt: endUtc } },
        ],
      }).lean();
      if (dup) {
        return res.status(409).json({
          status: 409,
          message: `Attendance for ${req.body.name || 'this employee'} on ${dateKey} already exists. Edit the existing record instead.`,
        });
      }
    }
    const payload = {
      ...req.body,
      branchId,
      attendanceDate: dateKey,
      checkInMethod: req.body.checkInMethod || 'HR_MANUAL',
    };
    if (payload.timeOut === '' || payload.timeOut === undefined) {
      payload.timeOut = null;
    }
    if (payload.observation !== undefined) {
      payload.daysWN = computeDaysWN(payload.observation);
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
  if (updates.timeOut === '') {
    updates.timeOut = null;
  }
  if (updates.observation !== undefined) {
    updates.daysWN = computeDaysWN(updates.observation);
  }
  if (updates.timeIn) {
    const parsedIn = new Date(updates.timeIn);
    if (!isNaN(parsedIn.getTime())) {
      updates.attendanceDate = getLubumbashiDateKey(parsedIn);
    }
  }
  updates.editedBy = req.user?.employeeName || '';
  updates.editedAt = new Date();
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

// --- RULE 211: SELF-SERVICE EMPLOYEE ATTENDANCE (SERVER TIME + GPS + BRANCH QR + DEVICE BINDING) ---

async function ensureBranchQrSecret(profileDoc, branchId) {
  if (!profileDoc) return null;
  const target = String(branchId || 'HQ').trim().toUpperCase();
  if (!target || target === 'HQ' || target === 'ALL') {
    if (!profileDoc.qrSecret) {
      const secret = generateQrSecret();
      await companyProfileSchema.updateOne({ _id: profileDoc._id }, { $set: { qrSecret: secret } });
      profileDoc.qrSecret = secret;
    }
    return resolveBranchConfigFromProfile(profileDoc, 'HQ');
  }
  const branches = Array.isArray(profileDoc.branches) ? profileDoc.branches : [];
  const idx = branches.findIndex((b) => String(b?.branchId || '').trim().toUpperCase() === target);
  if (idx === -1) return null;
  if (!branches[idx].qrSecret) {
    const secret = generateQrSecret();
    branches[idx].qrSecret = secret;
    await companyProfileSchema.updateOne(
      { _id: profileDoc._id },
      { $set: { [`branches.${idx}.qrSecret`]: secret } }
    );
  }
  return resolveBranchConfigFromProfile(profileDoc, target);
}

Route.route("/companyProfile/branch-qr/:branchId").get(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const targetBranch = String(req.params.branchId || 'HQ').trim();
    const profileDoc = await companyProfileSchema.findOne({});
    if (!profileDoc) {
      return res.status(404).json({ status: 404, message: "Company profile not found." });
    }
    const cfg = await ensureBranchQrSecret(profileDoc, targetBranch);
    if (!cfg) {
      return res.status(404).json({ status: 404, message: `Branch "${targetBranch}" not found.` });
    }
    const staticToken = buildStaticQrToken(cfg.branchId, cfg.qrSecret);
    const rotating = buildRotatingQrToken(cfg.branchId, cfg.qrSecret);
    const [staticQrDataUrl, rotatingQrDataUrl] = await Promise.all([
      qrcode.toDataURL(staticToken, { width: 420, margin: 2 }),
      qrcode.toDataURL(rotating.token, { width: 420, margin: 2 }),
    ]);
    return res.json({
      status: 200,
      data: {
        branchId: cfg.branchId,
        branchName: cfg.branchName,
        address: cfg.address,
        qrMode: cfg.qrMode || 'static',
        geoLat: cfg.geoLat,
        geoLng: cfg.geoLng,
        geoRadiusMeters: cfg.geoRadiusMeters,
        gpsAccuracyToleranceMeters: cfg.gpsAccuracyToleranceMeters,
        staticToken,
        staticQrDataUrl,
        rotating: {
          token: rotating.token,
          qrDataUrl: rotatingQrDataUrl,
          expiresInSeconds: rotating.expiresInSeconds,
          stepSeconds: rotating.stepSeconds,
        },
        serverTimeIso: new Date().toISOString(),
        timezone: ATTENDANCE_TIMEZONE,
      },
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/companyProfile/branch-qr/:branchId/rotate").post(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const targetBranch = String(req.params.branchId || 'HQ').trim();
    const profileDoc = await companyProfileSchema.findOne({});
    if (!profileDoc) {
      return res.status(404).json({ status: 404, message: "Company profile not found." });
    }
    const upper = targetBranch.toUpperCase();
    const newSecret = generateQrSecret();
    if (!upper || upper === 'HQ' || upper === 'ALL') {
      await companyProfileSchema.updateOne({ _id: profileDoc._id }, { $set: { qrSecret: newSecret } });
      profileDoc.qrSecret = newSecret;
    } else {
      const branches = Array.isArray(profileDoc.branches) ? profileDoc.branches : [];
      const idx = branches.findIndex((b) => String(b?.branchId || '').trim().toUpperCase() === upper);
      if (idx === -1) {
        return res.status(404).json({ status: 404, message: `Branch "${targetBranch}" not found.` });
      }
      branches[idx].qrSecret = newSecret;
      await companyProfileSchema.updateOne(
        { _id: profileDoc._id },
        { $set: { [`branches.${idx}.qrSecret`]: newSecret } }
      );
    }
    const cfg = resolveBranchConfigFromProfile(profileDoc, upper);
    const staticToken = buildStaticQrToken(cfg.branchId, cfg.qrSecret);
    const rotating = buildRotatingQrToken(cfg.branchId, cfg.qrSecret);
    const [staticQrDataUrl, rotatingQrDataUrl] = await Promise.all([
      qrcode.toDataURL(staticToken, { width: 420, margin: 2 }),
      qrcode.toDataURL(rotating.token, { width: 420, margin: 2 }),
    ]);
    return res.json({
      status: 200,
      message: `QR secret rotated for branch ${cfg.branchId}. Previous posters are now invalid.`,
      data: {
        branchId: cfg.branchId,
        branchName: cfg.branchName,
        qrMode: cfg.qrMode || 'static',
        staticToken,
        staticQrDataUrl,
        rotating: {
          token: rotating.token,
          qrDataUrl: rotatingQrDataUrl,
          expiresInSeconds: rotating.expiresInSeconds,
          stepSeconds: rotating.stepSeconds,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/self-attendance/status").get(async (req, res, next) => {
  try {
    const serverNow = new Date();
    const timeParts = getLubumbashiTimeParts(serverNow);
    const { dateKey, startUtc, endUtc } = getLubumbashiDayBounds(serverNow);

    const emp = await resolveEmployeeForUser(req.user, employeeSchema);
    if (!emp) {
      return res.json({
        status: 200,
        data: {
          linked: false,
          reason: 'NO_LINKED_EMPLOYEE',
          message: 'Your user account is not linked to an Employee record. Please contact HR.',
          serverTimeIso: serverNow.toISOString(),
          lubumbashiDate: dateKey,
          lubumbashiTime: timeParts.formattedTime,
          timezone: ATTENDANCE_TIMEZONE,
        },
      });
    }

    const active = isActiveEmployee(emp);
    const factory = isFactoryEmployee(emp);
    const empBranchId = emp.branchId && emp.branchId !== 'ALL' ? emp.branchId : 'HQ';
    const profileDoc = await companyProfileSchema.findOne({}).lean();
    const rawBranchCfg = resolveBranchConfigFromProfile(profileDoc, empBranchId);
    const safeBranchCfg = rawBranchCfg
      ? {
          branchId: rawBranchCfg.branchId,
          branchName: rawBranchCfg.branchName,
          address: rawBranchCfg.address,
          geoLat: rawBranchCfg.geoLat,
          geoLng: rawBranchCfg.geoLng,
          geoRadiusMeters: rawBranchCfg.geoRadiusMeters,
          gpsAccuracyToleranceMeters: rawBranchCfg.gpsAccuracyToleranceMeters,
          qrMode: rawBranchCfg.qrMode || 'static',
          qrConfigured: Boolean(rawBranchCfg.qrSecret),
        }
      : null;

    const todayRecord = await employeeAttendanceShema.findOne({
      id: String(emp._id),
      $or: [
        { attendanceDate: dateKey },
        { timeIn: { $gte: startUtc, $lt: endUtc } },
      ],
    }).lean();

    return res.json({
      status: 200,
      data: {
        linked: true,
        eligible: active && !factory,
        ineligibleReason: !active ? 'EMPLOYEE_INACTIVE' : factory ? 'FACTORY_EXCLUDED' : null,
        serverTimeIso: serverNow.toISOString(),
        lubumbashiDate: dateKey,
        lubumbashiTime: timeParts.formattedTime,
        timezone: ATTENDANCE_TIMEZONE,
        employee: {
          _id: String(emp._id),
          employeeName: emp.employeeName,
          employeeId: emp.employeeId || '',
          department: emp.department || '',
          status: emp.status || '',
          branchId: empBranchId,
          attendanceMode: emp.attendanceMode || 'BRANCH_STRICT',
        },
        branchConfig: safeBranchCfg,
        todayRecord: todayRecord || null,
        canCheckIn: active && !factory && !todayRecord,
        canCheckOut: active && !factory && Boolean(todayRecord) && !todayRecord.timeOut,
      },
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/self-attendance/check-in").post(async (req, res, next) => {
  try {
    // Server Time Only (Africa/Lubumbashi UTC+2) — ignore any client-supplied timestamp
    const serverNow = new Date();
    const { dateKey, startUtc, endUtc } = getLubumbashiDayBounds(serverNow);

    const emp = await resolveEmployeeForUser(req.user, employeeSchema);
    if (!emp) {
      return res.status(400).json({
        status: 400,
        code: 'NO_LINKED_EMPLOYEE',
        message: 'Your user account is not linked to an Employee record. Contact HR.',
      });
    }
    if (!isActiveEmployee(emp)) {
      return res.status(403).json({
        status: 403,
        code: 'EMPLOYEE_INACTIVE',
        message: `Self-service check-in is blocked because your employee status is "${emp.status || 'INACTIVE'}".`,
      });
    }
    if (isFactoryEmployee(emp)) {
      return res.status(403).json({
        status: 403,
        code: 'FACTORY_EXCLUDED',
        message: 'Factory department attendance is tracked via Block Production and is excluded from self-service check-in.',
      });
    }

    const deviceId = String(req.body.deviceId || req.headers['x-device-id'] || '').trim();
    if (!deviceId || deviceId.length < 6) {
      return res.status(400).json({
        status: 400,
        code: 'DEVICE_ID_REQUIRED',
        message: 'A valid device identifier is required for attendance check-in.',
      });
    }

    const empIdStr = String(emp._id);
    const empBranchId = emp.branchId && emp.branchId !== 'ALL' ? emp.branchId : 'HQ';

    // 1. Check duplicate check-in for this employee today
    const existingSelf = await employeeAttendanceShema.findOne({
      id: empIdStr,
      $or: [
        { attendanceDate: dateKey },
        { timeIn: { $gte: startUtc, $lt: endUtc } },
      ],
    }).lean();
    if (existingSelf) {
      return res.status(409).json({
        status: 409,
        code: 'ALREADY_CHECKED_IN',
        message: `You have already checked in today (${dateKey}).`,
        data: existingSelf,
      });
    }

    // 2. Device Binding: One phone (deviceId) = one employee per day (blocks buddy-punching)
    const deviceConflict = await employeeAttendanceShema.findOne({
      deviceId,
      id: { $ne: empIdStr },
      $or: [
        { attendanceDate: dateKey },
        { timeIn: { $gte: startUtc, $lt: endUtc } },
      ],
    }).lean();
    if (deviceConflict) {
      try {
        await notificationSchema.create({
          idInfo: empIdStr,
          person: 'Attendance Security Alert',
          reason: `Blocked buddy-punch attempt: ${emp.employeeName} tried to check in on a device already used today by ${deviceConflict.name || 'another employee'}.`,
          dateNotification: serverNow,
          branchId: empBranchId,
        });
      } catch (_) {}
      return res.status(409).json({
        status: 409,
        code: 'DEVICE_ALREADY_USED_TODAY',
        message: 'This phone has already been used to record attendance for another employee today. Each employee must use their own device.',
      });
    }

    const attendanceMode = emp.attendanceMode === 'REMOTE_FIELD' ? 'REMOTE_FIELD' : 'BRANCH_STRICT';
    const lat = req.body.lat;
    const lng = req.body.lng;
    const accuracy = req.body.accuracy;
    const qrToken = String(req.body.qrToken || '').trim();

    let checkInMethod = 'SELF_QR_GPS';
    let qrBranchId = empBranchId;
    let geoSnapshot = { lat: Number(lat) || null, lng: Number(lng) || null, accuracy: Number(accuracy) || null, distanceMeters: null };

    if (attendanceMode === 'REMOTE_FIELD') {
      const numLat = Number(lat);
      const numLng = Number(lng);
      const numAcc = accuracy !== undefined && accuracy !== null && accuracy !== '' ? Number(accuracy) : null;
      if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) {
        return res.status(400).json({
          status: 400,
          code: 'GPS_COORDINATES_MISSING',
          message: 'GPS location is required for Remote Field check-in.',
        });
      }
      if (numAcc !== null && Number.isFinite(numAcc) && numAcc > 80) {
        return res.status(400).json({
          status: 400,
          code: 'GPS_ACCURACY_TOO_LOW',
          message: `GPS accuracy is too low (${Math.round(numAcc)}m > 80m). Move outdoors or enable High-Accuracy GPS and retry.`,
        });
      }
      checkInMethod = 'SELF_REMOTE_FIELD';
      qrBranchId = '';
      geoSnapshot = { lat: numLat, lng: numLng, accuracy: numAcc, distanceMeters: null };
    } else {
      const profileDoc = await companyProfileSchema.findOne({});
      const branchCfg = await ensureBranchQrSecret(profileDoc, empBranchId);
      if (!branchCfg) {
        return res.status(400).json({
          status: 400,
          code: 'BRANCH_NOT_FOUND',
          message: `Branch configuration for "${empBranchId}" was not found.`,
        });
      }
      const qrCheck = verifyBranchQrToken(qrToken, branchCfg, serverNow.getTime());
      if (!qrCheck.ok) {
        return res.status(403).json({ status: 403, code: qrCheck.code, message: qrCheck.message });
      }
      const geoCheck = validateGeofence({ lat, lng, accuracy, branchGeo: branchCfg });
      if (!geoCheck.ok) {
        return res.status(403).json({
          status: 403,
          code: geoCheck.code,
          message: geoCheck.message,
          details: geoCheck,
        });
      }
      checkInMethod = 'SELF_QR_GPS';
      qrBranchId = branchCfg.branchId;
      geoSnapshot = {
        lat: Number(lat),
        lng: Number(lng),
        accuracy: geoCheck.accuracy,
        distanceMeters: geoCheck.distanceMeters,
      };
    }

    const record = await employeeAttendanceShema.create({
      id: empIdStr,
      name: emp.employeeName,
      timeIn: serverNow,
      timeOut: null,
      observation: 'P',
      daysWN: computeDaysWN('P'),
      note: String(req.body.note || '').trim(),
      branchId: empBranchId,
      attendanceDate: dateKey,
      checkInMethod,
      checkInGeo: geoSnapshot,
      qrBranchId,
      deviceId,
      checkOutReminderSentAt: null,
    });

    return res.status(200).json({
      status: 200,
      message: 'Check-In recorded successfully.',
      data: record,
      serverTimeIso: serverNow.toISOString(),
      lubumbashiDate: dateKey,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/self-attendance/check-out").post(async (req, res, next) => {
  try {
    // Server Time Only (Africa/Lubumbashi UTC+2)
    const serverNow = new Date();
    const { dateKey, startUtc, endUtc } = getLubumbashiDayBounds(serverNow);

    const emp = await resolveEmployeeForUser(req.user, employeeSchema);
    if (!emp) {
      return res.status(400).json({ status: 400, code: 'NO_LINKED_EMPLOYEE', message: 'Your user account is not linked to an Employee record.' });
    }
    if (!isActiveEmployee(emp)) {
      return res.status(403).json({ status: 403, code: 'EMPLOYEE_INACTIVE', message: `Self-service check-out is blocked because your status is "${emp.status || 'INACTIVE'}".` });
    }
    if (isFactoryEmployee(emp)) {
      return res.status(403).json({ status: 403, code: 'FACTORY_EXCLUDED', message: 'Factory department attendance is tracked via Block Production.' });
    }

    const deviceId = String(req.body.deviceId || req.headers['x-device-id'] || '').trim();
    if (!deviceId || deviceId.length < 6) {
      return res.status(400).json({ status: 400, code: 'DEVICE_ID_REQUIRED', message: 'A valid device identifier is required for check-out.' });
    }

    const empIdStr = String(emp._id);
    const empBranchId = emp.branchId && emp.branchId !== 'ALL' ? emp.branchId : 'HQ';

    const todayRecord = await employeeAttendanceShema.findOne({
      id: empIdStr,
      $or: [
        { attendanceDate: dateKey },
        { timeIn: { $gte: startUtc, $lt: endUtc } },
      ],
    });
    if (!todayRecord) {
      return res.status(400).json({
        status: 400,
        code: 'NOT_CHECKED_IN',
        message: 'You have not checked in today yet.',
      });
    }
    if (todayRecord.timeOut) {
      return res.status(409).json({
        status: 409,
        code: 'ALREADY_CHECKED_OUT',
        message: 'You have already checked out today.',
        data: todayRecord,
      });
    }

    const deviceConflict = await employeeAttendanceShema.findOne({
      deviceId,
      id: { $ne: empIdStr },
      $or: [
        { attendanceDate: dateKey },
        { timeIn: { $gte: startUtc, $lt: endUtc } },
      ],
    }).lean();
    if (deviceConflict) {
      return res.status(409).json({
        status: 409,
        code: 'DEVICE_ALREADY_USED_TODAY',
        message: 'This phone has already been used for another employee today.',
      });
    }

    const attendanceMode = emp.attendanceMode === 'REMOTE_FIELD' ? 'REMOTE_FIELD' : 'BRANCH_STRICT';
    const lat = req.body.lat;
    const lng = req.body.lng;
    const accuracy = req.body.accuracy;
    const qrToken = String(req.body.qrToken || '').trim();

    let checkOutMethod = 'SELF_QR_GPS';
    let geoSnapshot = { lat: Number(lat) || null, lng: Number(lng) || null, accuracy: Number(accuracy) || null, distanceMeters: null };

    if (attendanceMode === 'REMOTE_FIELD') {
      const numLat = Number(lat);
      const numLng = Number(lng);
      const numAcc = accuracy !== undefined && accuracy !== null && accuracy !== '' ? Number(accuracy) : null;
      if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) {
        return res.status(400).json({ status: 400, code: 'GPS_COORDINATES_MISSING', message: 'GPS location is required for Remote Field check-out.' });
      }
      if (numAcc !== null && Number.isFinite(numAcc) && numAcc > 80) {
        return res.status(400).json({ status: 400, code: 'GPS_ACCURACY_TOO_LOW', message: `GPS accuracy is too low (${Math.round(numAcc)}m > 80m). Retry with High-Accuracy GPS.` });
      }
      checkOutMethod = 'SELF_REMOTE_FIELD';
      geoSnapshot = { lat: numLat, lng: numLng, accuracy: numAcc, distanceMeters: null };
    } else {
      const profileDoc = await companyProfileSchema.findOne({});
      const branchCfg = await ensureBranchQrSecret(profileDoc, empBranchId);
      if (!branchCfg) {
        return res.status(400).json({ status: 400, code: 'BRANCH_NOT_FOUND', message: `Branch configuration for "${empBranchId}" was not found.` });
      }
      const qrCheck = verifyBranchQrToken(qrToken, branchCfg, serverNow.getTime());
      if (!qrCheck.ok) {
        return res.status(403).json({ status: 403, code: qrCheck.code, message: qrCheck.message });
      }
      const geoCheck = validateGeofence({ lat, lng, accuracy, branchGeo: branchCfg });
      if (!geoCheck.ok) {
        return res.status(403).json({ status: 403, code: geoCheck.code, message: geoCheck.message, details: geoCheck });
      }
      checkOutMethod = 'SELF_QR_GPS';
      geoSnapshot = {
        lat: Number(lat),
        lng: Number(lng),
        accuracy: geoCheck.accuracy,
        distanceMeters: geoCheck.distanceMeters,
      };
    }

    todayRecord.timeOut = serverNow;
    todayRecord.checkOutMethod = checkOutMethod;
    todayRecord.checkOutGeo = geoSnapshot;
    if (!todayRecord.deviceId) todayRecord.deviceId = deviceId;
    if (req.body.note && String(req.body.note).trim()) {
      todayRecord.note = todayRecord.note
        ? `${todayRecord.note} | Out: ${String(req.body.note).trim()}`
        : String(req.body.note).trim();
    }
    await todayRecord.save();

    return res.status(200).json({
      status: 200,
      message: 'Check-Out recorded successfully.',
      data: todayRecord,
      serverTimeIso: serverNow.toISOString(),
      lubumbashiDate: dateKey,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/self-attendance/trigger-checkout-reminders").post(requireCEOOrAdmin, async (req, res, next) => {
  try {
    const { runCheckOutReminderSweep } = require("../services/attendanceReminderService");
    const dryRun = Boolean(req.body?.dryRun);
    const result = await runCheckOutReminderSweep({ dryRun });
    return res.status(200).json({
      status: 200,
      message: dryRun
        ? `Dry run complete: ${result.sent} employee(s) eligible for check-out reminder.`
        : `Check-out reminder sweep finished: ${result.sent} sent, ${result.skipped} skipped, ${result.failed} failed.`,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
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
