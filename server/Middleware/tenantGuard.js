const mongoose = require('mongoose');
const Tenant = require('../model/tenantSchema');
const {
  DEFAULT_TENANT_ID,
  normalizeTenantId,
  runWithTenant,
} = require('../utils/tenantContext');

const TENANT_CACHE_TTL_MS = 30 * 1000;
const tenantCache = new Map();

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function invalidateTenantCache(tenantId) {
  if (!tenantId) {
    tenantCache.clear();
  } else {
    tenantCache.delete(normalizeTenantId(tenantId));
  }
}

/**
 * Pure computation of effective tenant subscription state at `now`.
 * Supports perpetual tenants (subscriptionExpiresAt === null), paid subscriptions with
 * grace period, and 7-day trials (transitioning directly to read_only with 30-day scheduledDeleteAt).
 */
function resolveEffectiveTenantState(tenant, now = new Date()) {
  if (!tenant) {
    return {
      effectiveStatus: 'suspended',
      code: 'TENANT_NOT_FOUND',
      message: 'Company workspace not found or inactive.',
      graceEndsAt: null,
      readOnlyMessage: null,
    };
  }

  if (tenant.emailVerified === false || tenant.status === 'pending_verification') {
    return {
      effectiveStatus: 'pending_verification',
      code: 'EMAIL_NOT_VERIFIED',
      message: 'Please verify your email address with the OTP code before accessing the workspace.',
      graceEndsAt: null,
      readOnlyMessage: null,
    };
  }

  if (tenant.status === 'suspended' || tenant.status === 'archived') {
    return {
      effectiveStatus: tenant.status,
      code: 'TENANT_SUSPENDED',
      message: 'This company account has been suspended. Please contact support.',
      graceEndsAt: null,
      readOnlyMessage: null,
    };
  }

  if (tenant.status === 'read_only') {
    return {
      effectiveStatus: 'read_only',
      code: tenant.isTrial ? 'TRIAL_EXPIRED_READ_ONLY' : 'SUBSCRIPTION_READ_ONLY',
      message: tenant.isTrial
        ? 'Trial expired — Contact us or pay to activate'
        : 'Subscription expired — Account is in read-only mode. Please renew to resume editing.',
      graceEndsAt: null,
      readOnlyMessage: tenant.isTrial
        ? 'Trial expired — Contact us or pay to activate'
        : 'Subscription expired — Account is in read-only mode.',
    };
  }

  // Perpetual tenant (e.g. Global Gate SARL primary tenant)
  if (!tenant.subscriptionExpiresAt) {
    return {
      effectiveStatus: 'active',
      code: 'OK',
      message: '',
      graceEndsAt: null,
      readOnlyMessage: null,
    };
  }

  const expiresAt = new Date(tenant.subscriptionExpiresAt);
  if (isNaN(expiresAt.getTime()) || now <= expiresAt) {
    return {
      effectiveStatus: 'active',
      code: 'OK',
      message: '',
      graceEndsAt: null,
      readOnlyMessage: null,
    };
  }

  // Expired trial -> immediate read_only (30-day retention before auto-delete)
  if (tenant.isTrial) {
    return {
      effectiveStatus: 'read_only',
      code: 'TRIAL_EXPIRED_READ_ONLY',
      message: 'Trial expired — Contact us or pay to activate',
      graceEndsAt: null,
      readOnlyMessage: 'Trial expired — Contact us or pay to activate',
    };
  }

  // Paid subscription expired -> check grace window
  const graceDays = Number.isFinite(Number(tenant.gracePeriodDays)) ? Math.max(0, Number(tenant.gracePeriodDays)) : 7;
  const graceEndsAt = new Date(expiresAt.getTime() + graceDays * 24 * 60 * 60 * 1000);
  if (graceDays > 0 && now <= graceEndsAt) {
    return {
      effectiveStatus: 'grace',
      code: 'SUBSCRIPTION_GRACE',
      message: 'Subscription expired. Your account is in a grace period before read-only mode.',
      graceEndsAt,
      readOnlyMessage: null,
    };
  }

  return {
    effectiveStatus: 'read_only',
    code: 'SUBSCRIPTION_READ_ONLY',
    message: 'Subscription expired — Account is in read-only mode. Please renew to resume editing.',
    graceEndsAt,
    readOnlyMessage: 'Subscription expired — Account is in read-only mode.',
  };
}

