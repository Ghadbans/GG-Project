/**
 * Rule 187 (v3.7.91) — Conversion Unlock & Source Document Rollback Utilities
 *
 * When a converted child document (Maintenance, Invoice, Project, Purchase, Delivery Note)
 * is deleted, checks whether any other active converted document remains linked to the
 * source document. If none remains, reverts the source document back to its saved
 * `previousStatus` (defaulting to "Sent" when not previously saved) and clears all
 * conversion lock fields (`ReferenceName` / `ReferenceName2` / `invoicePurchase` /
 * `convertedTo` / `convertedRef` / `previousStatus`).
 */

const estimationSchema = require("../model/estimationSchema");
const invoiceSchema = require("../model/invoiceSchema");
const purchaseSchema = require("../model/purchaseSchema");
const projectSchema = require("../model/projectSchema");
const maintenanceSchema = require("../model/maintenanceSchema");
const deliveryNoteSchema = require("../model/deliveryNoteSchema");
const { isValidObjectId, toSafeObjectId } = require("./objectIdUtils");

function buildIdVariants(id) {
  if (!id) return [];
  const str = String(id).trim();
  if (!str || str === "null" || str === "undefined") return [];
  const variants = [str];
  if (isValidObjectId(str)) {
    const objId = toSafeObjectId(str);
    if (objId) variants.push(objId);
  }
  return variants;
}

function collectValidIds(candidates) {
  const seen = new Set();
  const out = [];
  for (const raw of candidates || []) {
    if (!raw) continue;
    const str = String(raw).trim();
    if (!str || str === "null" || str === "undefined") continue;
    if (isValidObjectId(str) && !seen.has(str)) {
      seen.add(str);
      out.push(str);
    }
  }
  return out;
}

function resolveRevertedStatus(previousStatus, defaultStatus, lockedPattern) {
  const trimmed = String(previousStatus || "").trim();
  if (trimmed && !lockedPattern.test(trimmed)) {
    return trimmed;
  }
  return defaultStatus;
}

/**
 * Unlock Quotation(s) when a converted child (Invoice, Project, Purchase, Maintenance)
 * is deleted, provided no other active converted document remains linked to that Quotation.
 */
async function unlockQuotationIfOrphaned(quotationIds, deletedChildId) {
  const unlocked = [];
  const validQuotationIds = collectValidIds(quotationIds);
  const childVariants = buildIdVariants(deletedChildId);

  const orQuery = [];
  if (validQuotationIds.length > 0) {
    orQuery.push({ _id: { $in: validQuotationIds.map((qid) => toSafeObjectId(qid)).filter(Boolean) } });
  }
  if (childVariants.length > 0) {
    orQuery.push({ ReferenceName: { $in: childVariants } });
    orQuery.push({ convertedRef: { $in: childVariants } });
    orQuery.push({ "Ref._id": { $in: childVariants } });
  }
  if (orQuery.length === 0) return unlocked;

  const candidates = await estimationSchema.find({ $or: orQuery }).lean();
  if (!Array.isArray(candidates) || candidates.length === 0) return unlocked;

  for (const est of candidates) {
    const qVariants = buildIdVariants(est._id);
    if (qVariants.length === 0) continue;

    const [activeInv, activePur, activeProj, activeMaint] = await Promise.all([
      invoiceSchema.findOne({
        ReferenceName: { $in: qVariants },
        status: { $nin: ["Void", "Voided"] }
      }).select("_id").lean(),
      purchaseSchema.findOne({
        ReferenceName: { $in: qVariants }
      }).select("_id").lean(),
      projectSchema.findOne({
        $or: [
          { ReferenceName: { $in: qVariants } },
          { ReferenceName2: { $in: qVariants } }
        ]
      }).select("_id").lean(),
      maintenanceSchema.findOne({
        ReferenceName: { $in: qVariants }
      }).select("_id").lean()
    ]);

    if (activeInv || activePur || activeProj || activeMaint) {
      continue;
    }

    // Rule 246: Forward-pointer check — if Quotation.ReferenceName / convertedRef points to another
    // existing converted Maintenance / Invoice / Purchase / Project (not the deleted child), keep Converted!
    const forwardRefIds = collectValidIds([est.ReferenceName, est.convertedRef]).filter(
      (fid) => !childVariants.some((v) => String(v) === fid)
    );
    if (forwardRefIds.length > 0) {
      const forwardObjIds = forwardRefIds.map((fid) => toSafeObjectId(fid)).filter(Boolean);
      const [fwdMaint, fwdInv, fwdPur, fwdProj] = await Promise.all([
        maintenanceSchema.findOne({ _id: { $in: forwardObjIds } }).select("_id").lean(),
        invoiceSchema.findOne({ _id: { $in: forwardObjIds }, status: { $nin: ["Void", "Voided"] } }).select("_id").lean(),
        purchaseSchema.findOne({ _id: { $in: forwardObjIds } }).select("_id").lean(),
        projectSchema.findOne({ _id: { $in: forwardObjIds } }).select("_id").lean()
      ]);
      if (fwdMaint || fwdInv || fwdPur || fwdProj) {
        continue;
      }
    }

    const revertedStatus = resolveRevertedStatus(
      est.previousStatus,
      "Sent",
      /^converted$/i
    );
    const setPayload = {
      status: revertedStatus,
      ReferenceName: "",
      convertedTo: "",
      convertedRef: "",
      previousStatus: ""
    };

    const refIdStr = est.Ref && est.Ref._id ? String(est.Ref._id).trim() : "";
    if (refIdStr && childVariants.some((v) => String(v) === refIdStr)) {
      setPayload.Ref = { _id: "", projectName: "" };
    }

    await estimationSchema.findByIdAndUpdate(est._id, { $set: setPayload });
    unlocked.push({ id: String(est._id), status: revertedStatus });
  }

  return unlocked;
}

