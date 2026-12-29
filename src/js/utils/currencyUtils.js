/**
 * Frontend Dynamic Dual Currency Utilities (Rule 225 / SaaS Phase 1C).
 *
 * Replaces hardcoded `$`/`USD` and `FC`/`CDF` formatting with per-tenant
 * Company/Finance `currencyConfig` while honoring immutable historical
 * transaction snapshots (`doc.currencyCode`, `doc.secondaryCurrencyCode`, `doc.exchangeRateUsed`).
 */

export const DEFAULT_CURRENCY_CONFIG = {
  enableDualCurrency: true,
  primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
  secondary: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  rateLabels: {
    dailyRateLabel: "Today's Rate",
    posRateLabel: 'POS Rate',
    paymentRateLabel: 'Paying Rate',
  },
};

export const CURRENCY_PRESETS = [
  {
    id: 'drc',
    label: 'DR Congo (USD / FC)',
    config: {
      enableDualCurrency: true,
      primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      secondary: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
      rateLabels: { dailyRateLabel: "Today's Rate", posRateLabel: 'POS Rate', paymentRateLabel: 'Paying Rate' },
    },
  },
  {
    id: 'lebanon',
    label: 'Lebanon (USD / LBP)',
    config: {
      enableDualCurrency: true,
      primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      secondary: { code: 'LBP', symbol: 'LBP', position: 'after', decimals: 0 },
      rateLabels: { dailyRateLabel: 'Market Rate', posRateLabel: 'POS Rate', paymentRateLabel: 'Payment Rate' },
    },
  },
  {
    id: 'eurozone',
    label: 'Europe (EUR / USD)',
    config: {
      enableDualCurrency: true,
      primary: { code: 'EUR', symbol: '€', position: 'after', decimals: 2 },
      secondary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      rateLabels: { dailyRateLabel: "Today's Rate", posRateLabel: 'POS Rate', paymentRateLabel: 'Paying Rate' },
    },
  },
  {
    id: 'cemac',
    label: 'Central Africa (EUR / XAF)',
    config: {
      enableDualCurrency: true,
      primary: { code: 'EUR', symbol: '€', position: 'after', decimals: 2 },
      secondary: { code: 'XAF', symbol: 'FCFA', position: 'after', decimals: 0 },
      rateLabels: { dailyRateLabel: "Today's Rate", posRateLabel: 'POS Rate', paymentRateLabel: 'Paying Rate' },
    },
  },
  {
    id: 'uae',
    label: 'UAE (AED / USD)',
    config: {
      enableDualCurrency: true,
      primary: { code: 'AED', symbol: 'AED', position: 'before', decimals: 2 },
      secondary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      rateLabels: { dailyRateLabel: "Today's Rate", posRateLabel: 'POS Rate', paymentRateLabel: 'Paying Rate' },
    },
  },
  {
    id: 'usd_only',
    label: 'Single Currency (USD Only)',
    config: {
      enableDualCurrency: false,
      primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      secondary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
      rateLabels: { dailyRateLabel: "Today's Rate", posRateLabel: 'POS Rate', paymentRateLabel: 'Paying Rate' },
    },
  },
];

export const KNOWN_CURRENCY_META = {
  USD: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', position: 'after', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', position: 'before', decimals: 2 },
  CDF: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  FC: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  LBP: { code: 'LBP', symbol: 'LBP', position: 'after', decimals: 0 },
  XAF: { code: 'XAF', symbol: 'FCFA', position: 'after', decimals: 0 },
  XOF: { code: 'XOF', symbol: 'FCFA', position: 'after', decimals: 0 },
  AED: { code: 'AED', symbol: 'AED', position: 'before', decimals: 2 },
  SAR: { code: 'SAR', symbol: 'SAR', position: 'before', decimals: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', position: 'before', decimals: 2 },
};

