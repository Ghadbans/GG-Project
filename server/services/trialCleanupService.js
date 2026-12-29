/**
 * Expired 7-Day Trial Transition & 30-Day Unpaid Trial Auto-Delete Service (Rule 227 / SaaS Phase 1E).
 *
 * Strict Safety Guarantees:
 * - NEVER runs synchronously on server boot (Rule 92).
 * - NEVER touches `DEFAULT_TENANT_ID` (`global-gate-sarl`), perpetual tenants (`subscriptionExpiresAt: null`),
 *   or paid tenants (`trialPaymentStatus === 'converted_paid'` or `isTrial !== true`).
 * - Step 1: Expired unpaid 7-day trials transition to `read_only` with `scheduledDeleteAt = expiry + 30 days`.
 * - Step 2: Once `now >= scheduledDeleteAt`, permanently deletes all data for that unpaid trial tenant
 *   across every tenant-scoped collection.
 */
const mongoose = require('mongoose');
const Tenant = require('../model/tenantSchema');
const { DEFAULT_TENANT_ID } = require('../utils/tenantContext');
const { invalidateTenantCache } = require('../Middleware/tenantGuard');
const { purgeTenantStorageFiles } = require('../utils/tenantStorageUtils');

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const PLATFORM_COLLECTIONS = new Set(['tenants', 'subscriptionPayments', 'subscriptionpayments']);

let cleanupTimer = null;

function computeScheduledDeleteAt(expiresAt) {
  const base = expiresAt ? new Date(expiresAt) : new Date();
  return new Date(base.getTime() + THIRTY_DAYS_MS);
}

/**
 * Transitions any active unpaid trial whose 7-day window has expired into `read_only`
 * and stamps `scheduledDeleteAt = expiresAt + 30 days`.
 */
async function markExpiredTrialsReadOnly(now = new Date()) {
  if (mongoose.connection.readyState !== 1) return { transitioned: 0 };
  const expiredTrials = await Tenant.find({
    tenantId: { $ne: DEFAULT_TENANT_ID },
    isTrial: true,
    status: 'active',
    trialPaymentStatus: { $ne: 'converted_paid' },
    subscriptionExpiresAt: { $ne: null, $lt: now },
  });

  let transitioned = 0;
  for (const t of expiredTrials) {
    t.status = 'read_only';
    if (!t.scheduledDeleteAt) {
      t.scheduledDeleteAt = computeScheduledDeleteAt(t.subscriptionExpiresAt);
    }
    await t.save();
    invalidateTenantCache(t.tenantId);
    transitioned += 1;
  }
  return { transitioned };
}

/**
 * Permanently purges unpaid trial tenants whose `scheduledDeleteAt <= now`.
 * Supports `dryRun: true` for Owner preview before execution.
 */
async function purgeDueUnpaidTrials({ now = new Date(), dryRun = true } = {}) {
  if (mongoose.connection.readyState !== 1) {
    return { dryRun: Boolean(dryRun), eligibleCount: 0, purgedTenants: [] };
  }

  const dueTenants = await Tenant.find({
    tenantId: { $ne: DEFAULT_TENANT_ID },
    isTrial: true,
    status: 'read_only',
    trialPaymentStatus: { $ne: 'converted_paid' },
    scheduledDeleteAt: { $ne: null, $lte: now },
  }).lean();

  const summary = {
    dryRun: Boolean(dryRun),
    eligibleCount: dueTenants.length,
    purgedTenants: [],
  };

  if (dueTenants.length === 0 || dryRun) {
    summary.purgedTenants = dueTenants.map((t) => ({
      tenantId: t.tenantId,
      companyName: t.companyName,
      scheduledDeleteAt: t.scheduledDeleteAt,
    }));
    return summary;
  }

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();

  for (const t of dueTenants) {
    let deletedDocs = 0;
    for (const c of collections) {
      if (c.name.startsWith('system.') || PLATFORM_COLLECTIONS.has(c.name)) continue;
      try {
        const res = await db.collection(c.name).deleteMany({ tenantId: t.tenantId });
        deletedDocs += res.deletedCount || 0;
      } catch (_) {}
    }
    const storageCleanup = await purgeTenantStorageFiles(t.tenantId);
    await Tenant.deleteOne({ _id: t._id });
    invalidateTenantCache(t.tenantId);
    summary.purgedTenants.push({
      tenantId: t.tenantId,
      companyName: t.companyName,
      deletedDocs,
      removedStorageDirs: Array.isArray(storageCleanup?.removedDirs) ? storageCleanup.removedDirs.length : 0,
    });
  }

  return summary;
}

/**
 * Starts a low-frequency background scheduler (first run deferred 60 min after boot;
 * runs every 12 hours) to enforce trial expiry & 30-day unpaid trial cleanup.
 */
function initTrialCleanupScheduler() {
  if (cleanupTimer) return;
  const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
  const ONE_HOUR_MS = 60 * 60 * 1000;

  const tick = async () => {
    try {
      await markExpiredTrialsReadOnly(new Date());
      await purgeDueUnpaidTrials({ now: new Date(), dryRun: false });
    } catch (err) {
      console.warn('[TrialCleanup] Sweep warning:', err.message);
    }
  };

  cleanupTimer = setTimeout(() => {
    tick();
    cleanupTimer = setInterval(tick, TWELVE_HOURS_MS);
    if (cleanupTimer.unref) cleanupTimer.unref();
  }, ONE_HOUR_MS);
  if (cleanupTimer.unref) cleanupTimer.unref();
}

module.exports = {
  THIRTY_DAYS_MS,
  computeScheduledDeleteAt,
  markExpiredTrialsReadOnly,
  purgeDueUnpaidTrials,
  initTrialCleanupScheduler,
};
