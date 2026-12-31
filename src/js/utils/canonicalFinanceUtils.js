/**
 * Canonical financial calculation helpers mirrored 1-to-1 from server/routes/dashboardRoutes.js
 * so every report in Professional Report Center reconciles with the main Dashboard ($0.00 variance).
 */

export const EXCLUDED_INVOICE_STATUSES = new Set([
  'draft',
  'decline',
  'declined',
  'void',
  'voided',
  'free of charge',
  'cancelled',
  'canceled',
]);

export const ACTIVE_POS_STATUSES = new Set([
  'paid',
  'partially-paid',
  'partially_paid',
  'partially-refunded',
  'partially_refunded',
]);

export const EXCLUDED_PURCHASE_STATUSES = new Set([
  'void',
  'voided',
  'cancelled',
  'canceled',
  'draft',
]);

export function safeNum(val) {
  if (val === null || val === undefined || val === '') return 0;
  const n = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function round2(val) {
  return Math.round(safeNum(val) * 100) / 100;
}

export function resolveRate(docRate, fallbackRate = 2800) {
  const r = safeNum(docRate);
  if (r > 0) return r;
  const fb = safeNum(fallbackRate);
  if (fb > 0) return fb;
  return 2800;
}

export function hasTvaFlag(item) {
  return Boolean(
    item && (item.CheckTvA || item.checkTvA || item.CheckTva || item.hasTVA || item.tva || item.TVA)
  );
}

export function resolveExplicitTax(item) {
  if (!item) return 0;
  return safeNum(
    item.tax || item.taxUSD || item.taxUSd || item.taxAmount || item.vatAmount || item.TvaAmount || 0
  );
}

export function resolveVatInclusive(item, grossUSD) {
  const explicit = resolveExplicitTax(item);
  if (explicit > 0) return explicit;
  if (hasTvaFlag(item) && grossUSD > 0) {
    return grossUSD * (16 / 116);
  }
  return 0;
}

export function resolveCategoryName(cat) {
  if (!cat) return 'General';
  if (typeof cat === 'string') return cat.trim() || 'General';
  return String(cat.expensesCategory || cat.name || 'General').trim();
}

/**
 * Rule 174: Employee salary advances/deductions settled via payroll stay in Cash Out
 * on the date cash leaves the box, but are excluded from Daily Expenses OpEx because
 * full gross earned payroll is recognized under Payroll Expenses (prevents double-counting).
 */
export function isPayrollAdvanceOrDeductionExpense(exp) {
  if (!exp) return false;
  const acct = String(exp.accountName || '').trim().toUpperCase();
  if (acct !== 'EMPLOYEE') return false;
  const cat = resolveCategoryName(exp.expenseCategory).toUpperCase();
  if (!cat) return false;
  return (
    cat.includes('ADVANCED') || cat.includes('ACCOMPTE') || cat.includes('AVANCE') ||
    cat.includes('DEDUCTION') ||
    cat.includes('LOAN') || cat.includes('PRET') ||
    cat.includes('ITEM LOST') || cat.includes('LOST') || cat.includes('PERDU') ||
    cat.includes('FOOD') || cat.includes('NOURRITURE') ||
    cat.includes('TRANSPORT') ||
    cat.includes('BONUS') || cat.includes('PRIME') || cat.includes('RECOMPENSE')
  );
}

export function computeGrossPayrollUSD(pr, branchRate = 2800) {
  const effRate = resolveRate(pr?.rate, branchRate);
  const totalPaidFC = safeNum(pr?.totalPaid);
  const grossEarnedFC = totalPaidFC > 0
    ? totalPaidFC
    : Math.max(0, safeNum(pr?.totalActualEarning) + safeNum(pr?.bonus));
  if (grossEarnedFC > 0 && effRate > 0) {
    return round2(grossEarnedFC / effRate);
  }
  const netUSD = safeNum(pr?.totalPaidDollars);
  if (netUSD > 0) return round2(netUSD);
  const netFC = safeNum(pr?.totalNet);
  return (netFC > 0 && effRate > 0) ? round2(netFC / effRate) : 0;
}

export function computePayrollCashOutUSD(pr, branchRate = 2800) {
  const statusStr = String(pr?.status || '').trim();
  if (statusStr === 'UnPaid') return 0;
  const effRate = resolveRate(pr?.rate, branchRate);
  const rawPayUSD = safeNum(pr?.amountPayUSD);
  const rawPayFC = safeNum(pr?.amountPayFC);
  if (rawPayUSD > 0 || rawPayFC > 0) {
    return round2(rawPayUSD + (rawPayFC / effRate));
  }
  if (statusStr === 'Paid') {
    const netUSD = safeNum(pr?.totalPaidDollars);
    if (netUSD > 0) return round2(netUSD);
    const netFC = safeNum(pr?.totalNet);
    return (netFC > 0 && effRate > 0) ? round2(netFC / effRate) : 0;
  }
  return 0;
}

export function computePosMetricsUSD(pos, branchRate = 2800) {
  const rate = resolveRate(pos?.rate, branchRate);
  const rawGrossUSD = safeNum(pos?.totalInvoice || pos?.TotalAmountPaid) / rate;
  const refundedUSD = safeNum(pos?.refundedAmountUSD) > 0
    ? safeNum(pos?.refundedAmountUSD)
    : (safeNum(pos?.refundedAmountFC) / rate);
  const grossUSD = Math.max(0, rawGrossUSD - refundedUSD);

  const rawTaxUSD = safeNum(pos?.tax) > 0 ? (safeNum(pos?.tax) / rate) : 0;
  const scaledTaxUSD = (rawTaxUSD > 0 && rawGrossUSD > 0 && refundedUSD > 0)
    ? rawTaxUSD * (grossUSD / rawGrossUSD)
    : rawTaxUSD;
  const vatUSD = scaledTaxUSD > 0
    ? Math.min(scaledTaxUSD, grossUSD)
    : (hasTvaFlag(pos) && grossUSD > 0 ? grossUSD * (16 / 116) : 0);
  const netRevenueUSD = Math.max(0, grossUSD - vatUSD);

  const rawCashPaidUSD = safeNum(pos?.TotalAmountPaid) > 0
    ? Math.min(safeNum(pos?.TotalAmountPaid), safeNum(pos?.totalInvoice) || safeNum(pos?.TotalAmountPaid)) / rate
    : rawGrossUSD;
  const refundedCashUSD = safeNum(pos?.refundedCashUSD) > 0
    ? safeNum(pos?.refundedCashUSD)
    : (safeNum(pos?.refundedCashFC) / rate);
  const netCashUSD = Math.max(0, rawCashPaidUSD - refundedCashUSD);

  const items = Array.isArray(pos?.items) ? pos.items : [];
  const totalCostFC = items.reduce((sum, it) => {
    const netQty = Math.max(0, safeNum(it?.itemQty) - safeNum(it?.refundedQty));
    return sum + (netQty * Math.max(0, safeNum(it?.itemCost)));
  }, 0);
  const cogsUSD = totalCostFC / rate;

  return {
    rate,
    rawGrossUSD: round2(rawGrossUSD),
    refundedUSD: round2(refundedUSD),
    grossUSD: round2(grossUSD),
    vatUSD: round2(vatUSD),
    netRevenueUSD: round2(netRevenueUSD),
    netCashUSD: round2(netCashUSD),
    cogsUSD: round2(cogsUSD),
  };
}

export function resolveItemPurchaseTotalUSD(ip, branchRate = 2800) {
  if (!ip) return 0;
  if (ip.totalUSD !== undefined && ip.totalUSD !== null && ip.totalUSD !== '') {
    const usd = safeNum(ip.totalUSD);
    if (usd > 0) return usd;
  }
  const total = safeNum(ip.total);
  if (total > 0) return total;
  const fc = safeNum(ip.totalFC);
  if (fc > 0) return fc / resolveRate(ip.rate, branchRate);
  return 0;
}

export function resolveItemPurchasePaymentUSD(p, branchRate = 2800) {
  if (!p) return 0;
  const explicitUSD = safeNum(p.totalUSD);
  if (explicitUSD > 0) return explicitUSD;
  const usdPart = safeNum(p.amount);
  const fcPart = safeNum(p.amountFC);
  if (fcPart > 0) {
    return usdPart + (fcPart / resolveRate(p.rate, branchRate));
  }
  return usdPart;
}
