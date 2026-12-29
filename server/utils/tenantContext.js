const { AsyncLocalStorage } = require('async_hooks');

const DEFAULT_TENANT_ID = String(process.env.DEFAULT_TENANT_ID || 'global-gate-sarl').trim().toLowerCase();

const tenantStorage = new AsyncLocalStorage();

/**
 * Sub-Phase 1F cutover (Rule 228): `TENANT_LEGACY_FALLBACK` now defaults to `false`
 * so ALL queries for `DEFAULT_TENANT_ID` (`global-gate-sarl`) strictly enforce `{ tenantId }`.
 * Set `TENANT_LEGACY_FALLBACK=true` explicitly only for emergency legacy rollback.
 */
function isLegacyFallbackEnabled() {
  const raw = String(process.env.TENANT_LEGACY_FALLBACK ?? 'false').trim().toLowerCase();
  return raw === 'true' || raw === '1' || raw === 'yes';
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
