const express = require("express");
const Route = express.Router();

function branchFilter(req) {
  const { branchId } = req.query;
  return branchId && branchId !== 'ALL' ? { branchId } : {};
}
const { authenticate } = require("../Middleware/auth");
const { isValidObjectId, toSafeObjectId, cleanParamString } = require("../utils/objectIdUtils");
const { allocateNextProjectNumber } = require("../utils/projectNumberUtils");
const { unlockQuotationIfOrphaned } = require("../utils/conversionUnlockUtils");
const { buildCustomerFilter, applyCustomerFilter } = require("../utils/customerFilterUtils");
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

Route.route("/projects", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
      if (req.query.customerId) {
        const custFilter = await buildCustomerFilter(req.query.customerId);
        applyCustomerFilter(filter, custFilter);
      }
      const result = await projectSchema.find(filter).sort({ _id: -1 }).lean();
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

Route.route("/get-last-saved-project").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await projectSchema.findOne(query).sort({ _id: -1 }).exec();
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

function sanitizeAssignedTechnicians(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const result = [];
  for (const item of rawList) {
    if (!item) continue;
    let employeeId = '';
    let employeeName = '';
    if (typeof item === 'string') {
      employeeName = item.trim();
    } else if (typeof item === 'object') {
      employeeId = String(item.employeeId || item._id || item.id || '').trim();
      employeeName = String(item.employeeName || item.name || '').trim();
    }
    if (!employeeId && !employeeName) continue;
    const dedupeKey = employeeId ? `id:${employeeId}` : `name:${employeeName.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    result.push({ employeeId, employeeName });
  }
  return result;
}

// Create projects
Route.route("/create-projects").post(async (req, res, next) => {
   const { customerName, projectName, status, phase, description, startDate, visitDate, projectNumber, Create, budget, ReferenceName, ReferenceName2 } = req.body;
   if (!isValidCustomer(customerName)) {
     return res.status(400).json({ message: "Customer Name is required." });
   }
   try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const tenantId = req.tenantId || req.user?.tenantId;

    const createPayload = {
      customerName, projectName, status, phase, description, startDate, visitDate,
      Create, branchId
    };
    if (budget !== undefined && budget !== null && budget !== '') createPayload.budget = Number(budget) || 0;
    if (ReferenceName !== undefined) createPayload.ReferenceName = cleanParamString(ReferenceName);
    if (ReferenceName2 !== undefined) createPayload.ReferenceName2 = cleanParamString(ReferenceName2);
    if (req.body.includeLetter !== undefined) createPayload.includeLetter = Boolean(req.body.includeLetter);
    if (req.body.attachedLetter !== undefined) createPayload.attachedLetter = typeof req.body.attachedLetter === 'string' ? req.body.attachedLetter.trim() : '';
    if (req.body.assignedTechnicians !== undefined) {
      createPayload.assignedTechnicians = sanitizeAssignedTechnicians(req.body.assignedTechnicians);
    }

    // Rule 237: Atomic projectNumber allocation with E11000 retry loop so concurrent creations can never collide
    let result = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const finalNumber = await allocateNextProjectNumber(projectSchema, {
        tenantId,
        branchId,
        requestedNumber: attempt === 0 ? projectNumber : undefined,
      });
      try {
        result = await projectSchema.create({ ...createPayload, projectNumber: finalNumber });
        break;
      } catch (createErr) {
        if (createErr && createErr.code === 11000) {
          const dupKeys = Object.keys(createErr.keyPattern || {});
          const isProjectNumDup =
            dupKeys.includes('projectNumber') || String(createErr.message || '').includes('projectNumber');
          if (isProjectNumDup && attempt < 4) {
            lastErr = createErr;
            continue;
          }
          return res.status(409).json({
            code: 'DUPLICATE_PROJECT_KEY',
            message: dupKeys.includes('projectName')
              ? `A project named "${projectName}" already exists in this branch.`
              : 'Duplicate project number conflict. Please retry.',
          });
        }
        throw createErr;
      }
    }
    if (!result && lastErr) throw lastErr;
    if (result && result._id) {
      const { dispatchErpWebhook } = require('../utils/webhookDispatcher');
      dispatchErpWebhook('project.created', {
        id: String(result._id),
        projectNumber: result.projectNumber,
        projectName: result.projectName,
        status: result.status,
        customerName: typeof result.customerName === 'string'
          ? result.customerName
          : (result.customerName?.Customer || result.customerName?.customerName || ''),
        branchId: result.branchId || 'HQ',
        actorAgentId: req.actorAgentId || null,
      }, { tenantId: req.tenantId, branchId: result.branchId || 'HQ' });
    }
    res.json({ data: result, message: "Data successfully added.", status: 200 });
   } catch (err) {
     return next(err);
   }
});

Route.route("/get-projects/:id").get(async (req, res, next) => {
  await projectSchema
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

Route.route("/update-projects/:id").put(async (req, res, next) => {
  const id = req.params.id;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid Project ID." });
  }
  const updatePayload = { ...req.body };
  delete updatePayload._id;
  delete updatePayload.__v;
  delete updatePayload.tenantId;
  // Rule 235: Never let an Axios-injected default branchId overwrite an existing project's branchId
  // and cause E11000 duplicate key collision on (tenantId, branchId, projectNumber).
  delete updatePayload.branchId;

  if ('customerName' in updatePayload && !isValidCustomer(updatePayload.customerName)) {
    delete updatePayload.customerName;
  }
  if ('assignedTechnicians' in updatePayload) {
    updatePayload.assignedTechnicians = sanitizeAssignedTechnicians(updatePayload.assignedTechnicians);
  }

  try {
    const existingProj = await projectSchema.findById(id).select('projectNumber branchId').lean();
    if (!existingProj) {
      return res.status(404).json({ message: "Project not found." });
    }

    if ('projectNumber' in updatePayload) {
      const incomingNum = Number(updatePayload.projectNumber);
      if (!Number.isFinite(incomingNum) || incomingNum <= 0 || incomingNum === Number(existingProj.projectNumber)) {
        // Unchanged or invalid number — do not needlessly mutate the unique-indexed field
        delete updatePayload.projectNumber;
      } else {
        updatePayload.projectNumber = incomingNum;
        const dupProj = await projectSchema
          .findOne({
            _id: { $ne: id },
            branchId: existingProj.branchId || 'HQ',
            projectNumber: incomingNum,
          })
          .select('_id projectNumber projectName')
          .lean();
        if (dupProj) {
          return res.status(409).json({
            code: 'DUPLICATE_PROJECT_NUMBER',
            message: `Project number P-${String(incomingNum).padStart(6, '0')} is already in use in branch ${existingProj.branchId || 'HQ'}.`,
          });
        }
      }
    }

    const { projectName, status, description } = updatePayload;
    const result = await projectSchema.findByIdAndUpdate(id, {
      $set: updatePayload,
    }, { new: true });
    
    const purchaseUpdateSet = {};
    if (projectName !== undefined) purchaseUpdateSet['projectName.projectName'] = projectName;
    if (status !== undefined) purchaseUpdateSet['statusInfo'] = status;
    if (description !== undefined) purchaseUpdateSet['description'] = description;

    // Rule 246: Match linked Purchase Requests by canonical `projectId` OR legacy `projectName._id`,
    // and auto-complete non-Invoiced Purchase Requests when a Project transitions to Completed.
    const safeProjObjId = toSafeObjectId(id);
    const purProjectMatch = safeProjObjId
      ? { $or: [{ projectId: safeProjObjId }, { 'projectName._id': id }] }
      : { 'projectName._id': id };
    const isCompletingProject = typeof status === 'string' && /^completed$/i.test(status.trim());

    await Promise.all([
      projectName ? itemPurchaseSchema.updateMany({'projectName._id': id},{$set:{'projectName.name':projectName}}) : Promise.resolve(),
      Object.keys(purchaseUpdateSet).length > 0 ? purchaseSchema.updateMany(purProjectMatch, {$set: purchaseUpdateSet}) : Promise.resolve(),
      isCompletingProject
        ? purchaseSchema.updateMany(
            { ...purProjectMatch, status: { $nin: ['Invoiced', 'Completed'] } },
            { $set: { status: 'Completed', statusInfo: status } }
          )
        : Promise.resolve(),
      projectName ? itemOutSchema.updateMany({'reference._id': id},{$set:{'reference.referenceName':projectName}}) : Promise.resolve(),
      projectName ? itemReturnSchema.updateMany({'reference._id': id},{$set:{'reference.referenceName':projectName}}) : Promise.resolve(),
      projectName ? expenseSchema.updateMany({'accountNameInfo._id': id},{$set:{'accountNameInfo.name':projectName}}) : Promise.resolve(),
    ]);

    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (error) {
    if (error && error.code === 11000) {
      const dupField = Object.keys(error.keyPattern || {}).join(', ');
      return res.status(409).json({
        code: 'DUPLICATE_PROJECT_KEY',
        message: `Duplicate project value (${dupField || 'projectNumber/projectName'}). Please choose a unique value.`,
      });
    }
    return next(error);
  }
});

Route.route("/projects/:id/assign-technicians").patch(async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid Project ID." });
    }
    const cleanTechnicians = sanitizeAssignedTechnicians(req.body?.assignedTechnicians);
    const updated = await projectSchema.findByIdAndUpdate(
      id,
      { $set: { assignedTechnicians: cleanTechnicians } },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ success: false, error: "Project not found." });
    }
    return res.json({
      success: true,
      data: updated,
      msg: "Assigned technicians updated successfully."
    });
  } catch (err) {
    return next(err);
  }
});

const handleDeleteProject = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid Project ID." });
    }
    const proj = await projectSchema.findById(id).lean();
    await projectSchema.findByIdAndRemove(id);
    // Rule 187: Unlock source Quotation if no other active converted document remains linked
    await unlockQuotationIfOrphaned([proj && proj.ReferenceName, proj && proj.ReferenceName2], id);
    res.json({
      msg: "Data successfully deleted.",
    });
  } catch (err) {
    return next(err);
  }
};

Route.route("/delete-projects/:id").delete(handleDeleteProject);
Route.route("/delete-project/:id").delete(handleDeleteProject);

Route.route("/remove-projects").delete(async (req, res, next) => {
  return res.status(400).json({ error: "Project ID is required." });
});

Route.route("/project-Information").get(async (req, res) => {
    try {
      const { page = 1, limit = 100, search = '', filterField, filterValue, status, branchId } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const query = branchFilter(req);
      let branchCondition = null;
      if (branchId && branchId !== 'ALL') {
        if (branchId === 'HQ') {
          delete query.branchId;
          branchCondition = { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: { $exists: false } }, { branchId: null }] };
        } else {
          query.branchId = branchId;
        }
      }

      if (status && status !== 'ALL') {
        const escapedStatus = status.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (escapedStatus.toLowerCase() === 'on-going' || escapedStatus.toLowerCase() === 'ongoing') {
          query.status = new RegExp('^(on-going|ongoing)$', 'i');
        } else {
          query.status = new RegExp(`^${escapedStatus}$`, 'i');
        }
      }

      if (search) {
        const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const regex = tokens.length > 1 
          ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
          : new RegExp(tokens[0] || '', 'i');
        const orConditions = [
          { description: regex },
          { projectDescription: regex },
          { projectName: regex },
          { customerName: regex },
          { 'customerName.Customer': regex },
          { 'customerName.customerName': regex },
          { 'customerName.customer': regex },
          { 'customerName.name': regex },
          { 'customerName.companyName': regex },
          { 'customerName.company': regex },
          { 'customerName.customerFullName': regex },
          { 'customerName.clientName': regex },
          { 'customerName.customerEmail': regex },
          { 'customerName.email': regex },
          { 'customerName.customerPhone': regex },
          { 'customerName.phone': regex },
          { 'customerName.billingAddress': regex },
          { 'customerName.address': regex },
          { 'customer.Customer': regex },
          { 'customer.customerName': regex },
          { customer: regex },
          { Customer: regex },
          { ReferenceName: regex },
          { ReferenceName2: regex },
          { status: regex },
          { note: regex },
          { notes: regex },
          { 'phase.phaseName': regex },
          { 'phase.name': regex },
          { 'phase.description': regex },
          { 'assignedTechnicians.employeeName': regex }
        ];

        const numClean = search.trim().replace(/^[Pp](?:[Rr][Jj])?[-_\s]*/, '');
        if (numClean && !isNaN(Number(numClean))) {
          orConditions.push({ projectNumber: Number(numClean) });
        }
        const dateSearchConds = buildSearchDateConditions(['startDate', 'visitDate'], search);
        if (dateSearchConds.length > 0) orConditions.push(...dateSearchConds);

        if (branchCondition) {
          query.$and = [branchCondition, { $or: orConditions }];
        } else if (query.$or) {
          query.$and = [{ $or: query.$or }, { $or: orConditions }];
          delete query.$or;
        } else {
          query.$or = orConditions;
        }
      } else if (branchCondition) {
        query.$or = branchCondition.$or;
      }

      if (filterField) {
        const colCond = buildColumnFilterCondition({
          filterField,
          filterOperator: req.query.filterOperator,
          filterValue,
          fieldMap: {
            projectNumber: 'projectNumber',
            projectName: 'projectName',
            customer: ['customerName.customerName', 'customerName.Customer', 'customerName'],
            customerName: ['customerName.customerName', 'customerName.Customer', 'customerName'],
            description: ['description', 'projectDescription'],
            status: 'status',
            startDate: 'startDate',
            visitDate: 'visitDate',
            date: ['startDate', 'visitDate'],
            budget: 'budget'
          },
          dateFields: ['startDate', 'visitDate', 'date'],
          numericFields: ['projectNumber', 'budget']
        });
        mergeQueryCondition(query, colCond);
      }

      // Live status summary counts for branch
      const countMatch = branchCondition ? { $or: branchCondition.$or } : branchFilter(req);
      const aggCounts = await projectSchema.aggregate([
        { $match: countMatch },
        {
          $group: {
            _id: { $toLower: { $ifNull: ["$status", ""] } },
            count: { $sum: 1 }
          }
        }
      ]);

      const statusCounts = {
        all: 0,
        pending: 0,
        ongoing: 0,
        stopped: 0,
        completed: 0
      };

      aggCounts.forEach(item => {
        const st = (item._id || '').toLowerCase().trim();
        const cnt = item.count || 0;
        statusCounts.all += cnt;
        if (st === 'pending') {
          statusCounts.pending += cnt;
        } else if (st === 'on-going' || st === 'ongoing') {
          statusCounts.ongoing += cnt;
        } else if (st === 'stopped') {
          statusCounts.stopped += cnt;
        } else if (st === 'completed') {
          statusCounts.completed += cnt;
        }
      });

      const itemI = await projectSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
      const totalItem = await projectSchema.countDocuments(query);
      res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)), statusCounts });
    } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = Route;
