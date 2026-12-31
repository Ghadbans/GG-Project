const express = require("express");
const Route = express.Router();
const deliveryNoteSchema = require("../model/deliveryNoteSchema");
const { isValidObjectId, toSafeObjectId, cleanParamString } = require("../utils/objectIdUtils");
const { unlockDeliveryNoteSourceIfOrphaned } = require("../utils/conversionUnlockUtils");
const { buildSearchDateConditions, buildColumnFilterCondition } = require("../utils/queryFilterUtils");

function branchFilter(req) {
  const { branchId } = req.query;
  if (!branchId || branchId === "ALL") return {};
  if (branchId === "HQ") {
    return {
      $or: [
        { branchId: "HQ" },
        { branchId: { $exists: false } },
        { branchId: null },
        { branchId: "" }
      ]
    };
  }
  return { branchId };
}

Route.route("/deliveryNote").get(async (req, res, next) => {
  try {
    const filter = branchFilter(req);
    const cleanRefId = cleanParamString(req.query.referenceId);
    if (cleanRefId) {
      filter["reference._id"] = cleanRefId;
    }
    const result = await deliveryNoteSchema
      .find(filter)
      .sort({ deliveryNumber: -1, _id: -1 })
      .lean();
    res.json({ data: result, message: "Data successfully fetched!", status: 200 });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-last-saved-deliveryNote").get(async (req, res, next) => {
  try {
    const filter = branchFilter(req);
    const last = await deliveryNoteSchema
      .findOne(filter, { deliveryNumber: 1 })
      .sort({ deliveryNumber: -1 })
      .lean();
    res.json({
      deliveryNumber: last ? Number(last.deliveryNumber || 0) : 0,
      data: last || null
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/deliveryNote-Information").get(async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 100,
      search = "",
      status = "ALL",
      branchId
    } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10) || 100));
    const skip = (pageNum - 1) * limitNum;

    const baseQuery = branchFilter({ query: { branchId } });
    const andConditions = [];
    if (Object.keys(baseQuery).length > 0) {
      andConditions.push(baseQuery);
    }

    if (status && status !== "ALL") {
      const escapedStatus = String(status).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      andConditions.push({ status: new RegExp("^" + escapedStatus + "$", "i") });
    }

    if (search && String(search).trim()) {
      const trimmed = String(search).trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rgx = new RegExp(escaped, "i");
      const numClean = trimmed.replace(/^DN[-_\s]*/i, "");
      const searchNum =
        !isNaN(Number(numClean)) && numClean !== "" ? Number(numClean) : null;

      const searchOr = [
        ...(searchNum !== null ? [{ deliveryNumber: searchNum }] : []),
        { deliveryName: rgx },
        { reason: rgx },
        { "reference.referenceName": rgx },
        { "reference.referenceNumber": rgx },
        { "reference.subject": rgx },
        { "customerName.customerName": rgx },
        { driverName: rgx },
        { vehicleNumber: rgx },
        { deliveryAddress: rgx },
        { description: rgx },
        { status: rgx },
        { "itemsQtyArray.itemName.itemName": rgx },
        { "itemsQtyArray.itemDescription": rgx },
        ...buildSearchDateConditions(["deliveryDate", "createdAt"], trimmed)
      ];
      andConditions.push({ $or: searchOr });
    }

    if (req.query.filterField) {
      const colCond = buildColumnFilterCondition({
        filterField: req.query.filterField,
        filterOperator: req.query.filterOperator,
        filterValue: req.query.filterValue,
        fieldMap: {
          deliveryName: "deliveryName",
          deliveryNumber: "deliveryNumber",
          deliveryDate: "deliveryDate",
          date: "deliveryDate",
          customer: "customerName.customerName",
          customerName: "customerName.customerName",
          driverName: "driverName",
          vehicleNumber: "vehicleNumber",
          status: "status",
          reason: "reason",
          description: "description"
        },
        dateFields: ["deliveryDate", "date"],
        numericFields: ["deliveryNumber"]
      });
      if (colCond) andConditions.push(colCond);
    }

    const finalQuery =
      andConditions.length === 0
        ? {}
        : andConditions.length === 1
        ? andConditions[0]
        : { $and: andConditions };

    const [totalItem, itemI, allCount, dispatchedCount, deliveredCount, cancelledCount] =
      await Promise.all([
        deliveryNoteSchema.countDocuments(finalQuery),
        deliveryNoteSchema
          .find(finalQuery)
          .sort({ deliveryNumber: -1, _id: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        deliveryNoteSchema.countDocuments(baseQuery),
        deliveryNoteSchema.countDocuments(
          Object.keys(baseQuery).length > 0
            ? { $and: [baseQuery, { status: /^dispatched$/i }] }
            : { status: /^dispatched$/i }
        ),
        deliveryNoteSchema.countDocuments(
          Object.keys(baseQuery).length > 0
            ? { $and: [baseQuery, { status: /^delivered$/i }] }
            : { status: /^delivered$/i }
        ),
        deliveryNoteSchema.countDocuments(
          Object.keys(baseQuery).length > 0
            ? { $and: [baseQuery, { status: /^cancelled$/i }] }
            : { status: /^cancelled$/i }
        )
      ]);

    res.json({
      itemI,
      currentPage: pageNum,
      totalPages: Math.max(1, Math.ceil(totalItem / limitNum)),
      totalItem,
      statusCounts: {
        all: allCount,
        dispatched: dispatchedCount,
        delivered: deliveredCount,
        cancelled: cancelledCount
      }
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-deliveryNote/:id").get(async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Delivery Note ID." });
    }
    const result = await deliveryNoteSchema.findById(req.params.id).lean();
    if (!result) {
      return res.status(404).json({ message: "Delivery Note not found." });
    }
    res.json({ data: result, message: "Data successfully retrieved.", status: 200 });
  } catch (err) {
    return next(err);
  }
});

