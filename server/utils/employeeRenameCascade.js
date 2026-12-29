/**
 * employeeRenameCascade.js (Rule 221)
 *
 * Cascades an employee name update across ALL MongoDB collections that store
 * employee/technician/driver/operator/cashier names as strings or subdocuments.
 * Supports both live execution (on PUT /endpoint/update-employee/:id) and
 * --dry-run inspection for one-time historical cleanup scripts.
 */
const maintenanceSchema = require("../model/maintenanceSchema");
const expenseSchema = require("../model/ExpenseSchema");
const payRollSchema = require("../model/payRollSchema");
const employeeAttendanceSchema = require("../model/employeeAttendanceSchema");
const planingSchema = require("../model/planingSchema");
const itemOutSchema = require("../model/itemOutSchema");
const itemReturnSchema = require("../model/itemReturnSchema");
const technicianDailyReportSchema = require("../model/technicianDailyReportSchema");
const inspectionReportSchema = require("../model/inspectionReportSchema");
const deliveryNoteSchema = require("../model/deliveryNoteSchema");
const posTerminalSchema = require("../model/posTerminalSchema");
const posSchema = require("../model/posSchema");
const blockProductionSchema = require("../model/blockProductionSchema");
const blockMixerSchema = require("../model/blockMixerSchema");
const employeeUserSchema = require("../model/employeeUserSchema");
const grantAccessSchema = require("../model/grantAccessSchema");
const imageSchema = require("../model/imageSchema");
const { invalidateUserAuthCache } = require("../Middleware/auth");

