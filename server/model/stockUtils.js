const mongoose = require('mongoose');

const extractItemIds = (doc) => {
  if (!doc) return null;
  const ids = new Set();
  let foundKnownArray = false;

  if (Array.isArray(doc.items)) {
    foundKnownArray = true;
    doc.items.forEach(entry => {
      if (entry && entry.itemName) {
        if (entry.itemName._id) ids.add(entry.itemName._id.toString());
        else if (typeof entry.itemName === 'string' || mongoose.Types.ObjectId.isValid(entry.itemName)) ids.add(entry.itemName.toString());
      }
    });
  }

  if (Array.isArray(doc.itemsQtyArray)) {
    foundKnownArray = true;
    doc.itemsQtyArray.forEach(entry => {
      if (entry && entry.itemName) {
        if (entry.itemName._id) ids.add(entry.itemName._id.toString());
        else if (typeof entry.itemName === 'string' || mongoose.Types.ObjectId.isValid(entry.itemName)) ids.add(entry.itemName.toString());
      }
    });
  }

  if (doc.itemId) {
    foundKnownArray = true;
    if (doc.itemId._id) ids.add(doc.itemId._id.toString());
    else if (typeof doc.itemId === 'string' || mongoose.Types.ObjectId.isValid(doc.itemId)) ids.add(doc.itemId.toString());
  }
  if (doc.toItemId) {
    foundKnownArray = true;
    if (doc.toItemId._id) ids.add(doc.toItemId._id.toString());
    else if (typeof doc.toItemId === 'string' || mongoose.Types.ObjectId.isValid(doc.toItemId)) ids.add(doc.toItemId.toString());
  }

  if (foundKnownArray) {
    return Array.from(ids);
  }

  return null;
};

/**
 * Canonical branch query for stock collections (Rule 159):
 * Normalizes 'HQ' to include legacy records with branchId = '', null, or missing.
 */
const buildBranchStockQuery = (branchId) => {
  const clean = branchId ? String(branchId).trim() : '';
  if (!clean || clean === 'ALL') return {};
  if (clean === 'HQ') {
    return {
      $or: [
        { branchId: 'HQ' },
        { branchId: '' },
        { branchId: null },
        { branchId: { $exists: false } }
      ]
    };
  }
  return { branchId: clean };
};

const buildTransferBranchQuery = (branchId) => {
  const clean = branchId ? String(branchId).trim() : '';
  if (!clean || clean === 'ALL') return {};
  if (clean === 'HQ') {
    return {
      $or: [
        { fromBranchId: 'HQ' },
        { toBranchId: 'HQ' },
        { branchId: 'HQ' },
        { fromBranchId: { $in: ['', null] } },
        { toBranchId: { $in: ['', null] } },
        { branchId: { $in: ['', null] } },
        { branchId: { $exists: false } }
      ]
    };
  }
  return { $or: [{ fromBranchId: clean }, { toBranchId: clean }, { branchId: clean }] };
};

const isServiceTypeItem = (typeItem) => {
  const t = String(typeItem || '').trim().toLowerCase();
  return t === 'services' || t === 'service';
};

const isInactivePosStatus = (status) => {
  const s = String(status || '').trim().toLowerCase();
  return s === 'void' || s === 'voided' || s === 'decline' || s === 'refunded';
};

/**
 * Pure & DB-backed server-side Goods negative-stock validator (Rule 159).
 * Validates net quantity increase (requested - existing) against live Goods stock.
 * Always skips Services items (Rule 150) and non-registered ad-hoc lines.
 */
