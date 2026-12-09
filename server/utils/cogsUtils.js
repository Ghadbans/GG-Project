/**
 * Canonical Line-Item COGS & Classification Helper (Rule 150)
 *
 * Ensures consistent cost resolution across Dashboard, Reports, Invoices, and Maintenance:
 *  - Goods / Used Items: issued warehouse stock cost (`itemOut * itemCost`)
 *  - Services (`typeItem === 'Services'`) & Blank/Manual Description lines (`_id` empty / `itemName === 'empty'`):
 *    strictly from linked Item Purchase (`IP-####`) writeback (`totalGenerale` or `itemBuy * itemCost`),
 *    or `$0.00` when no `IP-####` exists — never multiplying by a stale master `itemCostPrice`.
 */

function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function isServiceType(typeItem) {
  const t = String(typeItem || '').trim().toLowerCase();
  return t === 'services' || t === 'service';
}

function buildServiceItemIdSet(storeItems) {
  const set = new Set();
  if (!Array.isArray(storeItems)) return set;
  for (const it of storeItems) {
    if (it && it._id && isServiceType(it.typeItem)) {
      set.add(String(it._id));
    }
  }
  return set;
}

function extractLineItemId(line) {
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

function isBlankOrManualLine(line) {
  if (!line) return true;
  const id = extractLineItemId(line);
  if (!id) return true;
  const nameStr = typeof line.itemName === 'string'
    ? line.itemName
    : (line.itemName?.itemName || line.itemName?.name || '');
  const norm = String(nameStr || '').trim().toLowerCase();
  return norm === '' || norm === 'empty';
}

function classifyLineItem(line, serviceItemIds) {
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
 * - Goods / Used: `itemOut * itemCost` (falls back to `itemQty` only if `itemOut` is undefined/null on legacy docs)
 * - Services & Blank/Manual: strictly linked IP-#### cost (`totalGenerale` > 0, else `itemBuy * itemCost`, else 0)
 */
function computeLineCogsUSD(line, serviceItemIds) {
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
  // Goods / Used Items: issued warehouse stock cost
  const qty = (line.itemOut !== undefined && line.itemOut !== null)
    ? safeNum(line.itemOut)
    : safeNum(line.itemQty);
  const cost = safeNum(line.itemCost);
  return Math.max(0, qty) * Math.max(0, cost);
}

function computeLineRevenueUSD(line) {
  if (!line) return 0;
  const amt = safeNum(line.itemAmount);
  if (amt > 0) return amt;
  const qty = safeNum(line.itemQty);
  const rate = safeNum(line.itemRate);
  const disc = safeNum(line.itemDiscount);
  const gross = qty * rate;
  return disc > 0 ? gross * (1 - disc / 100) : gross;
}

module.exports = {
  safeNum,
  isServiceType,
  buildServiceItemIdSet,
  extractLineItemId,
  isBlankOrManualLine,
  classifyLineItem,
  computeLineCogsUSD,
  computeLineRevenueUSD
};