export function normalizeCurrencyConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const p = src.primary && typeof src.primary === 'object' ? src.primary : {};
  const s = src.secondary && typeof src.secondary === 'object' ? src.secondary : {};
  const rl = src.rateLabels && typeof src.rateLabels === 'object' ? src.rateLabels : {};
  return {
    enableDualCurrency: src.enableDualCurrency !== false,
    primary: {
      code: String(p.code || DEFAULT_CURRENCY_CONFIG.primary.code).trim().toUpperCase(),
      symbol: String(p.symbol || DEFAULT_CURRENCY_CONFIG.primary.symbol).trim(),
      position: String(p.position || DEFAULT_CURRENCY_CONFIG.primary.position).toLowerCase() === 'after' ? 'after' : 'before',
      decimals: Number.isFinite(Number(p.decimals)) ? Math.min(4, Math.max(0, Math.round(Number(p.decimals)))) : DEFAULT_CURRENCY_CONFIG.primary.decimals,
    },
    secondary: {
      code: String(s.code || DEFAULT_CURRENCY_CONFIG.secondary.code).trim().toUpperCase(),
      symbol: String(s.symbol || DEFAULT_CURRENCY_CONFIG.secondary.symbol).trim(),
      position: String(s.position || DEFAULT_CURRENCY_CONFIG.secondary.position).toLowerCase() === 'after' ? 'after' : 'before',
      decimals: Number.isFinite(Number(s.decimals)) ? Math.min(4, Math.max(0, Math.round(Number(s.decimals)))) : DEFAULT_CURRENCY_CONFIG.secondary.decimals,
    },
    rateLabels: {
      dailyRateLabel: String(rl.dailyRateLabel || DEFAULT_CURRENCY_CONFIG.rateLabels.dailyRateLabel).trim(),
      posRateLabel: String(rl.posRateLabel || DEFAULT_CURRENCY_CONFIG.rateLabels.posRateLabel).trim(),
      paymentRateLabel: String(rl.paymentRateLabel || DEFAULT_CURRENCY_CONFIG.rateLabels.paymentRateLabel).trim(),
    },
  };
}

export function resolveCurrencyMeta(currencyCode, currencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyConfig);
  const code = String(currencyCode || '').trim().toUpperCase();
  if (!code) return cfg.primary;
  if (code === cfg.primary.code) return cfg.primary;
  if (code === cfg.secondary.code || (code === 'FC' && cfg.secondary.code === 'CDF')) return cfg.secondary;
  if (KNOWN_CURRENCY_META[code]) return KNOWN_CURRENCY_META[code];
  return { code, symbol: code, position: 'before', decimals: 2 };
}

export function formatAmountWithMeta(val, meta) {
  const num = Number(val || 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  const dec = Number.isFinite(Number(meta?.decimals)) ? Number(meta.decimals) : 2;
  const formatted = safeNum.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  const sym = String(meta?.symbol || '$').trim();
  const pos = meta?.position === 'after' ? 'after' : 'before';
  const needsSpace = sym.length > 1;
  if (pos === 'after') {
    return `${formatted} ${sym}`;
  }
  return needsSpace ? `${sym} ${formatted}` : `${sym}${formatted}`;
}

export function formatPrimaryAmount(val, currencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyConfig);
  return formatAmountWithMeta(val, cfg.primary);
}

export function formatSecondaryAmount(val, currencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyConfig);
  return formatAmountWithMeta(val, cfg.secondary);
}

export function formatDocumentPrimaryAmount(val, doc, currencyConfig) {
  const code = String(doc?.currencyCode || doc?.currency || '').trim().toUpperCase();
  const meta = resolveCurrencyMeta(code, currencyConfig);
  return formatAmountWithMeta(val, meta);
}

export function formatDocumentSecondaryAmount(val, doc, currencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyConfig);
  const code = String(doc?.secondaryCurrencyCode || '').trim().toUpperCase();
  const meta = code ? resolveCurrencyMeta(code, cfg) : cfg.secondary;
  return formatAmountWithMeta(val, meta);
}
