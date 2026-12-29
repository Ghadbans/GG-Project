/**
 * Modular Licensing Ceiling Middleware & Helpers (Rule 226 / SaaS Phase 1D).
 *
 * Layered strictly ABOVE client Grant Access:
 * - Client Admins can NEVER grant or access modules disabled on their tenant's plan.
 * - Platform Super Admin (`req.user.isSuperAdmin === true`) bypasses tenant module locks
 *   when inspecting/supporting workspaces.
 */

const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');

function normalizeModuleKey(name = '') {
  const n = String(name || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (!n) return '';
  if (n === 'pos' || n === 'pointofsell' || n === 'pointofsale') return 'point-of-sell';
  if (n === 'payroll' || n === 'proll') return 'pay-roll';
  if (n === 'fleet' || n === 'fleetmanagement') return 'fleet management';
  if (n === 'maintenanceorder' || n === 'maintenanceorders') return 'maintenance-order';
  if (n === 'blockfactory' || n === 'block' || n === 'factory') return 'block-factory';
  if (n === 'blockmixer') return 'block-mixer';
  if (n === 'itempurchase' || n === 'ipurchase') return 'item-purchase';
  if (n === 'itemout') return 'item-out';
  if (n === 'itemreturn') return 'item-return';
  if (n === 'purchaseorder' || n === 'po') return 'purchase-order';
  if (n === 'grantaccess' || n === 'rolepermission') return 'grant-access';
  if (n === 'dailyexpense' || n === 'dailyexpenses' || n === 'expenses' || n === 'expense') return 'expenses';
  if (n === 'deliverynote' || n === 'deliverynotes') return 'delivery-note';
  if (n === 'inspectionreport' || n === 'inspectionreports') return 'inspection-report';
  if (n === 'techniciandailyreport' || n === 'techniciandailyreports' || n === 'tdr') return 'technician-daily-report';
  if (n === 'companyprofile') return 'company profile';
  if (n === 'branchmanagement' || n === 'branch') return 'branch management';
  if (n === 'useraccount') return 'user account';
  if (n === 'layoutprint') return 'layout-print';
  return String(name || '').trim().toLowerCase();
}

// Prefix-to-module mapping for backend API enforcement (ordered most-specific first)
const API_ROUTE_MODULE_MAP = [
  { pattern: /^\/(endpoint|api)\/inspection-reports/i, module: 'Inspection-Report' },
  { pattern: /^\/(endpoint|api)\/technician-daily-reports/i, module: 'Technician-Daily-Report' },
  { pattern: /^\/(endpoint|api)\/marketing/i, module: 'Marketing' },
  { pattern: /^\/(endpoint|api)\/fleet/i, module: 'Fleet Management' },
  { pattern: /^\/(endpoint|api)\/(block-|factory-)/i, module: 'Block-Factory' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?deliveryNote/i, module: 'Delivery-Note' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?payRoll/i, module: 'Pay-Roll' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?purchaseOrder/i, module: 'Purchase-Order' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?itemPurchase/i, module: 'Item-Purchase' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?itemOut/i, module: 'Item-Out' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?itemReturn/i, module: 'Item-Return' },
  { pattern: /^\/(endpoint|api)\/(create-|update-|delete-|get-)?pos(Terminal|[-/]|$)/i, module: 'Point-Of-Sell' },
];

function resolveRouteModule(fullPath = '') {
  const clean = String(fullPath || '').split('?')[0];
  for (const entry of API_ROUTE_MODULE_MAP) {
    if (entry.pattern.test(clean)) {
      return entry.module;
    }
  }
  return null;
}

/**
 * Returns true if `moduleName` is enabled on `tenant.enabledModules`.
 * Implicit primary tenant (before seed) or empty `enabledModules` (legacy) defaults to allowed.
 */
function isModuleLicensedForTenant(tenant, moduleName) {
  if (!moduleName) return true;
  if (!tenant) return true;
  if (tenant._implicitPrimary || normalizeTenantId(tenant.tenantId) === DEFAULT_TENANT_ID && (!Array.isArray(tenant.enabledModules) || tenant.enabledModules.length === 0)) {
    return true;
  }
  if (!Array.isArray(tenant.enabledModules)) {
    return true;
  }
  const target = normalizeModuleKey(moduleName);
  const licensedSet = new Set(tenant.enabledModules.map((m) => normalizeModuleKey(m)));
  return licensedSet.has(target);
}

/**
 * Strips any unlicensed module permissions from a Grant Access `modules[]` payload
 * so a client admin can never grant access to modules locked at the tenant plan level.
 */
function filterModulesByTenantLicense(tenant, modules = []) {
  if (!Array.isArray(modules)) return [];
  if (!tenant || !Array.isArray(tenant.enabledModules) || tenant.enabledModules.length === 0) {
    return modules;
  }
  return modules.map((mod) => {
    if (!mod || typeof mod !== 'object') return mod;
    const modName = mod.moduleName || mod.name || mod.module || '';
    if (isModuleLicensedForTenant(tenant, modName)) {
      return mod;
    }
    return {
      ...mod,
      access: {
        readM: false,
        createM: false,
        viewM: false,
        editM: false,
        deleteM: false,
      },
    };
  });
}

/**
 * Express middleware mounted after `tenantGuard` on ['/endpoint', '/api'].
 * Rejects access to unlicensed modules with HTTP 403 MODULE_NOT_LICENSED.
 */
function moduleLicenseGuard(req, res, next) {
  if (!req.user || !req.tenant) return next();
  if (req.user.isSuperAdmin === true) return next();

  const fullPath = `${req.baseUrl || ''}${req.path || ''}`;
  if (fullPath.startsWith('/api/super-admin') || fullPath.startsWith('/endpoint/tenant/me')) {
    return next();
  }

  const requiredModule = resolveRouteModule(fullPath);
  if (!requiredModule) return next();

  if (!isModuleLicensedForTenant(req.tenant, requiredModule)) {
    return res.status(403).json({
      code: 'MODULE_NOT_LICENSED',
      module: requiredModule,
      message: `The ${requiredModule} module is not included in your company's current subscription plan.`,
    });
  }

  return next();
}

module.exports = {
  normalizeModuleKey,
  resolveRouteModule,
  isModuleLicensedForTenant,
  filterModulesByTenantLicense,
  moduleLicenseGuard,
};
