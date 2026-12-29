const { AsyncLocalStorage } = require('async_hooks');

const DEFAULT_TENANT_ID = String(process.env.DEFAULT_TENANT_ID || 'global-gate-sarl').trim().toLowerCase();

const tenantStorage = new AsyncLocalStorage();

/**
 * During Sub-Phase 1A rollout, legacy Global Gate SARL documents that have not yet been
 * backfilled with `tenantId` still match `DEFAULT_TENANT_ID` when this flag is enabled.
 * Set `TENANT_LEGACY_FALLBACK=false` in Railway once 100% backfill is verified (Sub-Phase 1F).
 */
function isLegacyFallbackEnabled() {
  const raw = String(process.env.TENANT_LEGACY_FALLBACK ?? 'true').trim().toLowerCase();
  return raw !== 'false' && raw !== '0' && raw !== 'no';
}

function normalizeTenantId(raw) {
  const cleaned = String(raw || '').trim().toLowerCase();
  return cleaned || DEFAULT_TENANT_ID;
}

function runWithTenant(context, fn) {
  const ctx = {
    tenantId: context?.tenantId ? normalizeTenantId(context.tenantId) : DEFAULT_TENANT_ID,
    isSuperAdmin: Boolean(context?.isSuperAdmin),
    bypassTenant: Boolean(context?.bypassTenant),
  };
  return tenantStorage.run(ctx, fn);
}

function getTenantContext() {
  return tenantStorage.getStore() || null;
}

function getCurrentTenantId() {
  const ctx = tenantStorage.getStore();
  return ctx && ctx.tenantId ? ctx.tenantId : DEFAULT_TENANT_ID;
}

/**
 * Builds the MongoDB filter predicate for a given tenantId.
 * For DEFAULT_TENANT_ID while legacy fallback is enabled, matches documents where
 * tenantId is either DEFAULT_TENANT_ID or missing/empty so zero Global Gate records vanish.
 */
function buildTenantFilter(tenantId) {
  const tid = normalizeTenantId(tenantId);
  if (tid === DEFAULT_TENANT_ID && isLegacyFallbackEnabled()) {
    return {
      $or: [
        { tenantId: DEFAULT_TENANT_ID },
        { tenantId: { $exists: false } },
        { tenantId: null },
        { tenantId: '' },
      ],
    };
  }
  return { tenantId: tid };
}

/**
 * Safely merges a tenant filter predicate into an existing Mongoose query filter
 * without clobbering an existing `$or` or `$and` clause.
 */
function mergeTenantFilter(existingFilter, tenantFilter) {
  if (!existingFilter || Object.keys(existingFilter).length === 0) {
    return { ...tenantFilter };
  }
  // If tenantFilter is simple { tenantId: '...' } and existing doesn't specify tenantId
  if (tenantFilter.tenantId && existingFilter.tenantId === undefined) {
    return { ...existingFilter, tenantId: tenantFilter.tenantId };
  }
  // If existingFilter already has $and, append; otherwise wrap both cleanly in $and
  const next = { ...existingFilter };
  delete next.tenantId;
  if (Array.isArray(next.$and)) {
    next.$and = [...next.$and, tenantFilter];
    return next;
  }
  return { $and: [next, tenantFilter] };
}

/**
 * Tenant-scoped Socket.IO room emitter so Tenant A never receives Tenant B's real-time events.
 */
function getTenantRoomName(tenantId) {
  return `tenant:${normalizeTenantId(tenantId)}`;
}

function emitToTenant(io, tenantId, event, payload) {
  if (!io || typeof io.to !== 'function') return;
  const room = getTenantRoomName(tenantId || getCurrentTenantId());
  io.to(room).emit(event, payload);
}

module.exports = {
  DEFAULT_TENANT_ID,
  tenantStorage,
  isLegacyFallbackEnabled,
  normalizeTenantId,
  runWithTenant,
  getTenantContext,
  getCurrentTenantId,
  buildTenantFilter,
  mergeTenantFilter,
  getTenantRoomName,
  emitToTenant,
};
