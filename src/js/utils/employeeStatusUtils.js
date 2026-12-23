/**
 * Canonical active-employee status helpers across all frontend dropdowns & pickers (Rule 203).
 *
 * Strictly includes ONLY employees with status === 'EMPLOYED' (case-insensitive).
 * Completely excludes RESIGN, FIRED, SUSPENDED, or blank/missing statuses.
 *
 * For Edit forms, pass currently saved employee ID(s)/name(s) via `preserveIdentifiers`
 * so historical records assigned to a now-resigned/fired employee remain editable without
 * losing their saved value.
 */

function normalizeEmpToken(val) {
  if (val === null || val === undefined) return '';
  return String(val).trim().toUpperCase();
}

/**
 * Returns true ONLY when the employee's status is strictly EMPLOYED (case-insensitive).
 */
function isActiveEmployee(emp) {
  if (!emp || typeof emp !== 'object') return false;
  const status = normalizeEmpToken(emp.status || emp.Status);
  return status === 'EMPLOYED';
}

/**
 * Returns true when `emp` matches any preserved ID or name token (used on Edit forms).
 */
function matchesPreservedEmployee(emp, preserveSet) {
  if (!emp || !preserveSet || preserveSet.size === 0) return false;
  const idToken = normalizeEmpToken(emp._id || emp.id || emp.idRow);
  const nameToken = normalizeEmpToken(emp.employeeName || emp.employee || emp.name);
  const codeToken = normalizeEmpToken(emp.employeeId);
  return (
    (idToken && preserveSet.has(idToken)) ||
    (nameToken && preserveSet.has(nameToken)) ||
    (codeToken && preserveSet.has(codeToken))
  );
}

/**
 * Filters an employee list to strictly EMPLOYED employees.
 * Optional `preserveIdentifiers` (array or single string/ID) keeps an already-assigned
 * historical employee visible in Edit forms only.
 */
function filterActiveEmployees(list, preserveIdentifiers = []) {
  if (!Array.isArray(list)) return [];
  const rawPreserved = Array.isArray(preserveIdentifiers)
    ? preserveIdentifiers
    : [preserveIdentifiers];
  const preserveSet = new Set(
    rawPreserved.map(normalizeEmpToken).filter(Boolean)
  );
  return list.filter(
    (emp) => isActiveEmployee(emp) || matchesPreservedEmployee(emp, preserveSet)
  );
}

/**
 * Strictly active (EMPLOYED) technician check (Rule 27 + Rule 203).
 * When `preserveIdentifiers` is supplied (Edit forms), keeps the already-assigned technician
 * visible even if they later resigned or were fired.
 */
function isActiveTechnician(emp, preserveIdentifiers = []) {
  if (!emp || typeof emp !== 'object') return false;
  const rawPreserved = Array.isArray(preserveIdentifiers)
    ? preserveIdentifiers
    : [preserveIdentifiers];
  const preserveSet = new Set(
    rawPreserved.map(normalizeEmpToken).filter(Boolean)
  );
  if (matchesPreservedEmployee(emp, preserveSet)) return true;
  if (!isActiveEmployee(emp)) return false;
  const dept = normalizeEmpToken(emp.department);
  const role = normalizeEmpToken(emp.employeeRole || emp.role || emp.Grade);
  return (
    dept === 'TECHNICIAN' ||
    dept === 'TECHNICIEN' ||
    dept.includes('TECH') ||
    role.includes('TECH')
  );
}

module.exports = {
  isActiveEmployee,
  filterActiveEmployees,
  isActiveTechnician,
};
