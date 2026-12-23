const { toSafeObjectId } = require('./objectIdUtils');

const round2 = (n) => Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;
const round4 = (n) => Math.round(((Number(n) || 0) + Number.EPSILON) * 10000) / 10000;

function isSupplierReturn(docOrReason) {
  if (!docOrReason) return false;
  const raw = typeof docOrReason === 'string' ? docOrReason : docOrReason.reason;
  return String(raw || '').trim().toLowerCase() === 'supplier return';
}

function getItemKeyFromLine(line) {
  if (!line || typeof line !== 'object') return '';
  const rawId = line.itemName && typeof line.itemName === 'object'
    ? (line.itemName._id || line.itemName.id)
    : (line.itemId || null);
  if (rawId && String(rawId).trim() && String(rawId).trim() !== 'null' && String(rawId).trim() !== 'undefined') {
    return `id:${String(rawId).trim()}`;
  }
  const name = typeof line.itemName === 'string'
    ? line.itemName
    : (line.itemName?.itemName || line.itemName?.name || line.newDescription || '');
  const desc = line.itemDescription || '';
  return `name:${String(name).trim().toLowerCase()}|desc:${String(desc).trim().toLowerCase()}`;
}

function formatIpRef(ipNumber) {
  if (ipNumber === null || ipNumber === undefined || String(ipNumber).trim() === '') return '';
  return `IP-${String(ipNumber).padStart(6, '0')}`;
}

/**
 * Computes USD & FC return amounts for a single Supplier Return line while preserving
 * the exact multi-currency (USD / FC / exchange rate) unit cost from the original IP line.
 */
function computeSupplierReturnLineAmounts(line, matchedIpLine = null) {
  const qty = Math.max(0, parseFloat(line?.newItemOut) || 0);
  const src = matchedIpLine || line || {};
  const purchasedQty = parseFloat(src.itemQty) || parseFloat(line?.itemQty) || 0;

  const rateFromLine = parseFloat(line?.rate) || parseFloat(src.rate) || 0;
  const exchangeRate = rateFromLine > 0 ? rateFromLine : 2800;

  // Preserve USD unit cost & FC unit cost
  const unitRateUSD = parseFloat(line?.itemRate !== undefined ? line.itemRate : src.itemRate) || 0;
  const srcTotalFC = parseFloat(src.totalAmountFC) || 0;
  const srcTotalUSD = parseFloat(src.totalAmount) || 0;
  const srcConvertedUSD = src.fcConvertToUsdTotal !== undefined && src.fcConvertToUsdTotal !== null && src.fcConvertToUsdTotal !== ''
    ? (parseFloat(src.fcConvertToUsdTotal) || 0)
    : srcTotalUSD;

  let unitRateFC = parseFloat(line?.itemRateFC !== undefined ? line.itemRateFC : src.itemRateFC) || 0;
  if (unitRateFC === 0 && srcTotalFC > 0 && purchasedQty > 0) {
    unitRateFC = srcTotalFC / purchasedQty;
  }

  let returnAmountFC = 0;
  let returnAmountUSD = 0;
  let returnTotalUSD = 0;

  if (qty > 0) {
    if (srcTotalFC > 0 && srcTotalUSD === 0) {
      // Pure FC purchase line
      returnAmountFC = round2(unitRateFC * qty);
      if (purchasedQty > 0 && srcConvertedUSD > 0) {
        returnTotalUSD = round2((srcConvertedUSD / purchasedQty) * qty);
      } else {
        returnTotalUSD = round2(returnAmountFC / exchangeRate);
      }
      returnAmountUSD = 0;
    } else if (srcTotalFC > 0 && srcTotalUSD > 0) {
      // Mixed FC + USD line
      returnAmountFC = round2(unitRateFC * qty);
      returnAmountUSD = round2(
        (unitRateUSD > 0 ? unitRateUSD : (purchasedQty > 0 ? srcTotalUSD / purchasedQty : 0)) * qty
      );
      if (purchasedQty > 0 && srcConvertedUSD > 0) {
        returnTotalUSD = round2((srcConvertedUSD / purchasedQty) * qty);
      } else {
        returnTotalUSD = round2(returnAmountUSD + (returnAmountFC / exchangeRate));
      }
    } else {
      // Pure USD line
      const effRateUSD = unitRateUSD > 0 ? unitRateUSD : (purchasedQty > 0 ? srcConvertedUSD / purchasedQty : 0);
      returnAmountUSD = round2(effRateUSD * qty);
      returnTotalUSD = returnAmountUSD;
      returnAmountFC = 0;
    }
  }

  return {
    qty,
    unitRateUSD: round4(unitRateUSD),
    unitRateFC: round4(unitRateFC),
    exchangeRate,
    returnAmountUSD,
    returnAmountFC,
    returnTotalUSD,
  };
}

