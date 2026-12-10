/**
 * Shared Client-Side Bank & Mobile Money Fee Helpers (Rule 154)
 * Mirrors server/utils/bankFeeUtils.js so previews match backend calculations to the cent.
 */

export function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function safePosNum(v) {
  const n = parseFloat(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function computeClientBankFee(account, direction = 'deposit', grossUSD = 0, grossFC = 0) {
  const gUSD = safePosNum(grossUSD);
  const gFC = safePosNum(grossFC);
  if (!account || typeof account !== 'object') {
    return { feeUSD: 0, feeFC: 0, snapshot: null };
  }

  const isDeposit = String(direction).toLowerCase() === 'deposit';
  const feeType = String(
    isDeposit ? account.depositFeeType : account.withdrawalFeeType || 'NONE'
  ).toUpperCase();
  const flatUSD = safePosNum(isDeposit ? account.depositFeeFlatUSD : account.withdrawalFeeFlatUSD);
  const flatFC = safePosNum(isDeposit ? account.depositFeeFlatFC : account.withdrawalFeeFlatFC);
  const pct = safePosNum(isDeposit ? account.depositFeePercent : account.withdrawalFeePercent);

  let feeUSD = 0;
  let feeFC = 0;

  if (feeType === 'FLAT' || feeType === 'BOTH') {
    if (gUSD > 0) feeUSD += flatUSD;
    if (gFC > 0) feeFC += flatFC;
  }
  if (feeType === 'PERCENT' || feeType === 'BOTH') {
    if (gUSD > 0 && pct > 0) feeUSD += (gUSD * pct) / 100;
    if (gFC > 0 && pct > 0) feeFC += (gFC * pct) / 100;
  }

  feeUSD = round2(feeUSD);
  feeFC = round2(feeFC);

  return {
    feeUSD,
    feeFC,
    snapshot: {
      accountId: account._id ? String(account._id) : '',
      accountName: String(account.name || '').trim().toUpperCase(),
      direction: isDeposit ? 'deposit' : 'withdrawal',
      feeType,
      flatUSD,
      flatFC,
      percent: pct,
      calculatedUSD: feeUSD,
      calculatedFC: feeFC,
      capturedAt: new Date().toISOString(),
    },
  };
}

export function formatFeeRuleLabel(account, direction = 'deposit') {
  if (!account) return 'None';
  const isDeposit = direction === 'deposit';
  const type = String(
    isDeposit ? account.depositFeeType : account.withdrawalFeeType || 'NONE'
  ).toUpperCase();
  if (type === 'NONE') return 'No Fee';
  const flatUSD = safePosNum(isDeposit ? account.depositFeeFlatUSD : account.withdrawalFeeFlatUSD);
  const flatFC = safePosNum(isDeposit ? account.depositFeeFlatFC : account.withdrawalFeeFlatFC);
  const pct = safePosNum(isDeposit ? account.depositFeePercent : account.withdrawalFeePercent);
  const parts = [];
  if (type === 'FLAT' || type === 'BOTH') {
    if (flatUSD > 0) parts.push(`$${flatUSD.toFixed(2)}`);
    if (flatFC > 0) parts.push(`FC ${flatFC.toLocaleString()}`);
  }
  if ((type === 'PERCENT' || type === 'BOTH') && pct > 0) {
    parts.push(`${pct}%`);
  }
  return parts.length > 0 ? parts.join(' + ') : 'No Fee';
}

export function formatSupportedCurrenciesLabel(code) {
  if (code === 'USD') return 'USD Only';
  if (code === 'FC') return 'FC Only';
  return 'USD & FC';
}
