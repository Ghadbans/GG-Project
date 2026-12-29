/**
 * Super Admin Authorization Middleware (Owner vs Delegated SaaS Staff).
 *
 * Completely separate from client-tenant Grant Access:
 * - Owner (`isSuperAdmin === true && superAdminRole === 'owner'`): full platform control,
 *   including destructive actions (deleting tenants, managing Super Admin staff/roles, editing gateway keys).
 * - Staff (`isSuperAdmin === true && superAdminRole === 'staff'`): only actions explicitly granted
 *   in `user.superAdminPermissions` (viewTenants, onboardTenants, extendTrials, recordManualPayments,
 *   viewRevenue, suspendReactivateTenants). Never permitted to perform Owner-only destructive actions.
 */

const DELEGATABLE_STAFF_PERMISSIONS = [
  'viewTenants',
  'onboardTenants',
  'extendTrials',
  'recordManualPayments',
  'viewRevenue',
  'suspendReactivateTenants',
];

const OWNER_ONLY_ACTIONS = new Set([
  'deleteTenants',
  'manageSuperAdminStaff',
  'manageGatewayKeys',
]);

function isSuperAdminUser(user) {
  return Boolean(user && user.isSuperAdmin === true);
}

function isSuperAdminOwner(user) {
  if (!isSuperAdminUser(user)) return false;
  const role = String(user.superAdminRole || 'owner').trim().toLowerCase();
  return role === 'owner';
}

function hasSuperAdminPermission(user, permissionKey) {
  if (!isSuperAdminUser(user)) return false;
  if (isSuperAdminOwner(user)) return true;
  if (!permissionKey || OWNER_ONLY_ACTIONS.has(permissionKey)) {
    return false;
  }
  const perms = user.superAdminPermissions || {};
  return Boolean(perms[permissionKey] === true);
}

function requireSuperAdmin(req, res, next) {
  if (!isSuperAdminUser(req.user)) {
    return res.status(403).json({
      code: 'SUPER_ADMIN_REQUIRED',
      message: 'Forbidden: Super Admin console access required.',
    });
  }
  return next();
}

function requireSuperAdminOwner(req, res, next) {
  if (!isSuperAdminOwner(req.user)) {
    return res.status(403).json({
      code: 'SUPER_ADMIN_OWNER_REQUIRED',
      message: 'Forbidden: This action is restricted to the Platform Owner.',
    });
  }
  return next();
}

function requireSuperAdminPermission(permissionKey) {
  return (req, res, next) => {
    if (!hasSuperAdminPermission(req.user, permissionKey)) {
      return res.status(403).json({
        code: 'SUPER_ADMIN_PERMISSION_DENIED',
        message: `Forbidden: Missing Super Admin permission (${permissionKey}).`,
      });
    }
    return next();
  };
}

module.exports = {
  DELEGATABLE_STAFF_PERMISSIONS,
  OWNER_ONLY_ACTIONS,
  isSuperAdminUser,
  isSuperAdminOwner,
  hasSuperAdminPermission,
  requireSuperAdmin,
  requireSuperAdminOwner,
  requireSuperAdminPermission,
};