/**
 * Unlock Invoice(s) when a converted Purchase (Invoice -> Convert To Purchase)
 * is deleted, provided no other active converted Purchase remains linked.
 */
async function unlockInvoiceIfOrphaned(invoiceIds, deletedChildId) {
  const unlocked = [];
  const validInvoiceIds = collectValidIds(invoiceIds);
  const childVariants = buildIdVariants(deletedChildId);

  const orQuery = [];
  if (validInvoiceIds.length > 0) {
    orQuery.push({ _id: { $in: validInvoiceIds.map((iid) => toSafeObjectId(iid)).filter(Boolean) } });
  }
  if (childVariants.length > 0) {
    orQuery.push({ ReferenceName2: { $in: childVariants } });
    orQuery.push({ convertedRef: { $in: childVariants } });
  }
  if (orQuery.length === 0) return unlocked;

  const candidates = await invoiceSchema.find({ $or: orQuery }).lean();
  if (!Array.isArray(candidates) || candidates.length === 0) return unlocked;

  for (const inv of candidates) {
    const invVariants = buildIdVariants(inv._id);
    if (invVariants.length === 0) continue;

    const activePur = await purchaseSchema.findOne({
      ReferenceName2: { $in: invVariants }
    }).select("_id").lean();

    if (activePur) {
      continue;
    }

    const setPayload = {
      invoicePurchase: "",
      ReferenceName2: "",
      convertedTo: "",
      convertedRef: "",
      previousStatus: ""
    };
    if (/^converted$/i.test(String(inv.status || ""))) {
      setPayload.status = resolveRevertedStatus(inv.previousStatus, "Sent", /^converted$/i);
    }

    await invoiceSchema.findByIdAndUpdate(inv._id, { $set: setPayload });
    unlocked.push({ id: String(inv._id), status: setPayload.status || inv.status || "Sent" });
  }

  return unlocked;
}

/**
 * Unlock Project Purchase(s) when a converted Invoice (Project Purchase -> Convert To Invoice)
 * is deleted, provided no other active non-Void Invoice remains linked.
 */
async function unlockPurchaseIfOrphaned(purchaseIds, deletedChildId) {
  const unlocked = [];
  const validPurchaseIds = collectValidIds(purchaseIds);
  const childVariants = buildIdVariants(deletedChildId);

  const orQuery = [];
  if (validPurchaseIds.length > 0) {
    orQuery.push({ _id: { $in: validPurchaseIds.map((pid) => toSafeObjectId(pid)).filter(Boolean) } });
  }
  if (childVariants.length > 0) {
    orQuery.push({ ReferenceName2: { $in: childVariants } });
    orQuery.push({ convertedRef: { $in: childVariants } });
  }
  if (orQuery.length === 0) return unlocked;

  const candidates = await purchaseSchema.find({ $or: orQuery }).lean();
  if (!Array.isArray(candidates) || candidates.length === 0) return unlocked;

  for (const pur of candidates) {
    const purVariants = buildIdVariants(pur._id);
    if (purVariants.length === 0) continue;

    const activeInv = await invoiceSchema.findOne({
      ReferenceName2: { $in: purVariants },
      status: { $nin: ["Void", "Voided"] }
    }).select("_id").lean();

    if (activeInv) {
      continue;
    }

    const revertedStatus = resolveRevertedStatus(
      pur.previousStatus,
      "Sent",
      /^(invoiced|make|converted)$/i
    );
    const revertedStatusInfo = resolveRevertedStatus(
      pur.previousStatusInfo,
      "On-Going",
      /^completed$/i
    );

    await purchaseSchema.findByIdAndUpdate(pur._id, {
      $set: {
        status: revertedStatus,
        statusInfo: revertedStatusInfo,
        ReferenceName2: "",
        convertedTo: "",
        convertedRef: "",
        previousStatus: "",
        previousStatusInfo: ""
      }
    });
    unlocked.push({ id: String(pur._id), status: revertedStatus, statusInfo: revertedStatusInfo });
  }

  return unlocked;
}

