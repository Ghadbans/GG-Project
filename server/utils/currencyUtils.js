/**
 * Shared Server-Side Dynamic Dual Currency Utilities (Rule 225 / SaaS Phase 1C).
 *
 * Ensures PDF generation and backend transaction snapshot stamping honor:
 * 1. Historical transaction snapshots (`doc.currencyCode`, `doc.secondaryCurrencyCode`, `doc.exchangeRateUsed`)
 *    so changing a tenant's currency or rate never alters historical records.
 * 2. Per-tenant `companyProfile.currencyConfig` (code, symbol, position, decimals).
 */

const DEFAULT_CURRENCY_CONFIG = {
  enableDualCurrency: true,
  primary: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
  secondary: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  rateLabels: {
    dailyRateLabel: "Today's Rate",
    posRateLabel: 'POS Rate',
    paymentRateLabel: 'Paying Rate',
  },
};

const KNOWN_CURRENCY_META = {
  USD: { code: 'USD', symbol: '$', position: 'before', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', position: 'after', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', position: 'before', decimals: 2 },
  CDF: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  FC: { code: 'CDF', symbol: 'FC', position: 'before', decimals: 0 },
  LBP: { code: 'LBP', symbol: 'LBP', position: 'after', decimals: 0 },
  XAF: { code: 'XAF', symbol: 'FCFA', position: 'after', decimals: 0 },
  XOF: { code: 'XOF', symbol: 'FCFA', position: 'after', decimals: 0 },
  AED: { code: 'AED', symbol: 'AED', position: 'after', decimals: 2 },
  SAR: { code: 'SAR', symbol: 'SAR', position: 'after', decimals: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', position: 'before', decimals: 2 },
};

function normalizeCurrencyConfig(raw) {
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

function resolveCurrencyMeta(currencyCode, currencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyConfig);
  const code = String(currencyCode || '').trim().toUpperCase();
  if (!code) return cfg.primary;
  if (code === cfg.primary.code) return cfg.primary;
  if (code === cfg.secondary.code || (code === 'FC' && cfg.secondary.code === 'CDF')) return cfg.secondary;
  if (KNOWN_CURRENCY_META[code]) return KNOWN_CURRENCY_META[code];
  return { code, symbol: code, position: 'before', decimals: 2 };
}

function formatAmountWithMeta(val, meta) {
  const num = Number(val || 0);
  const dec = Number.isFinite(Number(meta?.decimals)) ? Number(meta.decimals) : 2;
  const formatted = num.toLocaleString('en-US', {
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

function formatMoneyServer(val, currencyCode, currencyConfig) {
  const meta = resolveCurrencyMeta(currencyCode, currencyConfig);
  return formatAmountWithMeta(val, meta);
}

/**
 * Resolves the authoritative currency metadata for a saved transaction document:
 * uses the document's immutable `currencyCode` snapshot first, falling back to
 * legacy `doc.currency` or the tenant's active `currencyConfig.primary`.
 */
function resolveDocumentPrimaryCurrency(doc, currencyConfig) {
  const snapshotCode = String(doc?.currencyCode || doc?.currency || '').trim().toUpperCase();
  return resolveCurrencyMeta(snapshotCode, currencyConfig);
}

module.exports = {
  DEFAULT_CURRENCY_CONFIG,
  KNOWN_CURRENCY_META,
  normalizeCurrencyConfig,
  resolveCurrencyMeta,
  formatAmountWithMeta,
  formatMoneyServer,
  resolveDocumentPrimaryCurrency,
};
