/**
 * Canonical Daily Cash Normalization & Dual-Currency Utilities (Rule 153)
 *
 * Enforces strict FC / USD separation (never merges FC / rate into USD totals),
 * preserves 100% exact `note: "POS"` linkage for ReportPos.js (`DAILY REPORT`),
 * and classifies 3 treasury buckets:
 *   - 'Physical Cash'
 *   - 'POS'
 *   - 'Bank / Mobile Money' (WHISH, TMB, SOFI, RAWBANK, etc.)
 */

const BANK_ACCOUNT_KEYWORDS = ['WHISH', 'TMB', 'SOFI', 'RAWBANK', 'BANK', 'EQUITY', 'ILLICOCASH', 'MPESA', 'AIRTEL', 'ORANGE'];

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function parseCleanNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val).replace(/,/g, '').trim();
  if (!cleaned) return 0;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function inferCashAccountType(row) {
  if (!row || typeof row !== 'object') return 'Physical Cash';
  if (row.posTerminalId || row.posTerminalName) return 'POS';
  const explicit = String(row.accountType || '').trim();
  if (explicit === 'POS' || explicit === 'Physical Cash' || explicit === 'Bank / Mobile Money') {
    return explicit;
  }
  const noteUpper = String(row.note || '').trim().toUpperCase();
  if (noteUpper === 'POS' || noteUpper.startsWith('POS ')) return 'POS';
  if (BANK_ACCOUNT_KEYWORDS.some((kw) => noteUpper === kw || noteUpper.startsWith(kw + ' ') || noteUpper.includes(kw))) {
    return 'Bank / Mobile Money';
  }
  return 'Physical Cash';
}

function normalizeCashAmountRows(amountArr, defaultRate = 0) {
  if (!Array.isArray(amountArr)) return [];
  const safeDefaultRate = parseCleanNumber(defaultRate);

  return amountArr.map((raw, idx) => {
    const row = raw && typeof raw === 'object' ? raw : {};
    const amountFC = round2(parseCleanNumber(row.amountFC));
    const amountUsd = round2(parseCleanNumber(row.amountUsd));
    const rowRate = parseCleanNumber(row.rate) || safeDefaultRate;
    const accountType = inferCashAccountType(row);
    // CRITICAL (ReportPos.js & Rule 161):
    // - Multi-POS terminal rows preserve posTerminalId, posTerminalName, cashierName, and cashier note.
    // - Legacy single-POS float rows without posTerminalName preserve exact note === "POS".
    const posTerminalId = row.posTerminalId ? String(row.posTerminalId).trim() : '';
    const posTerminalName = row.posTerminalName ? String(row.posTerminalName).trim().toUpperCase() : '';
    const cashierName = row.cashierName ? String(row.cashierName).trim().toUpperCase() : '';
    let note = String(row.note !== undefined && row.note !== null ? row.note : '').trim().toUpperCase();
    if (accountType === 'POS') {
      if (posTerminalName) {
        note = note || cashierName || posTerminalName;
      } else {
        note = 'POS';
      }
    }
    return {
      ...row,
      idRow: row.idRow || `row-${idx + 1}`,
      amountFC,
      amountUsd,
      rate: rowRate,
      // Strictly USD on the row total — NEVER convert FC/rate into USD
      total: amountUsd,
      note,
      accountType,
      ...(posTerminalId ? { posTerminalId } : {}),
      ...(posTerminalName ? { posTerminalName } : {}),
      ...(cashierName ? { cashierName } : {}),
    };
  });
}

function computeCashDualTotals(amountArr) {
  const rows = Array.isArray(amountArr) ? amountArr : [];
  let totalCashFC = 0;
  let totalCashUSD = 0;
  const buckets = {
    physicalCash: { fc: 0, usd: 0 },
    posFloat: { fc: 0, usd: 0 },
    bankMobile: { fc: 0, usd: 0 },
  };

  for (const row of rows) {
    const fc = parseCleanNumber(row?.amountFC);
    const usd = row?.amountUsd !== undefined && row?.amountUsd !== null && row?.amountUsd !== ''
      ? parseCleanNumber(row.amountUsd)
      : (fc === 0 ? parseCleanNumber(row?.total) : 0);

    totalCashFC += fc;
    totalCashUSD += usd;

    const acctType = inferCashAccountType(row);
    if (acctType === 'POS') {
      buckets.posFloat.fc += fc;
      buckets.posFloat.usd += usd;
    } else if (acctType === 'Bank / Mobile Money') {
      buckets.bankMobile.fc += fc;
      buckets.bankMobile.usd += usd;
    } else {
      buckets.physicalCash.fc += fc;
      buckets.physicalCash.usd += usd;
    }
  }

  return {
    totalCashFC: round2(totalCashFC),
    totalCashUSD: round2(totalCashUSD),
    buckets: {
      physicalCash: { fc: round2(buckets.physicalCash.fc), usd: round2(buckets.physicalCash.usd) },
      posFloat: { fc: round2(buckets.posFloat.fc), usd: round2(buckets.posFloat.usd) },
      bankMobile: { fc: round2(buckets.bankMobile.fc), usd: round2(buckets.bankMobile.usd) },
    },
  };
}

function getUtcDayRange(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return null;
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0));
  return { start, end };
}

module.exports = {
  BANK_ACCOUNT_KEYWORDS,
  round2,
  parseCleanNumber,
  inferCashAccountType,
  normalizeCashAmountRows,
  computeCashDualTotals,
  getUtcDayRange,
};