const evaluateStockAvailabilityPure = ({ requestedById, existingById = new Map(), dbItemsById = new Map() }) => {
  const violations = [];
  for (const [itemId, reqQtyRaw] of requestedById.entries()) {
    const reqQty = Number(reqQtyRaw);
    if (!Number.isFinite(reqQty) || reqQty < 0) {
      violations.push({
        itemId,
        itemName: dbItemsById.get(itemId)?.itemName || itemId,
        code: 'INVALID_QUANTITY',
        requested: reqQtyRaw,
        available: Number(dbItemsById.get(itemId)?.itemQuantity) || 0,
        message: `Quantity cannot be negative for ${dbItemsById.get(itemId)?.itemName || 'item'}.`
      });
      continue;
    }
    const existingQty = Number(existingById.get(itemId)) || 0;
    const netIncrease = Math.round((reqQty - existingQty) * 10000) / 10000;
    if (netIncrease <= 0) continue; // Decreasing or unchanged quantity is always allowed

    const dbItem = dbItemsById.get(itemId);
    if (!dbItem) continue; // Ad-hoc or uncatalogued line
    if (isServiceTypeItem(dbItem.typeItem)) continue; // Rule 150: Services are non-stock

    const availableStock = Math.max(0, Number(dbItem.itemQuantity) || 0);
    if (netIncrease > availableStock + 0.0001) {
      const effectiveAllowed = Math.round((availableStock + existingQty) * 100) / 100;
      violations.push({
        itemId,
        itemName: dbItem.itemName || itemId,
        code: 'INSUFFICIENT_STOCK',
        requested: reqQty,
        available: effectiveAllowed,
        message: `Insufficient stock for "${dbItem.itemName || itemId}": requested ${reqQty}, available ${effectiveAllowed}.`
      });
    }
  }
  return {
    ok: violations.length === 0,
    violations,
    message: violations.length > 0 ? violations.map(v => v.message).join(' ') : ''
  };
};

const aggregateQtyMapFromLines = (lines, qtyField, subtractRefunded = false) => {
  const map = new Map();
  if (!Array.isArray(lines)) return map;
  for (const entry of lines) {
    if (!entry) continue;
    const rawId = entry.itemName && typeof entry.itemName === 'object'
      ? entry.itemName._id
      : entry.itemName;
    const idStr = rawId ? String(rawId).trim() : '';
    if (!idStr || !mongoose.Types.ObjectId.isValid(idStr)) continue;

    const rawQty = Number(entry[qtyField]);
    if (entry[qtyField] !== undefined && entry[qtyField] !== null && entry[qtyField] !== '' && rawQty < 0) {
      map.set(idStr, rawQty); // Preserve negative to trigger INVALID_QUANTITY
      continue;
    }
    let qty = Number.isFinite(rawQty) ? rawQty : 0;
    if (subtractRefunded) {
      const refQty = Number(entry.refundedQty) || 0;
      qty = Math.max(0, qty - refQty);
    }
    map.set(idStr, (map.get(idStr) || 0) + qty);
  }
  return map;
};

const validateGoodsStockAvailability = async ({
  items = [],
  qtyField = 'newItemOut',
  existingItems = [],
  subtractRefunded = false
}) => {
  const requestedById = aggregateQtyMapFromLines(items, qtyField, subtractRefunded);
  if (requestedById.size === 0) {
    return { ok: true, violations: [], message: '' };
  }
  const existingById = aggregateQtyMapFromLines(existingItems, qtyField, subtractRefunded);
  const idsToFetch = Array.from(requestedById.keys()).map(id => new mongoose.Types.ObjectId(id));

  const itemSchema = require('./itemSchema');
  const dbItems = await itemSchema.find(
    { _id: { $in: idsToFetch } },
    { itemName: 1, typeItem: 1, itemQuantity: 1 }
  ).lean();

  const dbItemsById = new Map();
  (dbItems || []).forEach(it => dbItemsById.set(String(it._id), it));

  return evaluateStockAvailabilityPure({ requestedById, existingById, dbItemsById });
};

