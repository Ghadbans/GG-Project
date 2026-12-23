/**
 * Canonical active-employee status helper for backend routes & controllers (Rule 203).
 * Only employees whose status is strictly EMPLOYED (case-insensitive) are active.
 * RESIGN, FIRED, SUSPENDED, or blank/missing statuses are excluded.
 */

function isActiveEmployee(emp) {
  if (!emp || typeof emp !== 'object') return false;
  const status = String(emp.status || emp.Status || '').trim().toUpperCase();
  return status === 'EMPLOYED';
}

const ACTIVE_EMPLOYEE_QUERY = { status: { $regex: /^employed$/i } };

module.exports = {
  isActiveEmployee,
  ACTIVE_EMPLOYEE_QUERY,
};
