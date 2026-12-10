/**
 * Cost-vs-Selling-Price Guardrail for Item Purchases (Rule 157 / v3.7.61)
 *
 * Applies STRICTLY to registered Store items whose type is `Goods` or `Used Item`
 * (`typeItem === 'Goods'` or `isUsed === true` or `condition === 'Used'`).
 * Completely skips `Services` (`typeItem === 'Services'`) and non-registered ad-hoc lines.
 */

function isGuardedGoodsOrUsedItem(masterItem) {
  if (!masterItem || !masterItem._id) return false;
  const typeLower = String(masterItem.typeItem || '').trim().toLowerCase();
  if (typeLower === 'services' || typeLower === 'service') return false;
  if (typeLower === 'goods' || typeLower === 'product') return true;
  if (masterItem.isUsed === true) return true;
  const condLower = String(masterItem.condition || '').trim().toLowerCase();
  if (condLower === 'used') return true;
  return false;
}

function resolveNormalizedUnitCostUSD(line) {
  if (!line) return 0;
  const directRate = parseFloat(line.itemRate || 0);
  if (Number.isFinite(directRate) && directRate > 0) {
    return Math.round(directRate * 10000) / 10000;
  }
  const qty = parseFloat(line.itemQty || 0);
  const totalUSD = parseFloat(line.totalAmountUSD || line.fcConvertToUsdTotal || line.totalAmount || 0);
  if (Number.isFinite(qty) && qty > 0 && Number.isFinite(totalUSD) && totalUSD > 0) {
    return Math.round((totalUSD / qty) * 10000) / 10000;
  }
  const totalFC = parseFloat(line.totalAmountFC || 0);
  const taux = parseFloat(line.Taux || 0);
  if (Number.isFinite(qty) && qty > 0 && Number.isFinite(totalFC) && totalFC > 0 && Number.isFinite(taux) && taux > 0) {
    return Math.round(((totalFC / taux) / qty) * 10000) / 10000;
  }
  return 0;
}

function computeSuggestedSellingPrice(unitCost, registeredCost = 0, registeredSelling = 0) {
  const safeCost = Number(unitCost);
  if (!Number.isFinite(safeCost) || safeCost <= 0) return 0;
  const prevMult = (Number(registeredCost) > 0 && Number(registeredSelling) > Number(registeredCost))
    ? (Number(registeredSelling) / Number(registeredCost))
    : 1.2;
  const preserved = Math.round(safeCost * prevMult * 100) / 100;
  const plus20 = Math.round(safeCost * 1.2 * 100) / 100;
  let suggested = Math.max(preserved, plus20);
  if (suggested <= safeCost) {
    suggested = Math.round((safeCost + 0.01) * 100) / 100;
  }
  return suggested;
}

function evaluatePurchaseLinePriceGuard(line, masterItem) {
  if (!isGuardedGoodsOrUsedItem(masterItem)) {
    return {
      guarded: false,
      status: 'skip',
      blocked: false,
      lowMargin: false,
      unitCost: 0,
      sellingPrice: 0,
      effectiveSellingPrice: 0,
      hasValidNewSelling: false,
      newSellingPrice: null,
      marginPct: null,
      suggestedSellingPrice: null,
      itemName: masterItem?.itemName || line?.itemName?.itemName || '',
      message: ''
    };
  }

  const itemName = masterItem.itemName || line?.itemName?.itemName || 'Item';
  const unitCost = resolveNormalizedUnitCostUSD(line);
  const registeredSelling = Number.isFinite(parseFloat(masterItem.itemSellingPrice))
    ? parseFloat(masterItem.itemSellingPrice)
    : 0;
  const registeredCost = Number.isFinite(parseFloat(masterItem.itemCostPrice))
    ? parseFloat(masterItem.itemCostPrice)
    : 0;

  if (unitCost <= 0) {
    return {
      guarded: true,
      status: 'ok',
      blocked: false,
      lowMargin: false,
      unitCost: 0,
      sellingPrice: registeredSelling,
      effectiveSellingPrice: registeredSelling,
      hasValidNewSelling: false,
      newSellingPrice: null,
      marginPct: null,
      suggestedSellingPrice: null,
      itemName,
      message: ''
    };
  }

  const rawNew = (line?.newSellingPrice !== undefined && line?.newSellingPrice !== null && String(line.newSellingPrice).trim() !== '')
    ? parseFloat(line.newSellingPrice)
    : null;
  const hasValidNewSelling = Number.isFinite(rawNew) && rawNew > unitCost;
  const effectiveSelling = hasValidNewSelling ? rawNew : registeredSelling;
  const suggestedSellingPrice = computeSuggestedSellingPrice(unitCost, registeredCost, registeredSelling);

  if (effectiveSelling <= 0 || unitCost >= effectiveSelling) {
    return {
      guarded: true,
      status: 'blocked',
      blocked: true,
      lowMargin: false,
      unitCost,
      sellingPrice: registeredSelling,
      effectiveSellingPrice: effectiveSelling,
      hasValidNewSelling: false,
      newSellingPrice: Number.isFinite(rawNew) ? rawNew : null,
      marginPct: effectiveSelling > 0 ? Math.round(((effectiveSelling - unitCost) / effectiveSelling) * 1000) / 10 : -100,
      suggestedSellingPrice,
      itemName,
      message: `Cost ($${unitCost.toFixed(2)}) cannot be equal to or higher than Selling Price ($${registeredSelling.toFixed(2)}) for ${itemName}`
    };
  }

  const marginPct = Math.round(((effectiveSelling - unitCost) / effectiveSelling) * 1000) / 10;
  const lowMargin = marginPct > 0 && marginPct < 10;

  return {
    guarded: true,
    status: lowMargin ? 'low_margin' : 'ok',
    blocked: false,
    lowMargin,
    unitCost,
    sellingPrice: registeredSelling,
    effectiveSellingPrice: effectiveSelling,
    hasValidNewSelling,
    newSellingPrice: hasValidNewSelling ? Math.round(rawNew * 100) / 100 : null,
    marginPct,
    suggestedSellingPrice,
    itemName,
    message: lowMargin ? `Low Margin: ${marginPct.toFixed(1)}%` : ''
  };
}

module.exports = {
  isGuardedGoodsOrUsedItem,
  resolveNormalizedUnitCostUSD,
  computeSuggestedSellingPrice,
  evaluatePurchaseLinePriceGuard
};