const calculateQuantity = async (branchId = null, specificItemIds = null) => {
  try {
    const itemSchema = require('./itemSchema');
    const itemPurchaseSchema = require('./itemPurchaseSchema');
    const itemOutSchema = require('./itemOutSchema');
    const itemReturnSchema = require('./itemReturnSchema');
    const posSchema = require('./posSchema');
    const itemTransferHistorySchema = require('./itemTransferHistorySchema');

    const query = buildBranchStockQuery(branchId);
    const itemQuery = { ...query };

    let objectIdArray = [];
    if (specificItemIds !== null) {
      if (specificItemIds.length === 0) {
        console.log('[SYS] calculateQuantity hook skipped - no items involved');
        return;
      }
      objectIdArray = specificItemIds
        .filter(id => mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id));
      if (objectIdArray.length === 0) return;
      itemQuery._id = { $in: objectIdArray };
    }

    const rawItems = await itemSchema.find(itemQuery, {
      typeItem: 1,
      itemName: 1,
      itemUpc: 1,
      branchId: 1,
      openingStock: 1
    }).lean();

    // Rule 150: Services items are non-stock and must NEVER accumulate or deduct warehouse itemQuantity
    const items = (rawItems || []).filter(it => !isServiceTypeItem(it?.typeItem));
    if (!items || items.length === 0) return;

    const itemQuantities = {};
    const itemUpcMap = {};

    items.forEach(item => {
      const id = item._id.toString();
      itemQuantities[id] = {
        openingStock: Math.max(0, parseFloat(item.openingStock) || 0),
        purchase: 0,
        out: 0,
        posOut: 0,
        returned: 0,
        supplierReturnOut: 0,
        transferOut: 0,
        transferIn: 0
      };
      if (item.itemUpc && item.itemUpc.newCode && item.itemUpc.itemNumber) {
        const upcKey = item.itemUpc.newCode + '-' + item.itemUpc.itemNumber + '-' + (item.branchId || 'HQ');
        itemUpcMap[upcKey] = id;
      }
    });

    const purchaseQuery = { ...query };
    const outQuery = { ...query };
    const returnQuery = { ...query };
    const posQuery = { ...query };
    const transferQuery = buildTransferBranchQuery(branchId);

    // Fetch branch transactions with minimal projections + .lean() for fast recalculation
    const [purchase, outs, iReturn, posOutInfo, transfers] = await Promise.all([
      itemPurchaseSchema.find(purchaseQuery, { items: 1 }).lean(),
      itemOutSchema.find(outQuery, { itemsQtyArray: 1 }).lean(),
      itemReturnSchema.find(returnQuery, { itemsQtyArray: 1, reason: 1 }).lean(),
      posSchema.find(posQuery, { items: 1, status: 1 }).lean(),
      itemTransferHistorySchema.find(transferQuery, { itemId: 1, toItemId: 1, quantity: 1, toBranchId: 1, itemName: 1 }).lean()
    ]);

    purchase.forEach(transactions => {
      if (!transactions.items) return;
      transactions.items.forEach(entry => {
        const itemId = entry.itemName && entry.itemName._id ? entry.itemName._id.toString() : (entry.itemName ? entry.itemName.toString() : null);
        if (itemId && itemQuantities[itemId]) {
          itemQuantities[itemId].purchase += parseFloat(entry.itemQty) || 0;
        }
      });
    });

    outs.forEach(transactions => {
      if (!transactions.itemsQtyArray) return;
      transactions.itemsQtyArray.forEach(entry => {
        const itemId = entry.itemName && entry.itemName._id ? entry.itemName._id.toString() : (entry.itemName ? entry.itemName.toString() : null);
        if (itemId && itemQuantities[itemId]) {
          itemQuantities[itemId].out += parseFloat(entry.newItemOut) || 0;
        }
      });
    });

    iReturn.forEach(transactions => {
      if (!transactions.itemsQtyArray) return;
      const isSupRet = String(transactions.reason || '').trim().toLowerCase() === 'supplier return';
      transactions.itemsQtyArray.forEach(entry => {
        const itemId = entry.itemName && entry.itemName._id ? entry.itemName._id.toString() : (entry.itemName ? entry.itemName.toString() : null);
        if (itemId && itemQuantities[itemId]) {
          if (isSupRet) {
            // Rule 204: Supplier Return is an outward return back to supplier — deduct from stock
            itemQuantities[itemId].supplierReturnOut += parseFloat(entry.newItemOut) || 0;
          } else {
            itemQuantities[itemId].returned += parseFloat(entry.newItemOut) || 0;
          }
        }
      });
    });

    posOutInfo.forEach(transactions => {
      if (!transactions.items) return;
      if (isInactivePosStatus(transactions.status)) return; // Skip Void, Voided, Decline & Refunded tickets

      transactions.items.forEach(entry => {
        const itemId = entry.itemName && entry.itemName._id ? entry.itemName._id.toString() : (entry.itemName ? entry.itemName.toString() : null);
        if (itemId && itemQuantities[itemId]) {
          const qty = parseFloat(entry.itemQty) || 0;
          const refQty = parseFloat(entry.refundedQty) || 0;
          itemQuantities[itemId].posOut += Math.max(0, qty - refQty);
        }
      });
    });

    transfers.forEach(transfer => {
      const originItemId = transfer.itemId ? transfer.itemId.toString() : null;
      const destItemId = transfer.toItemId ? transfer.toItemId.toString() : null;
      const qty = parseFloat(transfer.quantity) || 0;

      if (originItemId && itemQuantities[originItemId]) {
        itemQuantities[originItemId].transferOut += qty;
      }

      if (destItemId && itemQuantities[destItemId]) {
        itemQuantities[destItemId].transferIn += qty;
      }

      if (!destItemId && transfer.toBranchId && transfer.itemName) {
        const matchingDest = items.find(it =>
          (it.branchId || 'HQ') === transfer.toBranchId &&
          it.itemName && it.itemName.toLowerCase() === transfer.itemName.toLowerCase()
        );
        if (matchingDest && itemQuantities[matchingDest._id.toString()]) {
          itemQuantities[matchingDest._id.toString()].transferIn += qty;
        }
      }
    });

    const bulkOperations = [];
    Object.entries(itemQuantities).forEach(([itemId, q]) => {
      const totalOut = q.posOut + q.out + q.transferOut + q.supplierReturnOut;
      const totalIn = q.openingStock + q.purchase + q.returned + q.transferIn;

      const itemQuantity = Math.round((totalIn - totalOut) * 100) / 100;

      bulkOperations.push({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(itemId) },
          update: { $set: { itemQuantity } }
        }
      });
    });

    if (bulkOperations.length > 0) {
      await itemSchema.bulkWrite(bulkOperations);
    }
    console.log('[SYS] calculateQuantity hook completed - stock synced for', bulkOperations.length, 'items');
  } catch (error) {
    console.log('[SYS] calculateQuantity error:', error);
  }
};