async function getTenantCached(tenantId) {
  const tid = normalizeTenantId(tenantId);
  const now = Date.now();
  const cached = tenantCache.get(tid);
  if (cached && now < cached.expiresAt) {
    return cached.tenant;
  }

  if (mongoose.connection.readyState !== 1) {
    // Offline CI / security-check mode: synthesize active tenant
    return {
      tenantId: tid,
      companyName: tid === DEFAULT_TENANT_ID ? 'GLOBAL GATE SARL' : tid,
      status: 'active',
      emailVerified: true,
      maxActiveUsers: 999,
      subscriptionExpiresAt: null,
      gracePeriodDays: 7,
      isTrial: false,
    };
  }

  let tenant = await Tenant.findOne({ tenantId: tid }).lean();

  // Zero-downtime fallback: if primary DEFAULT_TENANT_ID hasn't been seeded yet, treat as active perpetual
  if (!tenant && tid === DEFAULT_TENANT_ID) {
    tenant = {
      tenantId: DEFAULT_TENANT_ID,
      companyName: 'GLOBAL GATE SARL',
      status: 'active',
      emailVerified: true,
      maxActiveUsers: 999,
      subscriptionExpiresAt: null,
      gracePeriodDays: 7,
      isTrial: false,
      _implicitPrimary: true,
    };
  }

  if (tenantCache.size > 500) {
    const oldestKey = tenantCache.keys().next().value;
    if (oldestKey) tenantCache.delete(oldestKey);
  }
  tenantCache.set(tid, { tenant, expiresAt: now + TENANT_CACHE_TTL_MS });
  return tenant;
}

/**
 * Express middleware enforcing tenant isolation & live subscription status.
 * Must run AFTER `authenticate`.
 */
const tenantGuard = async (req, res, next) => {
  try {
    // Public or unauthenticated routes (already exempted before authenticate)
    if (!req.user) {
      return next();
    }

    const tenantId = normalizeTenantId(req.user.tenantId || DEFAULT_TENANT_ID);
    const isSuperAdmin = Boolean(req.user.isSuperAdmin);
    const tenant = await getTenantCached(tenantId);
    const state = resolveEffectiveTenantState(tenant, new Date());

    // Super Admin routes under /api/super-admin bypass tenant status lock
    const fullPath = `${req.baseUrl || ''}${req.path || ''}`;
    const isSuperAdminEndpoint = fullPath.startsWith('/api/super-admin');

    if (!isSuperAdminEndpoint) {
      if (state.effectiveStatus === 'pending_verification') {
        return res.status(403).json({
          code: state.code,
          message: state.message,
        });
      }

      if (state.effectiveStatus === 'suspended' || state.effectiveStatus === 'archived') {
        return res.status(403).json({
          code: state.code,
          message: state.message,
        });
      }

      if (state.effectiveStatus === 'grace') {
        res.setHeader('X-Tenant-Subscription-Status', 'grace');
        if (state.graceEndsAt) {
          res.setHeader('X-Tenant-Grace-Ends', state.graceEndsAt.toISOString());
        }
      }

      if (state.effectiveStatus === 'read_only') {
        res.setHeader('X-Tenant-Subscription-Status', 'read_only');
        const method = String(req.method || 'GET').toUpperCase();
        if (WRITE_METHODS.has(method)) {
          return res.status(402).json({
            code: state.code,
            message: state.message,
            readOnly: true,
          });
        }
      }
    }

    req.tenantId = tenantId;
    req.tenant = tenant;
    req.tenantStatus = state.effectiveStatus;

    return runWithTenant(
      {
        tenantId,
        isSuperAdmin,
        bypassTenant: isSuperAdmin && isSuperAdminEndpoint,
      },
      () => next()
    );
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  tenantGuard,
  getTenantCached,
  invalidateTenantCache,
  resolveEffectiveTenantState,
};