function escapeRegex(str) {
  return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildExactNameRegex(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return null;
  return new RegExp(`^\\s*${escapeRegex(trimmed)}\\s*$`, "i");
}

async function runOp(model, label, filter, update, options, dryRun) {
  if (!filter || Object.keys(filter).length === 0) {
    return { label, matched: 0, modified: 0 };
  }
  if (dryRun) {
    const matched = await model.countDocuments(filter);
    return { label, matched, modified: 0 };
  }
  const res = await model.updateMany(filter, update, options || {});
  return {
    label,
    matched: res?.matchedCount ?? res?.n ?? 0,
    modified: res?.modifiedCount ?? res?.nModified ?? 0,
  };
}

/**
 * Cascade an employee rename across all linked collections.
 * @param {Object} params
 * @param {string} [params.employeeId] - Employee _id string (optional for string-only retroactive fixes)
 * @param {string} [params.oldName] - Previous employee name string
 * @param {string} params.newName - New employee name string
 * @param {boolean} [params.dryRun=false] - If true, only counts matching documents without mutating
 */
async function cascadeEmployeeRename({ employeeId = "", oldName = "", newName = "", dryRun = false }) {
  const cleanNew = String(newName || "").trim();
  const cleanOld = String(oldName || "").trim();
  const idStr = employeeId ? String(employeeId).trim() : "";

  if (!cleanNew) {
    return { updatedTotal: 0, matchedTotal: 0, details: [] };
  }

  const oldNameRegex = cleanOld && cleanOld.toLowerCase() !== cleanNew.toLowerCase()
    ? buildExactNameRegex(cleanOld)
    : null;

  const ops = [];

  // 1. Maintenance (technicianAssign string)
  if (oldNameRegex) {
    ops.push(runOp(
      maintenanceSchema,
      "maintenance.technicianAssign",
      { technicianAssign: oldNameRegex },
      { $set: { technicianAssign: cleanNew } },
      null,
      dryRun
    ));
  }

  // 2. Daily Expenses (employeeName array elements: idRow + employee)
  const expOr = [];
  const expElemOr = [];
  if (idStr) {
    expOr.push({ "employeeName.idRow": idStr });
    expElemOr.push({ "elem.idRow": idStr });
  }
  if (oldNameRegex) {
    expOr.push({ "employeeName.employee": oldNameRegex });
    expElemOr.push({ "elem.employee": oldNameRegex });
  }
  if (expOr.length > 0) {
    ops.push(runOp(
      expenseSchema,
      "expenses.employeeName[].employee",
      expOr.length === 1 ? expOr[0] : { $or: expOr },
      { $set: { "employeeName.$[elem].employee": cleanNew } },
      { arrayFilters: [expElemOr.length === 1 ? expElemOr[0] : { $or: expElemOr }] },
      dryRun
    ));
  }
  if (oldNameRegex) {
    ops.push(runOp(
      expenseSchema,
      "expenses.accountNameInfo.name",
      { "accountNameInfo.name": oldNameRegex },
      { $set: { "accountNameInfo.name": cleanNew } },
      null,
      dryRun
    ));
  }

  // 3. PayRoll (employeeName.id + employeeName.name)
  const prOr = [];
  if (idStr) prOr.push({ "employeeName.id": idStr });
  if (oldNameRegex) prOr.push({ "employeeName.name": oldNameRegex });
  if (prOr.length > 0) {
    ops.push(runOp(
      payRollSchema,
      "payRoll.employeeName.name",
      prOr.length === 1 ? prOr[0] : { $or: prOr },
      { $set: { "employeeName.name": cleanNew } },
      null,
      dryRun
    ));
  }

  // 4. Employee Attendance (id + name)
  const attOr = [];
  if (idStr) attOr.push({ id: idStr });
  if (oldNameRegex) attOr.push({ name: oldNameRegex });
  if (attOr.length > 0) {
    ops.push(runOp(
      employeeAttendanceSchema,
      "employeeAttendance.name",
      attOr.length === 1 ? attOr[0] : { $or: attOr },
      { $set: { name: cleanNew } },
      null,
      dryRun
    ));
  }

  // 5. Employee Planning (employeeID + employeeName)
  const planOr = [];
  if (idStr) planOr.push({ employeeID: idStr });
  if (oldNameRegex) planOr.push({ employeeName: oldNameRegex });
  if (planOr.length > 0) {
    ops.push(runOp(
      planingSchema,
      "planing.employeeName",
      planOr.length === 1 ? planOr[0] : { $or: planOr },
      { $set: { employeeName: cleanNew } },
      null,
      dryRun
    ));
  }

  // 6. Item Out (reference._id + reference.referenceName)
  const outOr = [];
  if (idStr) outOr.push({ "reference._id": idStr });
  if (oldNameRegex) outOr.push({ "reference.referenceName": oldNameRegex });
  if (outOr.length > 0) {
    ops.push(runOp(
      itemOutSchema,
      "itemOut.reference.referenceName",
      outOr.length === 1 ? outOr[0] : { $or: outOr },
      { $set: { "reference.referenceName": cleanNew } },
      null,
      dryRun
    ));
  }

  // 7. Item Return (reference._id + reference.referenceName)
  const retOr = [];
  if (idStr) retOr.push({ "reference._id": idStr });
  if (oldNameRegex) retOr.push({ "reference.referenceName": oldNameRegex });
  if (retOr.length > 0) {
    ops.push(runOp(
      itemReturnSchema,
      "itemReturn.reference.referenceName",
      retOr.length === 1 ? retOr[0] : { $or: retOr },
      { $set: { "reference.referenceName": cleanNew } },
      null,
      dryRun
    ));
  }

  // 8. Technician Daily Reports (technicianId + technicianName + createdBy)
  const tdrOr = [];
  if (idStr) tdrOr.push({ technicianId: idStr });
  if (oldNameRegex) tdrOr.push({ technicianName: oldNameRegex });
  if (tdrOr.length > 0) {
    ops.push(runOp(
      technicianDailyReportSchema,
      "technicianDailyReports.technicianName",
      tdrOr.length === 1 ? tdrOr[0] : { $or: tdrOr },
      { $set: { technicianName: cleanNew } },
      null,
      dryRun
    ));
  }
  if (oldNameRegex) {
    ops.push(runOp(
      technicianDailyReportSchema,
      "technicianDailyReports.createdBy",
      { createdBy: oldNameRegex },
      { $set: { createdBy: cleanNew } },
      null,
      dryRun
    ));
  }

  // 9. Inspection Reports (preparedBy + createdBy)
  if (oldNameRegex) {
    ops.push(runOp(
      inspectionReportSchema,
      "inspectionReports.preparedBy",
      { preparedBy: oldNameRegex },
      { $set: { preparedBy: cleanNew } },
      null,
      dryRun
    ));
    ops.push(runOp(
      inspectionReportSchema,
      "inspectionReports.createdBy",
      { createdBy: oldNameRegex },
      { $set: { createdBy: cleanNew } },
      null,
      dryRun
    ));
  }

  // 10. Delivery Notes (driverName)
  if (oldNameRegex) {
    ops.push(runOp(
      deliveryNoteSchema,
      "deliveryNotes.driverName",
      { driverName: oldNameRegex },
      { $set: { driverName: cleanNew } },
      null,
      dryRun
    ));
  }

  // 11. POS Terminals & POS Sales (cashierName)
  const posTermOr = [];
  if (idStr) posTermOr.push({ cashierId: idStr });
  if (oldNameRegex) posTermOr.push({ cashierName: oldNameRegex });
  if (posTermOr.length > 0) {
    ops.push(runOp(
      posTerminalSchema,
      "posTerminals.cashierName",
      posTermOr.length === 1 ? posTermOr[0] : { $or: posTermOr },
      { $set: { cashierName: cleanNew } },
      null,
      dryRun
    ));
  }
  if (oldNameRegex) {
    ops.push(runOp(
      posSchema,
      "pos.cashierName",
      { cashierName: oldNameRegex },
      { $set: { cashierName: cleanNew } },
      null,
      dryRun
    ));
  }

  // 12. Block Factory Production & Mixer (operatorName / workerName)
  if (oldNameRegex) {
    ops.push(runOp(
      blockProductionSchema,
      "blockProduction.operatorName",
      { operatorName: oldNameRegex },
      { $set: { operatorName: cleanNew } },
      null,
      dryRun
    ));
    ops.push(runOp(
      blockMixerSchema,
      "blockMixer.workerName",
      { workerName: oldNameRegex },
      { $set: { workerName: cleanNew } },
      null,
      dryRun
    ));
  }

  // 13. Employee User Accounts (employeeRecordId + employeeName)
  const userOr = [];
  if (idStr) userOr.push({ employeeRecordId: idStr });
  if (oldNameRegex) userOr.push({ employeeName: oldNameRegex });
  if (userOr.length > 0) {
    ops.push(runOp(
      employeeUserSchema,
      "employeeUser.employeeName",
      userOr.length === 1 ? userOr[0] : { $or: userOr },
      { $set: { employeeName: cleanNew } },
      null,
      dryRun
    ));
  }

  // 14. Grant Access & Images (employeeName)
  if (oldNameRegex) {
    ops.push(runOp(
      grantAccessSchema,
      "grantAccess.employeeName",
      { employeeName: oldNameRegex },
      { $set: { employeeName: cleanNew } },
      null,
      dryRun
    ));
    ops.push(runOp(
      imageSchema,
      "image.employeeName",
      { employeeName: oldNameRegex },
      { $set: { employeeName: cleanNew } },
      null,
      dryRun
    ));
  }

  const details = await Promise.all(ops);

  // Invalidate cached user auth records if employeeUser was modified
  const userOp = details.find((d) => d.label === "employeeUser.employeeName");
  if (!dryRun && userOp && userOp.modified > 0 && typeof invalidateUserAuthCache === "function") {
    try {
      invalidateUserAuthCache();
    } catch (_) {}
  }

  const matchedTotal = details.reduce((sum, d) => sum + (d.matched || 0), 0);
  const updatedTotal = details.reduce((sum, d) => sum + (d.modified || 0), 0);

  return { matchedTotal, updatedTotal, details };
}

module.exports = {
  cascadeEmployeeRename,
  buildExactNameRegex,
};