const attachStockHooks = (schema) => {
  // Rule 159: Capture pre-update item IDs before findOneAndUpdate({ new: true })
  // so removed or swapped items on Item Purchase / POS / Item Out / Return edits are recalculated.
  schema.pre('findOneAndUpdate', async function () {
    try {
      const oldDoc = await this.model.findOne(this.getQuery()).lean();
      if (oldDoc) {
        this._oldItemIds = extractItemIds(oldDoc) || [];
        this._oldBranchId = oldDoc.branchId || null;
      }
    } catch (err) {
      console.error('[SYS] pre findOneAndUpdate stock hook error:', err.message);
    }
  });

  const trigger = function (doc) {
    if (!doc) return; // Skip if no document was found/modified

    // Targeted cross-branch transfer recalculation (avoids full-branch scans)
    if (doc.fromBranchId && doc.toBranchId && doc.fromBranchId !== doc.toBranchId) {
      const fromIds = doc.itemId ? [String(doc.itemId._id || doc.itemId)] : [];
      const toIds = doc.toItemId ? [String(doc.toItemId._id || doc.toItemId)] : [];
      if (fromIds.length > 0) calculateQuantity(doc.fromBranchId, fromIds).catch(console.error);
      if (toIds.length > 0) calculateQuantity(doc.toBranchId, toIds).catch(console.error);
      return;
    }

    const branchId = (doc && doc.branchId) || (this && this._oldBranchId) || null;
    let itemIds = extractItemIds(doc) || [];

    if (this && Array.isArray(this._oldItemIds) && this._oldItemIds.length > 0) {
      itemIds = [...new Set([...itemIds, ...this._oldItemIds])];
    }

    if (this && typeof this.getUpdate === 'function') {
      const updatePayload = this.getUpdate();
      if (updatePayload) {
        const payloadToParse = updatePayload.$set || updatePayload;
        const newIds = extractItemIds(payloadToParse) || [];
        itemIds = [...new Set([...itemIds, ...newIds])];
      }
    }

    calculateQuantity(branchId, itemIds).catch(console.error);
  };

  schema.post('save', trigger);
  schema.post('findOneAndUpdate', trigger);
  schema.post('findOneAndDelete', trigger);
  schema.post('findOneAndRemove', trigger);
  schema.post('findByIdAndDelete', trigger);
  schema.post('findByIdAndRemove', trigger);
};

module.exports = {
  calculateQuantity,
  attachStockHooks,
  extractItemIds,
  buildBranchStockQuery,
  buildTransferBranchQuery,
  isServiceTypeItem,
  isInactivePosStatus,
  evaluateStockAvailabilityPure,
  validateGoodsStockAvailability
};