async function validateDeliveryNoteOverDelivery({ reference, itemsQtyArray, excludeDnId = null, status = '' }) {
  if (String(status || '').trim().toLowerCase() === 'cancelled') {
    return { ok: true };
  }
  if (!Array.isArray(itemsQtyArray) || itemsQtyArray.length === 0) {
    return { ok: false, message: 'Delivery Note must include at least one item.' };
  }
  for (const ln of itemsQtyArray) {
    const qty = Number(ln?.deliverQty ?? ln?.newItemOut ?? 0);
    if (!Number.isFinite(qty) || qty < 0) {
      return { ok: false, message: 'Delivery quantity must be non-negative.' };
    }
  }
  const refId = reference && typeof reference === 'object' ? String(reference._id || '').trim() : '';
  if (!refId || !isValidObjectId(refId)) {
    return { ok: true };
  }
  const refFilter = {
    'reference._id': { $in: [refId, toSafeObjectId(refId)].filter(Boolean) },
    status: { $nin: ['Cancelled', 'cancelled', 'Void', 'Voided'] }
  };
  if (excludeDnId && isValidObjectId(excludeDnId)) {
    refFilter._id = { $ne: toSafeObjectId(excludeDnId) };
  }
  const priorNotes = await deliveryNoteSchema.find(refFilter).select('itemsQtyArray').lean();
  const priorByKey = new Map();
  const lineKey = (ln) => {
    const id = ln?.itemName && typeof ln.itemName === 'object' ? String(ln.itemName._id || '').trim() : '';
    if (id) return `id:${id}`;
    return `desc:${String(ln?.itemDescription || ln?.itemName || '').trim().toUpperCase()}`;
  };
  for (const dn of (priorNotes || [])) {
    for (const ln of (dn.itemsQtyArray || [])) {
      const k = lineKey(ln);
      priorByKey.set(k, (priorByKey.get(k) || 0) + (Number(ln?.deliverQty ?? ln?.newItemOut ?? 0) || 0));
    }
  }
  for (const ln of itemsQtyArray) {
    const ordered = Number(ln?.orderedQty ?? ln?.itemQty ?? 0);
    if (!(ordered > 0)) continue;
    const delivering = Number(ln?.deliverQty ?? ln?.newItemOut ?? 0) || 0;
    if (delivering <= 0) continue;
    const k = lineKey(ln);
    const prior = priorByKey.get(k) || 0;
    if (prior + delivering > ordered + 0.0001) {
      const remainingAllowed = Math.max(0, Math.round((ordered - prior) * 100) / 100);
      const label = (ln?.itemName && ln.itemName.itemName) || ln?.itemDescription || 'item';
      return {
        ok: false,
        code: 'OVER_DELIVERY',
        message: `Over-delivery blocked for "${label}": trying to deliver ${delivering}, but only ${remainingAllowed} remaining out of ${ordered} ordered.`
      };
    }
  }
  return { ok: true };
}

