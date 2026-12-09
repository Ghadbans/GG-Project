/**
 * Canonical Line-Item COGS, Classification & IP-#### Writeback Helpers (Rule 150)
 *
 * Mirrors `server/utils/cogsUtils.js` so Invoice Detail, Maintenance Detail,
 * Professional Report Center, and Dashboard reconcile 100%:
 *  - Goods / Used Items: issued warehouse stock cost (`itemOut * itemCost`)
 *  - Services (`typeItem === 'Services'`) & Blank/Manual Description lines:
 *    strictly from linked Item Purchase (`IP-####`) writeback (`totalGenerale` or `itemBuy * itemCost`),
 *    or `$0.00` when no `IP-####` exists.
 */

export function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function isServiceType(typeItem) {
  const t = String(typeItem || '').trim().toLowerCase();
  return t === 'services' || t === 'service';
}

export function buildServiceItemIdSet(storeItems) {
  const set = new Set();
  if (!Array.isArray(storeItems)) return set;
  for (const it of storeItems) {
    if (it && it._id && isServiceType(it.typeItem)) {
      set.add(String(it._id));
    }
  }
  return set;
}

export function extractLineItemId(line) {
  if (!line || !line.itemName) return '';
  if (typeof line.itemName === 'object') {
    return line.itemName._id ? String(line.itemName._id).trim() : '';
  }
  if (typeof line.itemName === 'string') {
    const s = line.itemName.trim();
    return /^[0-9a-fA-F]{24}$/.test(s) ? s : '';
  }
  return '';
}

export function isBlankOrManualLine(line) {
  if (!line) return true;
  const id = extractLineItemId(line);
  if (!id) return true;
  const nameStr = typeof line.itemName === 'string'
    ? line.itemName
    : (line.itemName?.itemName || line.itemName?.name || '');
  const norm = String(nameStr || '').trim().toLowerCase();
  return norm === '' || norm === 'empty';
}

export function classifyLineItem(line, serviceItemIds) {
  if (isBlankOrManualLine(line)) return 'blank';
  const id = extractLineItemId(line);
  if (id && serviceItemIds && typeof serviceItemIds.has === 'function' && serviceItemIds.has(id)) {
    return 'service';
  }
  if (isServiceType(line?.typeItem) || isServiceType(line?.itemName?.typeItem)) {
    return 'service';
  }
  return 'goods';
}

/**
 * Compute canonical COGS for a single Invoice / Maintenance line item.
 */
export function computeLineCogsUSD(line, serviceItemIds) {
  if (!line) return 0;
  const kind = classifyLineItem(line, serviceItemIds);
  if (kind === 'service' || kind === 'blank') {
    const totalGen = safeNum(line.totalGenerale);
    if (totalGen > 0) return totalGen;
    const buyQty = safeNum(line.itemBuy);
    const cost = safeNum(line.itemCost);
    if (buyQty > 0 && cost > 0) return buyQty * cost;
    return 0;
  }
  const qty = (line.itemOut !== undefined && line.itemOut !== null)
    ? safeNum(line.itemOut)
    : safeNum(line.itemQty);
  const cost = safeNum(line.itemCost);
  return Math.max(0, qty) * Math.max(0, cost);
}

/**
 * Resolve effective unit cost in USD for an Item Purchase (`IP-####`) line,
 * supporting both direct USD `itemRate` and FC-converted `totalAmountUSD / itemQty`.
 */
export function resolvePurchaseLineUnitCostUSD(ipLine) {
  if (!ipLine) return 0;
  const directRate = parseFloat(ipLine.itemRate || 0);
  if (Number.isFinite(directRate) && directRate > 0) return directRate;
  const qty = parseFloat(ipLine.itemQty || 0);
  const totalUsd = parseFloat(ipLine.totalAmountUSD || ipLine.fcConvertToUsdTotal || ipLine.totalAmount || 0);
  if (Number.isFinite(qty) && qty > 0 && Number.isFinite(totalUsd) && totalUsd > 0) {
    return Math.round((totalUsd / qty) * 10000) / 10000;
  }
  return 0;
}

/**
 * Match a target line (from Maintenance / Invoice / Purchase Request) against
 * an array of Item Purchase lines using idRow -> itemName._id -> normalized description.
 */
export function findMatchingPurchaseLine(targetItem, purchaseLines) {
  if (!targetItem || !Array.isArray(purchaseLines)) return undefined;
  if (targetItem.idRow) {
    const byRow = purchaseLines.find(p => p && p.idRow && String(p.idRow) === String(targetItem.idRow));
    if (byRow) return byRow;
  }
  const targetId = extractLineItemId(targetItem);
  if (targetId) {
    const byId = purchaseLines.find(p => extractLineItemId(p) === targetId);
    if (byId) return byId;
  }
  const normDesc = String(targetItem.itemDescription || targetItem.newDescription || '').trim().toUpperCase();
  if (normDesc) {
    return purchaseLines.find(p => {
      const pDesc = String(p?.itemDescription || p?.newDescription || '').trim().toUpperCase();
      return pDesc && pDesc === normDesc;
    });
  }
  return undefined;
}
