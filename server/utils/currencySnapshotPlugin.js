const mongoose = require('mongoose');
const { DEFAULT_TENANT_ID, getCurrentTenantId, normalizeTenantId } = require('./tenantContext');
const { DEFAULT_CURRENCY_CONFIG, normalizeCurrencyConfig } = require('./currencyUtils');

// 14 transactional collections that receive immutable currency snapshots on creation
const TRANSACTION_COLLECTION_KEYS = new Set([
  'invoice',
  'invoices',
  'estimation',
  'estimations',
  'quotation',
  'quotations',
  'payment',
  'payments',
  'pos',
  'dailyexpense',
  'dailyexpenses',
  'expense',
  'expenses',
  'itempurchase',
  'itempurchases',
  'itemreturn',
  'itemreturns',
  'purchaseorder',
  'purchaseorders',
  'purchase',
  'purchases',
  'payroll',
  'payrolls',
  'cash',
  'banktransfer',
  'banktransfers',
]);

const CACHE_TTL_MS = 30 * 1000;
const currencyConfigCache = new Map();

function invalidateCurrencyConfigCache(tenantId) {
  if (!tenantId) {
    currencyConfigCache.clear();
  } else {
    currencyConfigCache.delete(normalizeTenantId(tenantId));
  }
}

async function getTenantCurrencyConfigCached(tenantId) {
  const tid = normalizeTenantId(tenantId || getCurrentTenantId() || DEFAULT_TENANT_ID);
  const now = Date.now();
  const cached = currencyConfigCache.get(tid);
  if (cached && now < cached.expiresAt) {
    return cached.config;
  }

  if (mongoose.connection.readyState !== 1) {
    return DEFAULT_CURRENCY_CONFIG;
  }

  try {
    const CompanyProfile = mongoose.models.companyProfileSchema;
    if (!CompanyProfile) return DEFAULT_CURRENCY_CONFIG;
    const doc = await CompanyProfile.findOne({}).select('currencyConfig').lean();
    const cfg = normalizeCurrencyConfig(doc?.currencyConfig);
    if (currencyConfigCache.size > 500) {
      const oldestKey = currencyConfigCache.keys().next().value;
      if (oldestKey) currencyConfigCache.delete(oldestKey);
    }
    currencyConfigCache.set(tid, { config: cfg, expiresAt: now + CACHE_TTL_MS });
    return cfg;
  } catch (_) {
    return DEFAULT_CURRENCY_CONFIG;
  }
}

function isTransactionalSchema(schema) {
  const coll = String(schema.get('collection') || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  return Boolean(coll && TRANSACTION_COLLECTION_KEYS.has(coll));
}

/**
 * Global Mongoose plugin (Rule 225 / SaaS Phase 1C):
 * Adds additive `currencyCode`, `secondaryCurrencyCode`, and `exchangeRateUsed` fields to all
 * 14 transactional collections and stamps them immutably on initial creation (`this.isNew`)
 * so future currency or exchange-rate changes never alter historical documents.
 */
function currencySnapshotPlugin(schema) {
  if (!isTransactionalSchema(schema)) return;

  if (!schema.path('currencyCode')) {
    schema.add({
      currencyCode: { type: String, trim: true, uppercase: true, default: '' },
    });
  }
  if (!schema.path('secondaryCurrencyCode')) {
    schema.add({
      secondaryCurrencyCode: { type: String, trim: true, uppercase: true, default: '' },
    });
  }
  if (!schema.path('exchangeRateUsed')) {
    schema.add({
      exchangeRateUsed: { type: Number, default: null },
    });
  }

  schema.pre('save', async function stampCurrencySnapshotPreSave(next) {
    try {
      if (!this.isNew) return next();

      const needsPrimary = !this.currencyCode;
      const needsSecondary = !this.secondaryCurrencyCode;
      if (needsPrimary || needsSecondary) {
        const cfg = await getTenantCurrencyConfigCached(this.tenantId);
        if (needsPrimary) {
          this.currencyCode = String(this.currency || cfg.primary.code || 'USD').trim().toUpperCase();
        }
        if (needsSecondary) {
          this.secondaryCurrencyCode = String(cfg.secondary.code || 'CDF').trim().toUpperCase();
        }
      }

      if (this.exchangeRateUsed === null || this.exchangeRateUsed === undefined) {
        const docRate = Number(this.rate || this.Taux || this.paymentRate || 0);
        if (Number.isFinite(docRate) && docRate > 0) {
          this.exchangeRateUsed = docRate;
        }
      }

      return next();
    } catch (err) {
      return next(err);
    }
  });
}

module.exports = {
  TRANSACTION_COLLECTION_KEYS,
  currencySnapshotPlugin,
  isTransactionalSchema,
  getTenantCurrencyConfigCached,
  invalidateCurrencyConfigCache,
};