Route.route("/create-deliveryNote").post(async (req, res, next) => {
  try {
    const dnCheck = await validateDeliveryNoteOverDelivery({
      reference: req.body.reference,
      itemsQtyArray: req.body.itemsQtyArray,
      status: req.body.status
    });
    if (!dnCheck.ok) {
      return res.status(400).json({ code: dnCheck.code || 'INVALID_DELIVERY_NOTE', message: dnCheck.message });
    }

    const branchId = req.body.branchId || req.query.branchId || "HQ";
    const matchStage =
      branchId === "HQ"
        ? {
            $or: [
              { branchId: "HQ" },
              { branchId: { $exists: false } },
              { branchId: null },
              { branchId: "" }
            ]
          }
        : { branchId };

    const aggResult = await deliveryNoteSchema.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: "$deliveryNumber" } } }
    ]);
    const maxNum = aggResult.length > 0 ? Number(aggResult[0].maxNum || 0) : 0;
    const requestedNum = Number(req.body.deliveryNumber || 0);
    const finalNumber = requestedNum > maxNum ? requestedNum : maxNum + 1;
    const deliveryName = "DN-" + String(finalNumber).padStart(6, "0");

    const payload = {
      ...req.body,
      deliveryNumber: finalNumber,
      deliveryName,
      branchId
    };
    delete payload._id;

    const result = await deliveryNoteSchema.create(payload);
    res.json({ data: result, message: "Data successfully added.", status: 200 });
  } catch (err) {
    return next(err);
  }
});

Route.route("/update-deliveryNote/:id").put(async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Delivery Note ID." });
    }
    const existingDn = await deliveryNoteSchema.findById(req.params.id).lean();
    if (req.body.itemsQtyArray !== undefined) {
      const dnCheck = await validateDeliveryNoteOverDelivery({
        reference: req.body.reference || existingDn?.reference,
        itemsQtyArray: req.body.itemsQtyArray,
        excludeDnId: req.params.id,
        status: req.body.status || existingDn?.status
      });
      if (!dnCheck.ok) {
        return res.status(400).json({ code: dnCheck.code || 'INVALID_DELIVERY_NOTE', message: dnCheck.message });
      }
    }
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.__v;
    if (updatePayload.deliveryNumber !== undefined && updatePayload.deliveryNumber !== null && updatePayload.deliveryNumber !== '') {
      const num = Number(updatePayload.deliveryNumber);
      if (!isNaN(num) && num > 0) {
        updatePayload.deliveryNumber = num;
        updatePayload.deliveryName = 'DN-' + String(num).padStart(6, '0');
      }
    }
    const result = await deliveryNoteSchema.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    res.json({ data: result, msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-deliveryNote/:id").delete(async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Delivery Note ID." });
    }
    const dnDoc = await deliveryNoteSchema.findById(req.params.id).lean();
    await deliveryNoteSchema.findByIdAndDelete(req.params.id);
    // Rule 187: Unlock source Purchase / Project / Invoice if locked by this Delivery Note
    await unlockDeliveryNoteSourceIfOrphaned(dnDoc);
    res.json({ msg: "Data successfully deleted." });
  } catch (err) {
    return next(err);
  }
});

module.exports = Route;
