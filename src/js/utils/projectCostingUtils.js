/**
 * Canonical Project Costing Engine (Rule 254 — Single Source of Truth)
 *
 * Used identically across:
 *   1. ProjectViewInformation.js — PUR- table rows (Row3) & SUBTOTAL
 *   2. ProjectViewInformation.js — PROJECT CONSOLIDATED SUMMARY (MATERIALS TOTAL-COST)
 *   3. ProjectViewInformation.js — OVERVIEW tab (Material Expense, Total Expense, Net Profit)
 *   4. PurchasesViewAdminAll.js  — Purchase Request detail rows & subtotals
 *   5. ReportsViewAdmin.js & ProjectReportInfo.js — Report Center -> Project Info
 *   6. Print / PDF / Excel exports
 *
 * Unit Cost resolution order (zero falsy-zero bugs, consistent FC -> USD conversion):
 *   1. Linked Item Purchase billed rate (USD) if finite and > 0
 *   2. Fallback to PUR- row UNIT PRICE (itemCost > 0, or implied totalCost / itemQty > 0)
 *   3. Fallback to catalog itemCostPrice (USD) if > 0
 *   Fallback-priced rows are tagged with `isEstimated = true` and `costSourceTooltip`.
 */

export function safeNum(val) {
  if (val === null || val === undefined || val === '') return 0;
  const n = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function round2(val) {
  return Math.round((safeNum(val) + Number.EPSILON) * 100) / 100;
}

export function cleanItemStr(str) {
  return String(str || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function isSectionHeaderRow(row) {
  if (!row || typeof row !== 'object') return false;
  return Boolean(
    row.newDescription &&
    String(row.newDescription).trim() !== '' &&
    (!row.itemName || (typeof row.itemName === 'string'
      ? row.itemName.trim() === ''
      : !row.itemName._id && !row.itemName.itemName))
  );
}

export function isEmptyBoxItem(row) {
  if (!row || typeof row !== 'object') return true;
  const nameStr = typeof row.itemName === 'string' ? row.itemName : row.itemName?.itemName;
  const idStr = typeof row.itemName === 'object' ? row.itemName?._id : '';
  return (
    !row.itemName ||
    !idStr ||
    String(nameStr || '').trim() === '' ||
    String(nameStr || '').trim().toLowerCase() === 'empty'
  );
}

/**
 * Matches a movement line (Item Purchase / Item Out / Item Return) to a Purchase Request row.
 */
export function isProjectItemMatch(item1, item2) {
  if (!item1 || !item2) return false;

  const rowId1 = String(item1.idRow || '').trim();
  const rowId2 = String(item2.idRow || '').trim();
  if (rowId1 && rowId2 && rowId1 === rowId2) {
    return true;
  }

  const id1 = String(
    item1.itemName?._id ||
    (typeof item1.itemName === 'string' && item1.itemName !== 'empty' && item1.itemName.length === 24 ? item1.itemName : '') ||
    ''
  );
  const id2 = String(
    item2.itemName?._id ||
    (typeof item2.itemName === 'string' && item2.itemName !== 'empty' && item2.itemName.length === 24 ? item2.itemName : '') ||
    ''
  );

  if (id1 && id2 && id1 !== 'empty' && id2 !== 'empty' && id1 !== id2) {
    return false;
  }

  const rawName1 = typeof item1.itemName === 'string' ? item1.itemName : (item1.itemName?.itemName || '');
  const rawName2 = typeof item2.itemName === 'string' ? item2.itemName : (item2.itemName?.itemName || '');
  const name1 = cleanItemStr(rawName1);
  const name2 = cleanItemStr(rawName2);

  if (id1 && id2 && id1 === id2) {
    return true;
  }

  const desc1 = cleanItemStr(item1.itemDescription || item1.newDescription || '');
  const desc2 = cleanItemStr(item2.itemDescription || item2.newDescription || '');

  if (name1 && name2 && name1 !== 'empty' && name2 !== 'empty') {
    if (name1 === name2) return true;
  }

  if ((!name1 || name1 === 'empty') && (!name2 || name2 === 'empty')) {
    if (desc1 && desc2 && desc1 === desc2) return true;
  }

  return false;
}

/**
 * Resolves a single Item Purchase line's USD total (supporting FC -> USD conversion without falsy-zero bugs).
 */
export function resolvePurchaseMovementLineUSD(it, parentDoc = null, fallbackRate = 2800) {
  if (!it || typeof it !== 'object') return { qty: 0, totalUSD: 0, unitRateUSD: 0 };
  const qty = safeNum(it.newItemOut !== undefined && it.newItemOut !== null && it.newItemOut !== '' ? it.newItemOut : it.itemQty);
  const docRate = safeNum(it.rate || parentDoc?.rate);
  const effRate = docRate > 1 ? docRate : (safeNum(fallbackRate) > 1 ? safeNum(fallbackRate) : 2800);

  const explicitTotalUSD = safeNum(it.totalAmountUSD);
  if (explicitTotalUSD > 0) {
    return { qty, totalUSD: round2(explicitTotalUSD), unitRateUSD: qty > 0 ? explicitTotalUSD / qty : 0 };
  }

  const explicitTotal = safeNum(it.totalAmount);
  if (explicitTotal > 0) {
    return { qty, totalUSD: round2(explicitTotal), unitRateUSD: qty > 0 ? explicitTotal / qty : 0 };
  }

  const rateUSD = safeNum(it.itemRate !== undefined && it.itemRate !== null && it.itemRate !== '' ? it.itemRate : it.cost);
  if (qty > 0 && rateUSD > 0) {
    const computed = round2(qty * rateUSD);
    return { qty, totalUSD: computed, unitRateUSD: rateUSD };
  }

  const totalFC = safeNum(it.totalAmountFC || it.totalFC || it.amountFC);
  if (totalFC > 0 && effRate > 0) {
    const converted = round2(totalFC / effRate);
    return { qty, totalUSD: converted, unitRateUSD: qty > 0 ? converted / qty : 0 };
  }

  return { qty, totalUSD: 0, unitRateUSD: 0 };
}

/**
 * Canonical single-line costing for a Purchase Request row.
 * Returns:
 *   - unitCost: resolved unit cost in USD
 *   - costSource: 'billed' | 'pr_unit_price' | 'pr_need_fallback' | 'catalog_fallback' | 'none'
 *   - isEstimated: true when a $0.00 Item Purchase or missing PR unit cost forced a fallback
 *   - costSourceTooltip: human-readable explanation for UI tooltip
 *   - totalNeed, buyQty, totalBuy, netOutQty, totalCostOut
 */
export function computeProjectLineCost(row, {
  itemPurchase = [],
  itemOut = [],
  itemReturn = [],
  itemMap = {},
  fallbackRate = 2800,
  matcher = isProjectItemMatch,
} = {}) {
  if (!row || isSectionHeaderRow(row)) {
    return {
      isHeader: true,
      unitCost: 0,
      costSource: 'none',
      isEstimated: false,
      costSourceTooltip: '',
      totalNeed: 0,
      buyQty: 0,
      totalBuy: 0,
      netOutQty: 0,
      totalCostOut: 0,
    };
  }

  const catId = row?.itemName && typeof row.itemName === 'object' ? String(row.itemName._id || '').trim() : '';
  const catalogItem = (catId && itemMap && itemMap[catId]) ? itemMap[catId] : null;

  // 1. Gather linked Item Purchase lines
  const matchedPurchases = (Array.isArray(itemPurchase) ? itemPurchase : []).flatMap((ip) =>
    (ip?.itemsQtyArray || ip?.items || [])
      .filter((it) => matcher(it, row))
      .map((it) => resolvePurchaseMovementLineUSD(it, ip, fallbackRate))
  );
  const totalBoughtQty = matchedPurchases.reduce((s, p) => s + p.qty, 0);
  const totalBoughtCost = matchedPurchases.reduce((s, p) => s + p.totalUSD, 0);
  const hasZeroBilledPurchase = matchedPurchases.length > 0 && totalBoughtQty > 0 && totalBoughtCost <= 0;

  // 2. Gather Item Out - Item Return net used quantity
  const hasOutMovements = (Array.isArray(itemOut) && itemOut.length > 0) || (Array.isArray(itemReturn) && itemReturn.length > 0);
  const matchedOutQty = (Array.isArray(itemOut) ? itemOut : [])
    .flatMap((io) => (io?.itemsQtyArray || []).filter((it) => matcher(it, row)))
    .reduce((s, it) => s + safeNum(it.newItemOut), 0);
  const matchedReturnQty = (Array.isArray(itemReturn) ? itemReturn : [])
    .flatMap((ir) => (ir?.itemsQtyArray || []).filter((it) => matcher(it, row)))
    .reduce((s, it) => s + safeNum(it.newItemOut), 0);
  const netOutQty = hasOutMovements ? Math.max(0, matchedOutQty - matchedReturnQty) : safeNum(row.itemOut);

  // 3. Canonical Unit Cost Resolution Order:
  //    (1) Linked Item Purchase billed rate (USD) if finite and > 0
  //    (2) PUR- row UNIT PRICE (itemCost > 0, or implied totalCost / itemQty > 0)
  //    (3) Catalog itemCostPrice (USD) if > 0
  const prItemCost = safeNum(row.itemCost);
  const prQty = safeNum(row.itemQty);
  const prTotalNeedStored = safeNum(row.totalCost);
  const impliedNeedUnitPrice = (prQty > 0 && prTotalNeedStored > 0) ? (prTotalNeedStored / prQty) : 0;
  const catalogCostUSD = safeNum(catalogItem?.itemCostPrice);

  let unitCost = 0;
  let costSource = 'none';
  let isEstimated = false;
  let costSourceTooltip = '';

  if (totalBoughtQty > 0 && totalBoughtCost > 0) {
    unitCost = totalBoughtCost / totalBoughtQty;
    costSource = 'billed';
    isEstimated = false;
    costSourceTooltip = `Billed Item Purchase rate ($${round2(unitCost).toFixed(2)})`;
  } else if (prItemCost > 0) {
    unitCost = prItemCost;
    costSource = 'pr_unit_price';
    isEstimated = hasZeroBilledPurchase;
    costSourceTooltip = hasZeroBilledPurchase
      ? `Item Purchase billed at $0.00 — using fallback Purchase Request unit price ($${round2(unitCost).toFixed(2)})`
      : `Purchase Request unit price ($${round2(unitCost).toFixed(2)})`;
  } else if (impliedNeedUnitPrice > 0) {
    unitCost = impliedNeedUnitPrice;
    costSource = 'pr_need_fallback';
    isEstimated = true;
    costSourceTooltip = hasZeroBilledPurchase
      ? `Item Purchase billed at $0.00 — using fallback Purchase Request need price ($${round2(unitCost).toFixed(2)})`
      : `Estimated from Purchase Request Total-Need ($${round2(unitCost).toFixed(2)})`;
  } else if (catalogCostUSD > 0) {
    unitCost = catalogCostUSD;
    costSource = 'catalog_fallback';
    isEstimated = true;
    costSourceTooltip = hasZeroBilledPurchase
      ? `Item Purchase billed at $0.00 — using fallback catalog cost ($${round2(unitCost).toFixed(2)})`
      : `Estimated from catalog cost price ($${round2(unitCost).toFixed(2)})`;
  }

  // 4. Total Need & Total Buy
  const rawNeedFromQty = prQty > 0 && prItemCost > 0 ? round2(prQty * prItemCost) : 0;
  const totalNeed = rawNeedFromQty > 0
    ? rawNeedFromQty
    : (prTotalNeedStored > 0 ? round2(prTotalNeedStored) : round2(prQty * unitCost));

  const buyQty = totalBoughtQty > 0 ? totalBoughtQty : safeNum(row.itemBuy);
  const totalBuy = totalBoughtCost > 0
    ? round2(totalBoughtCost)
    : (safeNum(row.totalGenerale) > 0 ? round2(row.totalGenerale) : (hasZeroBilledPurchase ? 0 : round2(buyQty * prItemCost)));

  // 5. Canonical Line Total Cost (I-OUT / actual used qty for catalog items; qty/need cost for empty-box items)
  let totalCostOut = 0;
  if (isEmptyBoxItem(row)) {
    const qtyCost = round2(prQty * unitCost);
    if (qtyCost > 0) {
      totalCostOut = qtyCost;
    } else if (prTotalNeedStored > 0) {
      totalCostOut = round2(prTotalNeedStored);
    } else if (totalBuy > 0) {
      totalCostOut = round2(totalBuy);
    } else if (netOutQty > 0 && unitCost > 0) {
      totalCostOut = round2(netOutQty * unitCost);
    }
  } else {
    totalCostOut = round2(netOutQty * unitCost);
  }

  return {
    isHeader: false,
    unitCost: round2(unitCost),
    rawUnitCost: unitCost,
    costSource,
    isEstimated,
    costSourceTooltip,
    totalNeed,
    buyQty,
    totalBuy,
    netOutQty,
    totalCostOut,
  };
}

/**
 * Canonical Purchase Order subtotal calculator (strictly sums computeProjectLineCost over visible items).
 */
export function computePurchaseOrderTotals(poRow, context = {}) {
  const visibleItems = (poRow?.items || []).filter(
    (Item) =>
      safeNum(Item.itemQty) >= 0 ||
      safeNum(Item.itemBuy) > 0 ||
      safeNum(Item.itemOut) > 0 ||
      Boolean(Item.newDescription && String(Item.newDescription).trim() !== '')
  );

  let poTotalNeed = 0;
  let poTotalBuy = 0;
  let poTotalCostOut = 0;
  let estimatedRowCount = 0;

  visibleItems.forEach((Item) => {
    const line = computeProjectLineCost(Item, context);
    if (line.isHeader) return;
    poTotalNeed += line.totalNeed;
    poTotalBuy += line.totalBuy;
    poTotalCostOut += line.totalCostOut;
    if (line.isEstimated && line.totalCostOut > 0) estimatedRowCount += 1;
  });

  return {
    poTotalNeed: round2(poTotalNeed > 0 ? poTotalNeed : safeNum(poRow?.purchaseAmount1)),
    poTotalBuy: round2(poTotalBuy > 0 ? poTotalBuy : safeNum(poRow?.purchaseAmount2)),
    poTotalCostOut: round2(poTotalCostOut),
    estimatedRowCount,
  };
}

/**
 * Canonical Project Consolidated Materials Total-Cost.
 * Guaranteed 1-to-1 parity ($0.00 variance) with the sum of all linked PUR- table subtotals.
 */
export function computeProjectConsolidatedMaterialsCost(purchaseList = [], context = {}) {
  if (!Array.isArray(purchaseList) || purchaseList.length === 0) return 0;
  const total = purchaseList.reduce((sum, po) => {
    const poSub = computePurchaseOrderTotals(po, context);
    return sum + poSub.poTotalCostOut;
  }, 0);
  return round2(total);
}