/**
 * Validates that incoming Supplier Return quantities do not exceed (purchasedQty - alreadyReturnedQty)
 * for any item on the linked Item Purchase (IP-).
 */
function validateSupplierReturnQuantitiesPure({
  ipDoc,
  existingReturnsForIp = [],
  incomingItems = [],
  excludeReturnId = null,
}) {
  if (!ipDoc || !Array.isArray(ipDoc.items)) {
    return { valid: false, errors: ['Linked Item Purchase (IP-) was not found or has no items.'] };
  }

  const purchasedByKey = new Map();
  const ipLineByKey = new Map();
  ipDoc.items.forEach((it) => {
    const key = getItemKeyFromLine(it);
    if (!key) return;
    const qty = parseFloat(it.itemQty) || 0;
    purchasedByKey.set(key, round4((purchasedByKey.get(key) || 0) + qty));
    if (!ipLineByKey.has(key)) ipLineByKey.set(key, it);
  });

  const alreadyReturnedByKey = new Map();
  const excludeStr = excludeReturnId ? String(excludeReturnId) : '';
  (existingReturnsForIp || []).forEach((ret) => {
    if (!ret || !isSupplierReturn(ret)) return;
    if (excludeStr && String(ret._id) === excludeStr) return;
    (Array.isArray(ret.itemsQtyArray) ? ret.itemsQtyArray : []).forEach((line) => {
      const key = getItemKeyFromLine(line);
      if (!key) return;
      const q = parseFloat(line.newItemOut) || 0;
      if (q > 0) {
        alreadyReturnedByKey.set(key, round4((alreadyReturnedByKey.get(key) || 0) + q));
      }
    });
  });

  const errors = [];
  const requestedByKey = new Map();
  const labelByKey = new Map();
  let totalRequestedQty = 0;

  (incomingItems || []).forEach((line) => {
    const qty = parseFloat(line?.newItemOut);
    if (Number.isNaN(qty) || qty < 0) {
      errors.push('Return quantity cannot be negative.');
      return;
    }
    if (qty === 0) return;
    totalRequestedQty += qty;
    const key = getItemKeyFromLine(line);
    if (!key) {
      errors.push('One or more return lines are missing an item identifier.');
      return;
    }
    requestedByKey.set(key, round4((requestedByKey.get(key) || 0) + qty));
    const displayName = typeof line.itemName === 'string'
      ? line.itemName
      : (line.itemName?.itemName || line.itemDescription || key);
    labelByKey.set(key, displayName);
  });

  if (totalRequestedQty <= 0) {
    errors.push('Please enter a return quantity greater than 0 for at least one item.');
  }

  for (const [key, reqQty] of requestedByKey.entries()) {
    const purchased = purchasedByKey.get(key) || 0;
    const already = alreadyReturnedByKey.get(key) || 0;
    const maxReturnable = Math.max(0, round4(purchased - already));
    if (purchased <= 0) {
      errors.push(`Item "${labelByKey.get(key)}" was not found on ${formatIpRef(ipDoc.itemPurchaseNumber) || 'this Item Purchase'}.`);
    } else if (reqQty > maxReturnable + 0.0001) {
      errors.push(
        `Cannot return ${reqQty} of "${labelByKey.get(key)}": only ${maxReturnable} remaining returnable (purchased ${purchased}, already returned ${already}).`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    purchasedByKey,
    alreadyReturnedByKey,
    ipLineByKey,
  };
}

/**
 * Normalizes incoming Supplier Return items & totals against the linked IP-.
 */
function enrichSupplierReturnPayload(body, ipDoc) {
  const ipLineByKey = new Map();
  (ipDoc?.items || []).forEach((it) => {
    const key = getItemKeyFromLine(it);
    if (key && !ipLineByKey.has(key)) ipLineByKey.set(key, it);
  });

  let returnTotalUSD = 0;
  let returnTotalFC = 0;

  const normalizedItems = (Array.isArray(body.itemsQtyArray) ? body.itemsQtyArray : [])
    .filter((line) => (parseFloat(line?.newItemOut) || 0) > 0)
    .map((line) => {
      const key = getItemKeyFromLine(line);
      const matchedIpLine = ipLineByKey.get(key) || null;
      const calc = computeSupplierReturnLineAmounts(line, matchedIpLine);
      returnTotalUSD = round2(returnTotalUSD + calc.returnTotalUSD);
      returnTotalFC = round2(returnTotalFC + calc.returnAmountFC);
      return {
        ...line,
        newItemOut: calc.qty,
        itemQty: parseFloat(matchedIpLine?.itemQty ?? line.itemQty) || 0,
        itemRate: calc.unitRateUSD,
        itemRateFC: calc.unitRateFC,
        rate: calc.exchangeRate,
        returnAmountUSD: calc.returnAmountUSD,
        returnAmountFC: calc.returnAmountFC,
        returnTotalUSD: calc.returnTotalUSD,
      };
    });

  const ipRef = formatIpRef(ipDoc?.itemPurchaseNumber) || body.linkedPurchaseRef || '';
  const supplierName = ipDoc?.manufacturer || body.supplierName || '';
  const supplierId = ipDoc?.manufacturerID ? String(ipDoc.manufacturerID) : (body.supplierId ? String(body.supplierId) : '');

  return {
    ...body,
    reason: 'Supplier Return',
    supplierId,
    supplierName,
    linkedPurchaseId: ipDoc?._id ? String(ipDoc._id) : String(body.linkedPurchaseId || ''),
    linkedPurchaseNumber: ipDoc?.itemPurchaseNumber !== undefined ? ipDoc.itemPurchaseNumber : (body.linkedPurchaseNumber ?? null),
    linkedPurchaseRef: ipRef,
    reference: {
      _id: ipDoc?._id ? String(ipDoc._id) : (body.reference?._id || ''),
      referenceName: ipRef && supplierName ? `${ipRef} / ${supplierName}` : (ipRef || supplierName || body.reference?.referenceName || ''),
    },
    itemsQtyArray: normalizedItems,
    returnTotalUSD,
    returnTotalFC,
  };
}

/**
 * Pure computation of Item Purchase return summary & recalculated payment status.
 * Preserves original IP items[] and totalUSD/total intact.
 */
function computeIpReturnSummaryPure({ ipDoc, linkedSupplierReturns = [] }) {
  const originalTotalUSD = parseFloat(ipDoc?.totalUSD !== undefined ? ipDoc.totalUSD : ipDoc?.total || 0) || 0;
  const paidUSD = (Array.isArray(ipDoc?.payments) ? ipDoc.payments : []).reduce((sum, p) => {
    if (p?.totalUSD !== undefined && p?.totalUSD !== null && !Number.isNaN(Number(p.totalUSD))) {
      return sum + Number(p.totalUSD);
    }
    const amt = parseFloat(p?.amount) || 0;
    const amtFC = parseFloat(p?.amountFC) || 0;
    const r = parseFloat(p?.rate) > 0 ? parseFloat(p.rate) : 2800;
    return sum + amt + (amtFC / r);
  }, 0);

  const ipLineByKey = new Map();
  (ipDoc?.items || []).forEach((it) => {
    const key = getItemKeyFromLine(it);
    if (key && !ipLineByKey.has(key)) ipLineByKey.set(key, it);
  });

  const itemSummaryMap = new Map();
  let returnedAmountUSD = 0;
  let returnedAmountFC = 0;

  (linkedSupplierReturns || []).forEach((ret) => {
    if (!ret || !isSupplierReturn(ret)) return;
    (Array.isArray(ret.itemsQtyArray) ? ret.itemsQtyArray : []).forEach((line) => {
      const qty = parseFloat(line?.newItemOut) || 0;
      if (qty <= 0) return;
      const key = getItemKeyFromLine(line);
      const matchedIpLine = ipLineByKey.get(key) || null;
      const calc = line.returnTotalUSD !== undefined
        ? {
            returnTotalUSD: round2(line.returnTotalUSD),
            returnAmountFC: round2(line.returnAmountFC || 0),
          }
        : computeSupplierReturnLineAmounts(line, matchedIpLine);

      returnedAmountUSD = round2(returnedAmountUSD + calc.returnTotalUSD);
      returnedAmountFC = round2(returnedAmountFC + calc.returnAmountFC);

      const prev = itemSummaryMap.get(key) || {
        itemKey: key,
        itemId: (line.itemName && typeof line.itemName === 'object' ? String(line.itemName._id || '') : ''),
        itemName: typeof line.itemName === 'string' ? line.itemName : (line.itemName?.itemName || ''),
        itemDescription: line.itemDescription || '',
        returnedQty: 0,
        returnedAmountUSD: 0,
        returnedAmountFC: 0,
      };
      prev.returnedQty = round4(prev.returnedQty + qty);
      prev.returnedAmountUSD = round2(prev.returnedAmountUSD + calc.returnTotalUSD);
      prev.returnedAmountFC = round2(prev.returnedAmountFC + calc.returnAmountFC);
      itemSummaryMap.set(key, prev);
    });
  });

  // Cap returnedAmountUSD at originalTotalUSD for balance calculation safety
  const effectiveReturnedUSD = originalTotalUSD > 0 ? Math.min(originalTotalUSD, returnedAmountUSD) : returnedAmountUSD;
  const netTotalUSD = Math.max(0, round2(originalTotalUSD - effectiveReturnedUSD));

  // Preserve status for legacy Paid IPs that have no payments[] array only when no return exists
  const hasPaymentsArray = Array.isArray(ipDoc?.payments) && ipDoc.payments.length > 0;
  const wasLegacyPaidWithoutPayments = !hasPaymentsArray && String(ipDoc?.status || '').trim().toLowerCase() === 'paid' && returnedAmountUSD === 0;

  let status = 'UnPaid';
  let isPaid = false;
  if (wasLegacyPaidWithoutPayments) {
    status = 'Paid';
    isPaid = true;
  } else if (netTotalUSD <= 0.05 || (netTotalUSD > 0 && paidUSD >= netTotalUSD - 0.05)) {
    status = 'Paid';
    isPaid = true;
  } else if (paidUSD > 0.05) {
    status = 'Partially-Paid';
    isPaid = false;
  } else {
    status = 'UnPaid';
    isPaid = false;
  }

  return {
    returnedAmountUSD: round2(returnedAmountUSD),
    returnedAmountFC: round2(returnedAmountFC),
    returnedItems: Array.from(itemSummaryMap.values()),
    originalTotalUSD: round2(originalTotalUSD),
    netTotalUSD,
    paidUSD: round2(paidUSD),
    balanceDueUSD: Math.max(0, round2(netTotalUSD - paidUSD)),
    status,
    isPaid,
  };
}

/**
 * Recomputes and persists returnedAmountUSD, returnedAmountFC, returnedItems, status, and isPaid
 * on the linked Item Purchase (IP-) from all active Supplier Returns referencing it.
 */
async function syncItemPurchaseReturns(ipId, { itemPurchaseSchema, itemReturnSchema }) {
  const safeIpId = toSafeObjectId(ipId);
  if (!safeIpId) return null;

  const ipDoc = await itemPurchaseSchema.findById(safeIpId).lean();
  if (!ipDoc) return null;

  const linkedReturns = await itemReturnSchema.find({
    reason: { $regex: /^supplier return$/i },
    $or: [
      { linkedPurchaseId: String(safeIpId) },
      { linkedPurchaseId: safeIpId },
      { 'reference._id': String(safeIpId) },
      { 'reference._id': safeIpId },
    ],
  }).lean();

  const summary = computeIpReturnSummaryPure({ ipDoc, linkedSupplierReturns: linkedReturns });

  await itemPurchaseSchema.updateOne(
    { _id: safeIpId },
    {
      $set: {
        returnedAmountUSD: summary.returnedAmountUSD,
        returnedAmountFC: summary.returnedAmountFC,
        returnedItems: summary.returnedItems,
        status: summary.status,
        isPaid: summary.isPaid,
      },
    }
  );

  return summary;
}

module.exports = {
  isSupplierReturn,
  getItemKeyFromLine,
  formatIpRef,
  computeSupplierReturnLineAmounts,
  validateSupplierReturnQuantitiesPure,
  enrichSupplierReturnPayload,
  computeIpReturnSummaryPure,
  syncItemPurchaseReturns,
};