/**
 * Unlock source Purchase / Project / Invoice when a linked Delivery Note is deleted
 * and no other active (non-Cancelled) Delivery Note remains linked to that source.
 */
async function unlockDeliveryNoteSourceIfOrphaned(dnDoc) {
  const unlocked = [];
  if (!dnDoc) return unlocked;

  const dnId = dnDoc._id;
  const dnVariants = buildIdVariants(dnId);
  const refId = dnDoc.reference && dnDoc.reference._id ? String(dnDoc.reference._id).trim() : "";
  const refVariants = buildIdVariants(refId);

  if (refVariants.length > 0) {
    const otherActiveDn = await deliveryNoteSchema.findOne({
      "reference._id": { $in: refVariants },
      status: { $ne: "Cancelled" }
    }).select("_id").lean();
    if (otherActiveDn) {
      return unlocked;
    }
  }

  // 1. Check Project Purchases locked by this Delivery Note
  const purOr = [];
  if (dnVariants.length > 0) {
    purOr.push({ convertedRef: { $in: dnVariants } });
  }
  if (refVariants.length > 0) {
    purOr.push({
      _id: { $in: refVariants.filter((v) => isValidObjectId(String(v))).map((v) => toSafeObjectId(String(v))).filter(Boolean) },
      convertedTo: /^deliverynote$/i
    });
    purOr.push({
      "projectName._id": { $in: refVariants },
      convertedTo: /^deliverynote$/i
    });
  }
  if (purOr.length > 0) {
    const lockedPurchases = await purchaseSchema.find({ $or: purOr }).lean();
    for (const pur of lockedPurchases || []) {
      const revertedStatus = resolveRevertedStatus(
        pur.previousStatus,
        "Sent",
        /^(invoiced|make|converted|delivered)$/i
      );
      const revertedStatusInfo = resolveRevertedStatus(
        pur.previousStatusInfo,
        "On-Going",
        /^completed$/i
      );
      await purchaseSchema.findByIdAndUpdate(pur._id, {
        $set: {
          status: revertedStatus,
          statusInfo: revertedStatusInfo,
          convertedTo: "",
          convertedRef: "",
          previousStatus: "",
          previousStatusInfo: ""
        }
      });
      unlocked.push({ type: "Purchase", id: String(pur._id), status: revertedStatus });
    }
  }

  // 2. Check Projects locked by this Delivery Note
  const projOr = [];
  if (dnVariants.length > 0) {
    projOr.push({ convertedRef: { $in: dnVariants } });
  }
  if (refVariants.length > 0) {
    projOr.push({
      _id: { $in: refVariants.filter((v) => isValidObjectId(String(v))).map((v) => toSafeObjectId(String(v))).filter(Boolean) },
      convertedTo: /^deliverynote$/i
    });
  }
  if (projOr.length > 0) {
    const lockedProjects = await projectSchema.find({ $or: projOr }).lean();
    for (const proj of lockedProjects || []) {
      const revertedStatus = resolveRevertedStatus(
        proj.previousStatus,
        "On-Going",
        /^(converted|delivered)$/i
      );
      await projectSchema.findByIdAndUpdate(proj._id, {
        $set: {
          status: revertedStatus,
          convertedTo: "",
          convertedRef: "",
          previousStatus: ""
        }
      });
      unlocked.push({ type: "Project", id: String(proj._id), status: revertedStatus });
    }
  }

  // 3. Check Invoices locked by this Delivery Note
  const invOr = [];
  if (dnVariants.length > 0) {
    invOr.push({ convertedRef: { $in: dnVariants } });
  }
  if (refVariants.length > 0) {
    invOr.push({
      _id: { $in: refVariants.filter((v) => isValidObjectId(String(v))).map((v) => toSafeObjectId(String(v))).filter(Boolean) },
      convertedTo: /^deliverynote$/i
    });
  }
  if (invOr.length > 0) {
    const lockedInvoices = await invoiceSchema.find({ $or: invOr }).lean();
    for (const inv of lockedInvoices || []) {
      const setPayload = {
        convertedTo: "",
        convertedRef: "",
        previousStatus: ""
      };
      if (/^converted$/i.test(String(inv.status || ""))) {
        setPayload.status = resolveRevertedStatus(inv.previousStatus, "Sent", /^converted$/i);
      }
      await invoiceSchema.findByIdAndUpdate(inv._id, { $set: setPayload });
      unlocked.push({ type: "Invoice", id: String(inv._id), status: setPayload.status || inv.status || "Sent" });
    }
  }

  return unlocked;
}

module.exports = {
  buildIdVariants,
  resolveRevertedStatus,
  unlockQuotationIfOrphaned,
  unlockInvoiceIfOrphaned,
  unlockPurchaseIfOrphaned,
  unlockDeliveryNoteSourceIfOrphaned
};
