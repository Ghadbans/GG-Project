// Canonical dual-currency rules for employee-linked Daily Expenses & Employee Statements (Rule 173)
// Regular employees are strictly FC-only in Daily Expense entries.
// ONLY AL GHADBAN (Employee Code 637) unlocks native dual-currency (FC & USD) entry & separate balances.

const DUAL_CURRENCY_EMPLOYEE_CODE = '637';
const DUAL_CURRENCY_EMPLOYEE_NAME = 'AL GHADBAN';

function normalizeEmployeeCode(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .trim()
    .toUpperCase()
    .replace(/^EMP[-\s]*/i, '')
    .replace(/^0+/, '');
}

function normalizeEmployeeName(raw) {
  if (!raw) return '';
  return String(raw).trim().toUpperCase().replace(/\s+/g, ' ');
}

/**
 * Returns true ONLY for AL GHADBAN (Employee Code 637).
 * Accepts either an employee document (`{ _id, employeeId, employeeName }`)
 * or an expense sub-row (`{ idRow, employee, employeeId }`), plus optional employee catalog.
 */
function isDualCurrencyEmployee(empOrRow, employeeCatalog = []) {
  if (!empOrRow) return false;

  // 1. Direct employeeId check on object/row
  if (normalizeEmployeeCode(empOrRow.employeeId) === DUAL_CURRENCY_EMPLOYEE_CODE) {
    return true;
  }

  // 2. Catalog lookup by idRow / _id / id
  const targetId = empOrRow.idRow || empOrRow._id || empOrRow.id;
  if (targetId && Array.isArray(employeeCatalog) && employeeCatalog.length > 0) {
    const matched = employeeCatalog.find((e) => String(e?._id) === String(targetId));
    if (matched) {
      if (normalizeEmployeeCode(matched.employeeId) === DUAL_CURRENCY_EMPLOYEE_CODE) {
        return true;
      }
      if (normalizeEmployeeName(matched.employeeName) === DUAL_CURRENCY_EMPLOYEE_NAME) {
        return true;
      }
      // Catalog matched a different employee definitively -> not dual currency
      return false;
    }
  }

  // 3. Fallback by normalized name (when catalog is not yet loaded)
  const rawName = empOrRow.employeeName || empOrRow.employee || empOrRow.name || '';
  if (normalizeEmployeeName(rawName) === DUAL_CURRENCY_EMPLOYEE_NAME) {
    return true;
  }

  return false;
}

/**
 * Computes native FC and native USD totals for matched employeeName[] rows on an expense.
 * - For AL GHADBAN (637) (`isDualCurrency === true`):
 *   - Rows with amount > 0 are native FC only (nativeFC = amount, nativeUSD = 0) — zero exchange-rate drift.
 *   - Rows with amount === 0 and total > 0 are native USD only (nativeFC = 0, nativeUSD = total).
 * - For regular employees (`isDualCurrency === false`):
 *   - Preserves exact legacy behavior (amountFC = sum(amount), amountUSD = sum(total)).
 */
function extractNativeEmployeeExpenseAmounts(matchedRows, isDualCurrency = false) {
  const rows = Array.isArray(matchedRows) ? matchedRows : [];
  if (!isDualCurrency) {
    const amountFC = rows.reduce((sum, acc) => sum + (parseFloat(acc?.amount) || 0), 0);
    const amountUSD = rows.reduce((sum, acc) => sum + (parseFloat(acc?.total) || 0), 0);
    return {
      amountFC: Math.round(amountFC * 100) / 100,
      amountUSD: Math.round(amountUSD * 100) / 100,
    };
  }

  let nativeFC = 0;
  let nativeUSD = 0;
  rows.forEach((acc) => {
    const rawFC = parseFloat(acc?.amount) || 0;
    const rawUSD = parseFloat(acc?.total) || 0;
    if (rawFC > 0) {
      nativeFC += rawFC;
    } else if (rawUSD > 0) {
      nativeUSD += rawUSD;
    }
  });
  return {
    amountFC: Math.round(nativeFC * 100) / 100,
    amountUSD: Math.round(nativeUSD * 100) / 100,
  };
}

/**
 * Returns true if a single Daily Expense document mixes an FC row (amount > 0)
 * and a pure-USD row (amount === 0 && total > 0) inside employeeName[].
 * Mixing both currencies in one document would break single-doc Cash/Bank FC-vs-USD routing.
 */
function hasMixedEmployeeCurrencies(employeeRows) {
  const rows = Array.isArray(employeeRows) ? employeeRows : [];
  let hasFC = false;
  let hasPureUSD = false;
  for (const row of rows) {
    const fc = parseFloat(row?.amount) || 0;
    const usd = parseFloat(row?.total) || 0;
    if (fc > 0) hasFC = true;
    else if (usd > 0) hasPureUSD = true;
  }
  return hasFC && hasPureUSD;
}

/**
 * Computes FC-equivalent deduction/bonus totals for matched employeeName[] rows on a PaySlip (Rule 174).
 * - Regular employees (isDualCurrency === false): strictly FC-only `sum(it.amount)`.
 * - AL GHADBAN (637) (isDualCurrency === true): sums native FC (`amount > 0`) PLUS
 *   native pure-USD (`amount === 0 && total > 0`) converted at the slip's active `rate`.
 */
function sumPayrollEmployeeExpenseRows(matchedRows, isDualCurrency = false, slipRate = 0) {
  const rows = Array.isArray(matchedRows) ? matchedRows : [];
  const safeRate = Number(slipRate) > 0 ? Number(slipRate) : 0;
  if (!isDualCurrency) {
    const fcOnly = rows.reduce((s, it) => s + (parseFloat(it?.amount) || 0), 0);
    return {
      totalFC: Math.round(fcOnly * 100) / 100,
      nativeFC: Math.round(fcOnly * 100) / 100,
      nativeUSD: 0,
    };
  }
  const { amountFC: nativeFC, amountUSD: nativeUSD } = extractNativeEmployeeExpenseAmounts(rows, true);
  const combinedFC = nativeFC + (nativeUSD * safeRate);
  return {
    totalFC: Math.round(combinedFC * 100) / 100,
    nativeFC,
    nativeUSD,
  };
}

module.exports = {
  DUAL_CURRENCY_EMPLOYEE_CODE,
  DUAL_CURRENCY_EMPLOYEE_NAME,
  normalizeEmployeeCode,
  normalizeEmployeeName,
  isDualCurrencyEmployee,
  extractNativeEmployeeExpenseAmounts,
  hasMixedEmployeeCurrencies,
  sumPayrollEmployeeExpenseRows,
};
