const { toSafeObjectId } = require('./objectIdUtils');

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Rule 231: Determine whether a user can view ALL technicians' reports
 * (Inspection Reports & Technician Daily Reports).
 * - Platform SuperAdmin, primary master account 'GG', and ADMIN / CEO roles always have full visibility.
 * - Any other user requires `grantDoc.viewAllTechReports === true`.
 */
function canViewAllTechReports(user = {}, grantDoc = null) {
  if (!user) return false;
  if (user.isSuperAdmin === true) return true;
  const userName = String(user.employeeName || user.userName || '').trim();
  if (userName === 'GG') return true;
  const roleUpper = String(user.role || '').trim().toUpperCase();
  if (roleUpper === 'ADMIN' || roleUpper === 'CEO') return true;
  if (grantDoc && grantDoc.viewAllTechReports === true) return true;
  return false;
}

/**
 * Extract normalized user identity tokens (userId ObjectIds/strings, employeeRecordId, and names).
 */
function resolveUserOwnershipIdentity(user = {}) {
  const userIdStrings = new Set();
  const userObjectIds = [];
  const employeeIds = new Set();
  const names = new Set();

  const rawUserIds = [user._id, user.userId, user.id];
  for (const raw of rawUserIds) {
    const s = String(raw || '').trim();
    if (!s) continue;
    userIdStrings.add(s);
    const oid = toSafeObjectId(s);
    if (oid) userObjectIds.push(oid);
  }

  const rawEmpIds = [user.employeeRecordId, user.employeeId];
  for (const raw of rawEmpIds) {
    const s = String(raw || '').trim();
    if (!s) continue;
    employeeIds.add(s);
    const oid = toSafeObjectId(s);
    if (oid) userObjectIds.push(oid);
  }

  const rawNames = [user.employeeName, user.userName];
  for (const raw of rawNames) {
    const s = String(raw || '').trim();
    if (s) names.add(s);
  }

  return {
    userIdStrings: Array.from(userIdStrings),
    userObjectIds,
    employeeIds: Array.from(employeeIds),
    names: Array.from(names)
  };
}

/**
 * Build MongoDB query filter isolating Technical Inspection Reports to the logged-in user.
 */
function buildInspectionOwnershipFilter(user = {}) {
  const { userIdStrings, userObjectIds, employeeIds, names } = resolveUserOwnershipIdentity(user);
  const orClauses = [];

  if (userObjectIds.length > 0) {
    orClauses.push({ createdByUserId: { $in: userObjectIds } });
  }
  if (userIdStrings.length > 0) {
    orClauses.push({ createdByUserId: { $in: userIdStrings } });
  }
  if (employeeIds.length > 0) {
    orClauses.push({ createdByEmployeeId: { $in: employeeIds } });
  }
  for (const name of names) {
    const exact = new RegExp(`^${escapeRegex(name)}$`, 'i');
    orClauses.push({ createdBy: exact });
    orClauses.push({ preparedBy: exact });
  }

  if (orClauses.length === 0) {
    return { _id: null };
  }
  return { $or: orClauses };
}

/**
 * Check in-memory whether a single Technical Inspection Report belongs to `user`.
 */
function isInspectionReportOwner(report, user = {}) {
  if (!report || !user) return false;
  const { userIdStrings, employeeIds, names } = resolveUserOwnershipIdentity(user);
  const namesLower = new Set(names.map((n) => n.toLowerCase()));

  if (report.createdByUserId && userIdStrings.includes(String(report.createdByUserId).trim())) {
    return true;
  }
  if (report.createdByEmployeeId && employeeIds.includes(String(report.createdByEmployeeId).trim())) {
    return true;
  }
  const createdByLower = String(report.createdBy || '').trim().toLowerCase();
  if (createdByLower && namesLower.has(createdByLower)) {
    return true;
  }
  const preparedByLower = String(report.preparedBy || '').trim().toLowerCase();
  if (preparedByLower && namesLower.has(preparedByLower)) {
    return true;
  }
  return false;
}

/**
 * Build MongoDB query filter isolating Technician Daily Reports to the logged-in user.
 */
function buildTdrOwnershipFilter(user = {}) {
  const { userIdStrings, userObjectIds, employeeIds, names } = resolveUserOwnershipIdentity(user);
  const orClauses = [];

  if (userObjectIds.length > 0) {
    orClauses.push({ createdByUserId: { $in: userObjectIds } });
    orClauses.push({ technicianId: { $in: userObjectIds } });
  }
  if (userIdStrings.length > 0) {
    orClauses.push({ createdByUserId: { $in: userIdStrings } });
    orClauses.push({ technicianId: { $in: userIdStrings } });
  }
  if (employeeIds.length > 0) {
    orClauses.push({ createdByEmployeeId: { $in: employeeIds } });
    orClauses.push({ technicianId: { $in: employeeIds } });
  }
  for (const name of names) {
    const exact = new RegExp(`^${escapeRegex(name)}$`, 'i');
    orClauses.push({ createdBy: exact });
    orClauses.push({ technicianName: exact });
  }

  if (orClauses.length === 0) {
    return { _id: null };
  }
  return { $or: orClauses };
}

/**
 * Check in-memory whether a single Technician Daily Report belongs to `user`.
 */
function isTdrReportOwner(report, user = {}) {
  if (!report || !user) return false;
  const { userIdStrings, employeeIds, names } = resolveUserOwnershipIdentity(user);
  const namesLower = new Set(names.map((n) => n.toLowerCase()));
  const allIds = new Set([...userIdStrings, ...employeeIds]);

  if (report.createdByUserId && allIds.has(String(report.createdByUserId).trim())) {
    return true;
  }
  if (report.createdByEmployeeId && allIds.has(String(report.createdByEmployeeId).trim())) {
    return true;
  }
  if (report.technicianId && allIds.has(String(report.technicianId).trim())) {
    return true;
  }
  const createdByLower = String(report.createdBy || '').trim().toLowerCase();
  if (createdByLower && namesLower.has(createdByLower)) {
    return true;
  }
  const techNameLower = String(report.technicianName || '').trim().toLowerCase();
  if (techNameLower && namesLower.has(techNameLower)) {
    return true;
  }
  return false;
}

module.exports = {
  canViewAllTechReports,
  resolveUserOwnershipIdentity,
  buildInspectionOwnershipFilter,
  isInspectionReportOwner,
  buildTdrOwnershipFilter,
  isTdrReportOwner
};
