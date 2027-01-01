/**
 * Canonical Auto-Calculated Bank & Mobile Money Balance Engine (Rule 169)
 *
 * Computes each Bank / Mobile Money account's opening, daily movement, closing,
 * and live available balances strictly separating USD and FC (never merging FC/rate into USD):
 *
 *   Balance = openingBalance
 *           + cumulative Payments Received into that account (net of deposit fees; refunds deducted)
 *           - cumulative Expenses paid from that account (principal + withdrawal fees; skips mirror isAutoBankFee)
 *           - cumulative Item Purchase payments paid from that account (principal + withdrawal fees)
 *           - cumulative Payroll paid from that account (if any)
 *           +/- Bank/Cash Transfers (if any)
 */

const bankAccountSchema = require('../model/bankAccountSchema');
const bankTransferSchema = require('../model/bankTransferSchema');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const payRollSchema = require('../model/payRollSchema');
const { parseDateRangeToken } = require('./queryFilterUtils');
const { toSafeObjectId } = require('./objectIdUtils');

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function safeNum(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function toIsoDay(dateInput) {
  if (!dateInput) return '';
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    return dateInput.trim();
  }
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function normalizeName(str) {
  return String(str || '').trim().toUpperCase();
}

/**
 * Matches a transaction's account ID or account Name to a registered bank account.
 * Exact _id match takes priority, followed by exact uppercase name match.
 */
function resolveMatchingAccount(accounts, txAccountId, txAccountName) {
  const idStr = String(txAccountId || '').trim();
  if (idStr) {
    const byId = accounts.find((a) => String(a._id) === idStr);
    if (byId) return byId;
  }
  const nameUpper = normalizeName(txAccountName);
  if (nameUpper) {
    const byName = accounts.find((a) => normalizeName(a.name) === nameUpper);
    if (byName) return byName;
  }
  return null;
}

/**
 * Extract net USD & FC inflow/outflow from a Payment Received document (matching DailyExpenseAdminView).
 * Deposit fees (bankFeeUSD / bankFeeFC) are subtracted from inflows; withdrawal fees on Refunds are added to outflows.
 */
function extractPaymentBankDelta(row) {
  if (!row || row.status === 'Voided' || row.modes === 'Credit-Account') {
    return { deltaUSD: 0, deltaFC: 0, inUSD: 0, inFC: 0, outUSD: 0, outFC: 0 };
  }
  const payFC = safeNum(row.PaymentReceivedFC);
  const payUSD = safeNum(row.PaymentReceivedUSD);
  const retFC = safeNum(row.returnFC);
  const retUSD = safeNum(row.returnUSD);
  const rem = safeNum(row.remaining);
  const amt = safeNum(row.amount);
  const feeUSD = Math.max(0, safeNum(row.bankFeeUSD));
  const feeFC = Math.max(0, safeNum(row.bankFeeFC));

  if (row.transactionType === 'Refund') {
    const refundFC = payFC > 0 ? payFC : 0;
    const refundUSD = payUSD > 0 ? payUSD : (refundFC > 0 ? 0 : (amt > 0 ? amt : 0));
    const totalOutUSD = round2(refundUSD + feeUSD);
    const totalOutFC = round2(refundFC + feeFC);
    return {
      deltaUSD: -totalOutUSD,
      deltaFC: -totalOutFC,
      inUSD: 0,
      inFC: 0,
      outUSD: totalOutUSD,
      outFC: totalOutFC,
    };
  }

  let grossUSD = payUSD;
  let grossFC = payFC;
  let extraCreditCashUSD = 0;

  if (row.excessAction === 'Return') {
    if (row.modes === 'Cash' && amt > 0) {
      grossUSD = Math.max(payUSD + retUSD, amt);
      grossFC = payFC;
    } else {
      grossUSD = payUSD + retUSD;
      grossFC = payFC + retFC;
    }
  } else if (row.reason === 'Customer Credit') {
    if (payUSD === 0 && payFC === 0) {
      grossUSD = rem > 0 ? rem : amt;
    } else {
      grossUSD = payUSD;
    }
  } else {
    if (grossUSD === 0 && grossFC === 0 && amt > 0) {
      grossUSD = amt;
    }
    if (rem > 0) {
      extraCreditCashUSD = rem;
    }
  }

  const netReceivedFC = round2(grossFC - retFC);
  const netReceivedUSD = round2(grossUSD + extraCreditCashUSD - retUSD);
  const netAfterFeeUSD = round2(netReceivedUSD - feeUSD);
  const netAfterFeeFC = round2(netReceivedFC - feeFC);

  return {
    deltaUSD: netAfterFeeUSD,
    deltaFC: netAfterFeeFC,
    inUSD: Math.max(0, netAfterFeeUSD),
    inFC: Math.max(0, netAfterFeeFC),
    outUSD: netAfterFeeUSD < 0 ? Math.abs(netAfterFeeUSD) : 0,
    outFC: netAfterFeeFC < 0 ? Math.abs(netAfterFeeFC) : 0,
  };
}

/**
 * Pure bank ledger calculation engine (testable with zero DB dependency).
 */
function computeBankAccountLedgersPure({
  accounts = [],
  payments = [],
  expenses = [],
  itemPurchases = [],
  payrolls = [],
  transfers = [],
  targetDate = null,
}) {
  const targetIso = toIsoDay(targetDate) || toIsoDay(new Date());
  const ledgers = new Map();

  for (const acct of accounts) {
    const idStr = String(acct._id || acct.name || '');
    const openUSD = round2(safeNum(acct.openingBalanceUSD));
    const openFC = round2(safeNum(acct.openingBalanceFC));
    const openIso = toIsoDay(acct.openingBalanceDate);

    ledgers.set(idStr, {
      ...acct,
      _id: acct._id,
      openingBalanceUSD: openUSD,
      openingBalanceFC: openFC,
      openingBalanceDate: acct.openingBalanceDate || null,
      openingBalanceIso: openIso,
      // Movements strictly before targetIso (rolled into dayOpening)
      beforeInUSD: 0,
      beforeInFC: 0,
      beforeOutUSD: 0,
      beforeOutFC: 0,
      // Movements on targetIso
      dayInUSD: 0,
      dayInFC: 0,
      dayOutUSD: 0,
      dayOutFC: 0,
      // Movements after targetIso (for liveBalance across all history)
      afterInUSD: 0,
      afterInFC: 0,
      afterOutUSD: 0,
      afterOutFC: 0,
    });
  }

  const applyMovement = (acct, txDateInput, inUSD, inFC, outUSD, outFC) => {
    if (!acct) return;
    const idStr = String(acct._id || acct.name || '');
    const entry = ledgers.get(idStr);
    if (!entry) return;

    const txIso = toIsoDay(txDateInput);
    if (!txIso) return;

    // If account has an explicit openingBalanceDate (e.g., synced from Today's Cash),
    // ignore transactions strictly prior to that effective date to avoid double-counting.
    if (entry.openingBalanceIso && txIso < entry.openingBalanceIso) {
      return;
    }

    const iU = safeNum(inUSD);
    const iF = safeNum(inFC);
    const oU = safeNum(outUSD);
    const oF = safeNum(outFC);

    if (txIso < targetIso) {
      entry.beforeInUSD += iU;
      entry.beforeInFC += iF;
      entry.beforeOutUSD += oU;
      entry.beforeOutFC += oF;
    } else if (txIso === targetIso) {
      entry.dayInUSD += iU;
      entry.dayInFC += iF;
      entry.dayOutUSD += oU;
      entry.dayOutFC += oF;
    } else {
      entry.afterInUSD += iU;
      entry.afterInFC += iF;
      entry.afterOutUSD += oU;
      entry.afterOutFC += oF;
    }
  };

  // 1. Payments Received (net of deposit fees; refunds deducted with withdrawal fees)
  for (const p of payments) {
    if (!p || p.status === 'Voided' || p.modes === 'Credit-Account') continue;
    const acct = resolveMatchingAccount(accounts, p.bankAccountId, p.bankAccountName);
    if (!acct) continue;
    const delta = extractPaymentBankDelta(p);
    applyMovement(acct, p.paymentDate, delta.inUSD, delta.inFC, delta.outUSD, delta.outFC);
  }

  // 2. Daily Expenses paid from a Bank / Mobile Money account (skipping mirror isAutoBankFee entries that have a sourceRef)
  for (const e of expenses) {
    if (!e) continue;
    if (e.isAutoBankFee && e.sourceRef && e.sourceRef.id) {
      // Fee is already accounted for directly on its source Payment / Expense / Item Purchase
      continue;
    }
    const acct = resolveMatchingAccount(accounts, e.paidFromAccountId, e.paidFromAccountName);
    if (!acct) continue;
    const amtFC = safeNum(e.amount);
    const totUSD = safeNum(e.total);
    const feeUSD = e.isAutoBankFee ? 0 : Math.max(0, safeNum(e.bankFeeUSD));
    const feeFC = e.isAutoBankFee ? 0 : Math.max(0, safeNum(e.bankFeeFC));

    const principalFC = amtFC > 0 ? amtFC : 0;
    const principalUSD = amtFC === 0 ? totUSD : 0;
    applyMovement(acct, e.expenseDate, 0, 0, principalUSD + feeUSD, principalFC + feeFC);
  }

  // 3. Item Purchase payments paid from a Bank / Mobile Money account (principal + withdrawal fees)
  for (const ip of itemPurchases) {
    if (!ip || !Array.isArray(ip.payments)) continue;
    for (const pmt of ip.payments) {
      if (!pmt) continue;
      const acct = resolveMatchingAccount(accounts, pmt.bankAccountId, pmt.bankAccountName);
      if (!acct) continue;
      const pUSD = safeNum(pmt.amount);
      const pFC = safeNum(pmt.amountFC);
      const fUSD = Math.max(0, safeNum(pmt.bankFeeUSD));
      const fFC = Math.max(0, safeNum(pmt.bankFeeFC));
      applyMovement(acct, pmt.date || ip.itemPurchaseDate, 0, 0, pUSD + fUSD, pFC + fFC);
    }
  }

  // 4. Payroll paid from a Bank / Mobile Money account (future-proof support)
  for (const pr of payrolls) {
    if (!pr || pr.status !== 'Paid') continue;
    const acct = resolveMatchingAccount(
      accounts,
      pr.paidFromAccountId || pr.bankAccountId,
      pr.paidFromAccountName || pr.bankAccountName
    );
    if (!acct) continue;
    const pUSD = safeNum(pr.amountPayUSD);
    const pFC = safeNum(pr.amountPayFC);
    const fUSD = Math.max(0, safeNum(pr.bankFeeUSD));
    const fFC = Math.max(0, safeNum(pr.bankFeeFC));
    applyMovement(acct, pr.payDate, 0, 0, pUSD + fUSD, pFC + fFC);
  }

  // 5. Bank / Cash Transfers & External Deposits (Rule 176)
  // { date, fundingSource, fromAccountId, fromAccountName, toAccountId, toAccountName, amountUSD, amountFC, feeUSD, feeFC }
  for (const tr of transfers) {
    if (!tr) continue;
    const amtUSD = Math.max(0, safeNum(tr.amountUSD));
    const amtFC = Math.max(0, safeNum(tr.amountFC));
    const fUSD = Math.max(0, safeNum(tr.feeUSD));
    const fFC = Math.max(0, safeNum(tr.feeFC));
    const fromAcct = resolveMatchingAccount(accounts, tr.fromAccountId, tr.fromAccountName);
    const toAcct = resolveMatchingAccount(accounts, tr.toAccountId, tr.toAccountName);
    if (fromAcct) {
      applyMovement(fromAcct, tr.date, 0, 0, amtUSD + fUSD, amtFC + fFC);
      if (toAcct) {
        applyMovement(toAcct, tr.date, amtUSD, amtFC, 0, 0);
      }
    } else if (toAcct) {
      // External Cash / Capital Injection or Physical Cash Box -> Bank deposit:
      // Deduct applied deposit fee from gross inflow (mirror isAutoBankFee expense with sourceRef is skipped above).
      const netInUSD = round2(amtUSD - fUSD);
      const netInFC = round2(amtFC - fFC);
      applyMovement(
        toAcct,
        tr.date,
        Math.max(0, netInUSD),
        Math.max(0, netInFC),
        netInUSD < 0 ? Math.abs(netInUSD) : 0,
        netInFC < 0 ? Math.abs(netInFC) : 0
      );
    }
  }

  return Array.from(ledgers.values()).map((entry) => {
    const dayOpeningUSD = round2(entry.openingBalanceUSD + entry.beforeInUSD - entry.beforeOutUSD);
    const dayOpeningFC = round2(entry.openingBalanceFC + entry.beforeInFC - entry.beforeOutFC);
    const dayInUSD = round2(entry.dayInUSD);
    const dayInFC = round2(entry.dayInFC);
    const dayOutUSD = round2(entry.dayOutUSD);
    const dayOutFC = round2(entry.dayOutFC);
    const dayClosingUSD = round2(dayOpeningUSD + dayInUSD - dayOutUSD);
    const dayClosingFC = round2(dayOpeningFC + dayInFC - dayOutFC);
    const liveBalanceUSD = round2(dayClosingUSD + entry.afterInUSD - entry.afterOutUSD);
    const liveBalanceFC = round2(dayClosingFC + entry.afterInFC - entry.afterOutFC);

    return {
      ...entry,
      targetDate: targetIso,
      dayOpeningUSD,
      dayOpeningFC,
      dayInUSD,
      dayInFC,
      dayOutUSD,
      dayOutFC,
      dayClosingUSD,
      dayClosingFC,
      liveBalanceUSD,
      liveBalanceFC,
      isAutoCalculated: true,
      isLocked: true,
    };
  });
}

function buildBranchQuery(branchId) {
  if (!branchId || branchId === 'ALL') return {};
  if (branchId === 'HQ') {
    return { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] };
  }
  return { branchId };
}

/**
 * Fetches accounts & all linked bank transactions for a branch and computes live + per-day balances.
 */
async function computeBranchBankBalances({ branchId = 'HQ', targetDate = null, activeOnly = false } = {}) {
  const acctFilter = buildBranchQuery(branchId);
  if (activeOnly) {
    acctFilter.isActive = true;
  }

  const accounts = await bankAccountSchema.find(acctFilter).sort({ name: 1 }).lean();
  if (accounts.length === 0) return [];

  const txBranchFilter = buildBranchQuery(branchId);
  const accountIds = accounts.map((a) => String(a._id));
  const accountNamesRegex = accounts.map(
    (a) => new RegExp(`^${String(a.name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  );

  const [payments, expenses, itemPurchases, payrolls, transfers] = await Promise.all([
    paymentSchema
      .find({
        $and: [
          txBranchFilter,
          { status: { $ne: 'Voided' }, modes: { $ne: 'Credit-Account' } },
          {
            $or: [
              { bankAccountId: { $in: accountIds } },
              { bankAccountName: { $in: accountNamesRegex } },
            ],
          },
        ],
      })
      .select('paymentDate modes status transactionType excessAction reason PaymentReceivedFC PaymentReceivedUSD returnFC returnUSD remaining amount bankAccountId bankAccountName bankFeeUSD bankFeeFC')
      .lean(),
    expenseSchema
      .find({
        $and: [
          txBranchFilter,
          {
            $or: [
              { paidFromAccountId: { $in: accountIds } },
              { paidFromAccountName: { $in: accountNamesRegex } },
            ],
          },
        ],
      })
      .select('expenseDate amount total paidFromAccountId paidFromAccountName bankFeeUSD bankFeeFC isAutoBankFee sourceRef')
      .lean(),
    itemPurchaseSchema
      .find({
        $and: [
          txBranchFilter,
          {
            payments: {
              $elemMatch: {
                $or: [
                  { bankAccountId: { $in: accountIds } },
                  { bankAccountName: { $in: accountNamesRegex } },
                ],
              },
            },
          },
        ],
      })
      .select('itemPurchaseDate payments')
      .lean(),
    payRollSchema
      .find({
        $and: [
          txBranchFilter,
          { status: 'Paid' },
          {
            $or: [
              { paidFromAccountId: { $in: accountIds } },
              { bankAccountId: { $in: accountIds } },
              { paidFromAccountName: { $in: accountNamesRegex } },
              { bankAccountName: { $in: accountNamesRegex } },
            ],
          },
        ],
      })
      .select('payDate status amountPayUSD amountPayFC paidFromAccountId paidFromAccountName bankAccountId bankAccountName bankFeeUSD bankFeeFC')
      .lean(),
    bankTransferSchema
      .find({
        $and: [
          txBranchFilter,
          {
            $or: [
              { toAccountId: { $in: accountIds } },
              { toAccountName: { $in: accountNamesRegex } },
              { fromAccountId: { $in: accountIds } },
              { fromAccountName: { $in: accountNamesRegex } },
            ],
          },
        ],
      })
      .select('date fundingSource fromAccountId fromAccountName toAccountId toAccountName amountUSD amountFC feeUSD feeFC')
      .lean(),
  ]);

  return computeBankAccountLedgersPure({
    accounts,
    payments,
    expenses,
    itemPurchases,
    payrolls,
    transfers,
    targetDate,
  });
}

// ── Per-Account Bank & Mobile Money Statement / Running-Balance Ledger (Rule 258) ──

function formatIsoToDMY(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function toTimestamp(dateInput) {
  if (!dateInput) return 0;
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

function resolveCustomerLabel(c) {
  if (!c) return '';
  if (typeof c === 'string') return c.trim();
  return String(c.Customer || c.customerName || c.companyName || c.name || '').trim();
}

function resolveExpenseCategoryLabel(ec) {
  if (!ec) return '';
  if (typeof ec === 'string') return ec.trim();
  return String(ec.expensesCategory || ec.name || '').trim();
}

function resolveAccountInfoLabel(info) {
  if (!info) return '';
  if (typeof info === 'string') return info.trim();
  return String(info.name || info.projectName || info.customerName || info.Customer || info.employeeName || '').trim();
}

function resolveEmployeeLabel(emp) {
  if (!emp) return '';
  if (Array.isArray(emp)) {
    return emp
      .map((item) => {
        if (!item) return '';
        if (typeof item === 'string') return item.trim();
        return String(item.employeeName || item.employee || item.name || '').trim();
      })
      .filter(Boolean)
      .join(', ');
  }
  if (typeof emp === 'string') return emp.trim();
  return String(emp.employeeName || emp.employee || emp.name || '').trim();
}

/**
 * Extracts gross IN / OUT / FEE breakdown from a Payment Received document
 * such that (inUSD - outUSD - feeUSD) === extractPaymentBankDelta(row).deltaUSD (exact $0.00 parity).
 */
function extractPaymentStatementBreakdown(row) {
  if (!row || row.status === 'Voided' || row.modes === 'Credit-Account') {
    return { inUSD: 0, inFC: 0, outUSD: 0, outFC: 0, feeUSD: 0, feeFC: 0, isRefund: false };
  }
  const payFC = safeNum(row.PaymentReceivedFC);
  const payUSD = safeNum(row.PaymentReceivedUSD);
  const retFC = safeNum(row.returnFC);
  const retUSD = safeNum(row.returnUSD);
  const rem = safeNum(row.remaining);
  const amt = safeNum(row.amount);
  const feeUSD = round2(Math.max(0, safeNum(row.bankFeeUSD)));
  const feeFC = round2(Math.max(0, safeNum(row.bankFeeFC)));

  if (row.transactionType === 'Refund') {
    const refundFC = payFC > 0 ? payFC : 0;
    const refundUSD = payUSD > 0 ? payUSD : (refundFC > 0 ? 0 : (amt > 0 ? amt : 0));
    return {
      inUSD: 0,
      inFC: 0,
      outUSD: round2(refundUSD),
      outFC: round2(refundFC),
      feeUSD,
      feeFC,
      isRefund: true,
    };
  }

  let grossUSD = payUSD;
  let grossFC = payFC;
  let extraCreditCashUSD = 0;

  if (row.excessAction === 'Return') {
    if (row.modes === 'Cash' && amt > 0) {
      grossUSD = Math.max(payUSD + retUSD, amt);
      grossFC = payFC;
    } else {
      grossUSD = payUSD + retUSD;
      grossFC = payFC + retFC;
    }
  } else if (row.reason === 'Customer Credit') {
    if (payUSD === 0 && payFC === 0) {
      grossUSD = rem > 0 ? rem : amt;
    } else {
      grossUSD = payUSD;
    }
  } else {
    if (grossUSD === 0 && grossFC === 0 && amt > 0) {
      grossUSD = amt;
    }
    if (rem > 0) {
      extraCreditCashUSD = rem;
    }
  }

  const netReceivedFC = round2(grossFC - retFC);
  const netReceivedUSD = round2(grossUSD + extraCreditCashUSD - retUSD);

  return {
    inUSD: netReceivedUSD > 0 ? netReceivedUSD : 0,
    inFC: netReceivedFC > 0 ? netReceivedFC : 0,
    outUSD: netReceivedUSD < 0 ? round2(Math.abs(netReceivedUSD)) : 0,
    outFC: netReceivedFC < 0 ? round2(Math.abs(netReceivedFC)) : 0,
    feeUSD,
    feeFC,
    isRefund: false,
  };
}

/**
 * Pure per-account running-balance statement engine (zero DB dependency, unit-testable).
 * Reuses the exact same matching, openingBalanceDate cutoff, and fee rules as computeBankAccountLedgersPure()
 * so Closing Running Balance is guaranteed to match LIVE AVAILABLE BALANCE with $0.00 / FC 0.00 variance.
 */
function computeBankAccountStatementPure({
  account,
  allAccounts = null,
  payments = [],
  expenses = [],
  itemPurchases = [],
  payrolls = [],
  transfers = [],
  fromDate = null,
  toDate = null,
  direction = 'ALL',
  search = '',
}) {
  if (!account) {
    return null;
  }

  const acctList = Array.isArray(allAccounts) && allAccounts.length > 0 ? allAccounts : [account];
  const targetIdStr = String(account._id || '');
  const targetNameUpper = normalizeName(account.name);
  const isTargetAccount = (acct) => {
    if (!acct) return false;
    if (targetIdStr && String(acct._id || '') === targetIdStr) return true;
    return targetNameUpper !== '' && normalizeName(acct.name) === targetNameUpper;
  };

  // Canonical live balance reference from computeBankAccountLedgersPure for strict parity verification
  const canonicalLedgers = computeBankAccountLedgersPure({
    accounts: acctList,
    payments,
    expenses,
    itemPurchases,
    payrolls,
    transfers,
  });
  const canonicalAcctLedger = canonicalLedgers.find((l) => isTargetAccount(l)) || null;

  const openUSD = round2(safeNum(account.openingBalanceUSD));
  const openFC = round2(safeNum(account.openingBalanceFC));
  const openIso = toIsoDay(account.openingBalanceDate);

  const movements = [];

  const pushMovement = (mov) => {
    if (!mov || !mov.dateIso) return;
    // Strict parity with computeBankAccountLedgersPure: ignore transactions strictly prior to openingBalanceDate
    if (openIso && mov.dateIso < openIso) return;
    movements.push(mov);
  };

  // 1. Deposits & Cash Box Transfers (DEP-xxxx)
  for (const tr of transfers) {
    if (!tr) continue;
    const txIso = toIsoDay(tr.date);
    if (!txIso) continue;
    const amtUSD = round2(Math.max(0, safeNum(tr.amountUSD)));
    const amtFC = round2(Math.max(0, safeNum(tr.amountFC)));
    const fUSD = round2(Math.max(0, safeNum(tr.feeUSD)));
    const fFC = round2(Math.max(0, safeNum(tr.feeFC)));
    const fromAcct = resolveMatchingAccount(acctList, tr.fromAccountId, tr.fromAccountName);
    const toAcct = resolveMatchingAccount(acctList, tr.toAccountId, tr.toAccountName);
    const ref = tr.transferNumber || 'DEP';
    const ts = toTimestamp(tr.createdAt || tr.date);

    if (fromAcct && isTargetAccount(fromAcct)) {
      const targetLabel = tr.toAccountName || (toAcct ? toAcct.name : 'Account');
      const descParts = [`Transfer to ${targetLabel}`, String(tr.description || '').trim()].filter(Boolean);
      pushMovement({
        id: `tr-out-${tr._id || ref}`,
        sourceType: 'transfer',
        sourceOrder: 1,
        dateIso: txIso,
        dateDisplay: formatIsoToDMY(txIso),
        sortTimestamp: ts,
        ref,
        type: 'Transfer Out',
        party: targetLabel,
        description: descParts.join(' — '),
        inUSD: 0,
        inFC: 0,
        outUSD: amtUSD,
        outFC: amtFC,
        feeUSD: fUSD,
        feeFC: fFC,
      });
    }

    if (toAcct && isTargetAccount(toAcct)) {
      const isCashBox = String(tr.fundingSource || '').toUpperCase() === 'CASH_BOX';
      const sourceLabel = fromAcct
        ? fromAcct.name
        : (isCashBox ? 'Physical Cash Box' : 'External Cash / Capital Injection');
      const typeLabel = fromAcct
        ? 'Transfer In'
        : (isCashBox ? 'Cash Box Deposit' : 'Deposit / Top-Up');
      const descParts = [sourceLabel, String(tr.description || '').trim()].filter(Boolean);
      // Bank-to-bank transfer: fee was applied to fromAcct; External/Cash Box deposit: fee applied to toAcct
      const appliedFeeUSD = fromAcct ? 0 : fUSD;
      const appliedFeeFC = fromAcct ? 0 : fFC;
      pushMovement({
        id: `tr-in-${tr._id || ref}`,
        sourceType: 'transfer',
        sourceOrder: 1,
        dateIso: txIso,
        dateDisplay: formatIsoToDMY(txIso),
        sortTimestamp: ts,
        ref,
        type: typeLabel,
        party: sourceLabel,
        description: descParts.join(' — '),
        inUSD: amtUSD,
        inFC: amtFC,
        outUSD: 0,
        outFC: 0,
        feeUSD: appliedFeeUSD,
        feeFC: appliedFeeFC,
      });
    }
  }

  // 2. Customer Payments & Refunds (PAY-xxxx)
  for (const p of payments) {
    if (!p || p.status === 'Voided' || p.modes === 'Credit-Account') continue;
    const acct = resolveMatchingAccount(acctList, p.bankAccountId, p.bankAccountName);
    if (!isTargetAccount(acct)) continue;
    const txIso = toIsoDay(p.paymentDate);
    if (!txIso) continue;

    const br = extractPaymentStatementBreakdown(p);
    if (br.inUSD === 0 && br.inFC === 0 && br.outUSD === 0 && br.outFC === 0 && br.feeUSD === 0 && br.feeFC === 0) {
      continue;
    }

    const cust = resolveCustomerLabel(p.customerName) || 'Customer';
    const ref =
      p.paymentNumber !== undefined && p.paymentNumber !== null && String(p.paymentNumber).trim() !== ''
        ? `PAY-${String(p.paymentNumber).padStart(4, '0')}`
        : 'PAY';
    const extraDesc = [p.reason, p.description].map((s) => String(s || '').trim()).filter(Boolean).join(' · ');
    pushMovement({
      id: `pay-${p._id || ref}`,
      sourceType: 'payment',
      sourceOrder: 2,
      dateIso: txIso,
      dateDisplay: formatIsoToDMY(txIso),
      sortTimestamp: toTimestamp(p.paymentDate),
      ref,
      type: br.isRefund ? 'Customer Refund' : 'Customer Payment',
      party: cust,
      description: extraDesc ? `${cust} — ${extraDesc}` : cust,
      inUSD: br.inUSD,
      inFC: br.inFC,
      outUSD: br.outUSD,
      outFC: br.outFC,
      feeUSD: br.feeUSD,
      feeFC: br.feeFC,
    });
  }

  // 3. Daily Expenses paid from this account (D-xxxx; skips mirror isAutoBankFee with sourceRef)
  for (const e of expenses) {
    if (!e) continue;
    if (e.isAutoBankFee && e.sourceRef && e.sourceRef.id) continue;
    const acct = resolveMatchingAccount(acctList, e.paidFromAccountId, e.paidFromAccountName);
    if (!isTargetAccount(acct)) continue;
    const txIso = toIsoDay(e.expenseDate);
    if (!txIso) continue;

    const amtFC = safeNum(e.amount);
    const totUSD = safeNum(e.total);
    const feeUSD = e.isAutoBankFee ? 0 : round2(Math.max(0, safeNum(e.bankFeeUSD)));
    const feeFC = e.isAutoBankFee ? 0 : round2(Math.max(0, safeNum(e.bankFeeFC)));
    const principalFC = round2(amtFC > 0 ? amtFC : 0);
    const principalUSD = round2(amtFC === 0 ? totUSD : 0);

    const ref =
      e.expenseNumber !== undefined && e.expenseNumber !== null && String(e.expenseNumber).trim() !== ''
        ? `D-${String(e.expenseNumber).padStart(4, '0')}`
        : 'EXP';
    const cat = resolveExpenseCategoryLabel(e.expenseCategory);
    const party =
      resolveAccountInfoLabel(e.accountNameInfo) ||
      resolveEmployeeLabel(e.employeeName) ||
      String(e.accountName || '').trim();
    const note = String(e.description || e.reason || '').trim();
    const descParts = [cat, party, note].filter(Boolean);

    pushMovement({
      id: `exp-${e._id || ref}`,
      sourceType: 'expense',
      sourceOrder: 3,
      dateIso: txIso,
      dateDisplay: formatIsoToDMY(txIso),
      sortTimestamp: toTimestamp(e.expenseDate),
      ref,
      type: e.isAutoBankFee ? 'Bank Fee' : 'Daily Expense',
      party: party || cat || 'Expense',
      description: descParts.join(' — ') || 'Daily Expense',
      inUSD: 0,
      inFC: 0,
      outUSD: principalUSD,
      outFC: principalFC,
      feeUSD,
      feeFC,
    });
  }

  // 4. Supplier / Item Purchase Payments (IP-xxxx)
  for (const ip of itemPurchases) {
    if (!ip || !Array.isArray(ip.payments)) continue;
    const baseRef =
      ip.itemPurchaseNumber !== undefined && ip.itemPurchaseNumber !== null && String(ip.itemPurchaseNumber).trim() !== ''
        ? `IP-${String(ip.itemPurchaseNumber).padStart(5, '0')}`
        : 'IP';
    const supplier = String(ip.manufacturer || '').trim() || 'Supplier';

    ip.payments.forEach((pmt, idx) => {
      if (!pmt) return;
      const acct = resolveMatchingAccount(acctList, pmt.bankAccountId, pmt.bankAccountName);
      if (!isTargetAccount(acct)) return;
      const txIso = toIsoDay(pmt.date || ip.itemPurchaseDate);
      if (!txIso) return;

      const pUSD = round2(safeNum(pmt.amount));
      const pFC = round2(safeNum(pmt.amountFC));
      const fUSD = round2(Math.max(0, safeNum(pmt.bankFeeUSD)));
      const fFC = round2(Math.max(0, safeNum(pmt.bankFeeFC)));
      const note = String(pmt.note || pmt.reference || ip.description || '').trim();
      const descParts = [supplier, note].filter(Boolean);

      pushMovement({
        id: `ip-${ip._id || baseRef}-${pmt._id || pmt.id || idx}`,
        sourceType: 'purchase',
        sourceOrder: 4,
        dateIso: txIso,
        dateDisplay: formatIsoToDMY(txIso),
        sortTimestamp: toTimestamp(pmt.date || ip.itemPurchaseDate),
        ref: baseRef,
        type: 'Supplier Payment',
        party: supplier,
        description: descParts.join(' — '),
        inUSD: 0,
        inFC: 0,
        outUSD: pUSD,
        outFC: pFC,
        feeUSD: fUSD,
        feeFC: fFC,
      });
    });
  }

  // 5. Payroll Paid from this account (PR-xxxx)
  for (const pr of payrolls) {
    if (!pr || pr.status !== 'Paid') continue;
    const acct = resolveMatchingAccount(
      acctList,
      pr.paidFromAccountId || pr.bankAccountId,
      pr.paidFromAccountName || pr.bankAccountName
    );
    if (!isTargetAccount(acct)) continue;
    const txIso = toIsoDay(pr.payDate);
    if (!txIso) continue;

    const pUSD = round2(safeNum(pr.amountPayUSD));
    const pFC = round2(safeNum(pr.amountPayFC));
    const fUSD = round2(Math.max(0, safeNum(pr.bankFeeUSD)));
    const fFC = round2(Math.max(0, safeNum(pr.bankFeeFC)));
    const empName = resolveEmployeeLabel(pr.employeeName) || 'Employee';
    const ref =
      pr.payNumber !== undefined && pr.payNumber !== null && String(pr.payNumber).trim() !== ''
        ? `PR-${String(pr.payNumber).padStart(4, '0')}`
        : 'PAYROLL';
    const monthIso = toIsoDay(pr.month);
    const monthLabel = monthIso ? monthIso.slice(0, 7) : '';
    const descParts = [empName, monthLabel ? `Payroll ${monthLabel}` : 'Payroll'].filter(Boolean);

    pushMovement({
      id: `pr-${pr._id || ref}`,
      sourceType: 'payroll',
      sourceOrder: 5,
      dateIso: txIso,
      dateDisplay: formatIsoToDMY(txIso),
      sortTimestamp: toTimestamp(pr.payDate),
      ref,
      type: 'Payroll',
      party: empName,
      description: descParts.join(' — '),
      inUSD: 0,
      inFC: 0,
      outUSD: pUSD,
      outFC: pFC,
      feeUSD: fUSD,
      feeFC: fFC,
    });
  }

  // Deterministic chronological sort
  movements.sort((a, b) => {
    if (a.dateIso !== b.dateIso) return a.dateIso < b.dateIso ? -1 : 1;
    if (a.sortTimestamp !== b.sortTimestamp) return a.sortTimestamp - b.sortTimestamp;
    if (a.sourceOrder !== b.sourceOrder) return a.sourceOrder - b.sourceOrder;
    return String(a.ref || '').localeCompare(String(b.ref || ''));
  });

  // Compute full canonical running balance from Opening Balance anchor
  let runUSD = openUSD;
  let runFC = openFC;

  const openingRow = {
    id: `opening-${targetIdStr || targetNameUpper}`,
    isAnchor: true,
    sourceType: 'opening',
    dateIso: openIso || '',
    dateDisplay: openIso ? formatIsoToDMY(openIso) : '—',
    ref: 'OPENING',
    type: 'Opening Balance',
    party: account.name,
    description: openIso ? `Opening Balance (as of ${openIso})` : 'Opening Balance',
    inUSD: 0,
    inFC: 0,
    outUSD: 0,
    outFC: 0,
    feeUSD: 0,
    feeFC: 0,
    deltaUSD: 0,
    deltaFC: 0,
    direction: 'OPENING',
    runningBalanceUSD: runUSD,
    runningBalanceFC: runFC,
  };

  const fullLedger = movements.map((m) => {
    const deltaUSD = round2(m.inUSD - m.outUSD - m.feeUSD);
    const deltaFC = round2(m.inFC - m.outFC - m.feeFC);
    runUSD = round2(runUSD + deltaUSD);
    runFC = round2(runFC + deltaFC);
    const rowDir = (m.inUSD > 0 || m.inFC > 0) ? 'IN' : 'OUT';
    return {
      ...m,
      isAnchor: false,
      deltaUSD,
      deltaFC,
      direction: rowDir,
      runningBalanceUSD: runUSD,
      runningBalanceFC: runFC,
    };
  });

  const allTimeClosingUSD = runUSD;
  const allTimeClosingFC = runFC;
  const liveBalanceUSD = canonicalAcctLedger ? round2(canonicalAcctLedger.liveBalanceUSD) : allTimeClosingUSD;
  const liveBalanceFC = canonicalAcctLedger ? round2(canonicalAcctLedger.liveBalanceFC) : allTimeClosingFC;
  const varianceUSD = round2(allTimeClosingUSD - liveBalanceUSD);
  const varianceFC = round2(allTimeClosingFC - liveBalanceFC);

  // Apply optional Date Range filter while preserving Brought Forward & true historical running balances
  const fromIso = toIsoDay(fromDate);
  const toIso = toIsoDay(toDate);

  let broughtForwardUSD = openUSD;
  let broughtForwardFC = openFC;
  let rangeRows = fullLedger;

  if (fromIso) {
    for (const r of fullLedger) {
      if (r.dateIso < fromIso) {
        broughtForwardUSD = r.runningBalanceUSD;
        broughtForwardFC = r.runningBalanceFC;
      }
    }
    rangeRows = rangeRows.filter((r) => r.dateIso >= fromIso);
  }
  if (toIso) {
    rangeRows = rangeRows.filter((r) => r.dateIso <= toIso);
  }

  // Apply direction filter (ALL / IN / OUT)
  const dirUpper = String(direction || 'ALL').trim().toUpperCase();
  let filteredMovements = rangeRows;
  if (dirUpper === 'IN') {
    filteredMovements = filteredMovements.filter((r) => r.direction === 'IN');
  } else if (dirUpper === 'OUT') {
    filteredMovements = filteredMovements.filter((r) => r.direction === 'OUT');
  }

  // Apply SEARCH filter (reusing parseDateRangeToken from queryFilterUtils.js for Date matching)
  const searchTrimmed = String(search || '').trim();
  if (searchTrimmed) {
    const qLower = searchTrimmed.toLowerCase();
    const dateRange = parseDateRangeToken(searchTrimmed);
    const rangeStartIso = dateRange ? toIsoDay(dateRange.start) : '';
    const rangeEndIso = dateRange ? toIsoDay(dateRange.end) : '';

    filteredMovements = filteredMovements.filter((r) => {
      if (dateRange && r.dateIso && r.dateIso >= rangeStartIso && r.dateIso < rangeEndIso) {
        return true;
      }
      const haystack = [
        r.dateIso,
        r.dateDisplay,
        r.ref,
        r.type,
        r.party,
        r.description,
        r.inUSD ? r.inUSD.toFixed(2) : '',
        r.outUSD ? r.outUSD.toFixed(2) : '',
        r.feeUSD ? r.feeUSD.toFixed(2) : '',
        r.inFC ? r.inFC.toFixed(2) : '',
        r.outFC ? r.outFC.toFixed(2) : '',
        r.feeFC ? r.feeFC.toFixed(2) : '',
        r.runningBalanceUSD.toFixed(2),
        r.runningBalanceFC.toFixed(2),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(qLower);
    });
  }

  // Build final visible entries list (prepend Opening / Brought Forward anchor when showing ALL & no search)
  const entries = [];
  if (dirUpper === 'ALL' && !searchTrimmed) {
    if (fromIso && (!openIso || fromIso > openIso)) {
      entries.push({
        ...openingRow,
        id: `bf-${targetIdStr || targetNameUpper}-${fromIso}`,
        dateIso: fromIso,
        dateDisplay: formatIsoToDMY(fromIso),
        ref: 'B/F',
        type: 'Brought Forward',
        description: `Balance Brought Forward (prior to ${fromIso})`,
        runningBalanceUSD: broughtForwardUSD,
        runningBalanceFC: broughtForwardFC,
      });
    } else {
      entries.push(openingRow);
    }
  }
  entries.push(...filteredMovements);

  // Period totals across displayed movements
  let periodInUSD = 0;
  let periodInFC = 0;
  let periodOutUSD = 0;
  let periodOutFC = 0;
  let periodFeeUSD = 0;
  let periodFeeFC = 0;
  for (const r of filteredMovements) {
    periodInUSD += r.inUSD;
    periodInFC += r.inFC;
    periodOutUSD += r.outUSD;
    periodOutFC += r.outFC;
    periodFeeUSD += r.feeUSD;
    periodFeeFC += r.feeFC;
  }

  const periodClosingUSD =
    rangeRows.length > 0 ? rangeRows[rangeRows.length - 1].runningBalanceUSD : broughtForwardUSD;
  const periodClosingFC =
    rangeRows.length > 0 ? rangeRows[rangeRows.length - 1].runningBalanceFC : broughtForwardFC;

  const hasFCActivity =
    String(account.supportedCurrencies || '').toUpperCase() === 'FC' ||
    String(account.supportedCurrencies || '').toUpperCase() === 'BOTH' ||
    openFC !== 0 ||
    liveBalanceFC !== 0 ||
    fullLedger.some((r) => r.inFC !== 0 || r.outFC !== 0 || r.feeFC !== 0);

  return {
    account: {
      _id: account._id,
      name: account.name,
      accountType: account.accountType || 'Bank',
      supportedCurrencies: account.supportedCurrencies || 'USD',
      openingBalanceUSD: openUSD,
      openingBalanceFC: openFC,
      openingBalanceDate: account.openingBalanceDate || null,
      openingBalanceIso: openIso,
      isActive: account.isActive !== false,
      notes: account.notes || '',
      hasFCActivity,
    },
    summary: {
      openingBalanceUSD: openUSD,
      openingBalanceFC: openFC,
      openingBalanceDate: openIso || null,
      broughtForwardUSD,
      broughtForwardFC,
      totalInUSD: round2(periodInUSD),
      totalInFC: round2(periodInFC),
      totalOutUSD: round2(periodOutUSD),
      totalOutFC: round2(periodOutFC),
      totalFeeUSD: round2(periodFeeUSD),
      totalFeeFC: round2(periodFeeFC),
      periodClosingUSD,
      periodClosingFC,
      closingBalanceUSD: allTimeClosingUSD,
      closingBalanceFC: allTimeClosingFC,
      liveBalanceUSD,
      liveBalanceFC,
      varianceUSD,
      varianceFC,
      isReconciled: Math.abs(varianceUSD) < 0.005 && Math.abs(varianceFC) < 0.005,
      totalMovements: fullLedger.length,
      filteredMovements: filteredMovements.length,
    },
    entries,
    totalCount: entries.length,
  };
}

/**
 * Fetches all linked transactions for a single Bank / Mobile Money account and builds its
 * canonical running-balance statement with exact $0.00 parity against LIVE AVAILABLE BALANCE.
 */
async function computeBankAccountStatement({
  accountId,
  branchId = 'HQ',
  fromDate = null,
  toDate = null,
  direction = 'ALL',
  search = '',
} = {}) {
  const safeId = toSafeObjectId(accountId);
  if (!safeId) return null;

  const account = await bankAccountSchema.findById(safeId).lean();
  if (!account) return null;

  const effectiveBranch = account.branchId || branchId || 'HQ';
  const branchFilter = buildBranchQuery(effectiveBranch);

  const allAccounts = await bankAccountSchema.find(branchFilter).sort({ name: 1 }).lean();
  const idStr = String(account._id);
  const nameRegex = new RegExp(`^${String(account.name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

  const [payments, expenses, itemPurchases, payrolls, transfers] = await Promise.all([
    paymentSchema
      .find({
        $and: [
          branchFilter,
          { status: { $ne: 'Voided' }, modes: { $ne: 'Credit-Account' } },
          { $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }] },
        ],
      })
      .select('paymentNumber paymentDate customerName modes status transactionType excessAction reason description PaymentReceivedFC PaymentReceivedUSD returnFC returnUSD remaining amount bankAccountId bankAccountName bankFeeUSD bankFeeFC')
      .lean(),
    expenseSchema
      .find({
        $and: [
          branchFilter,
          { $or: [{ paidFromAccountId: idStr }, { paidFromAccountName: nameRegex }] },
        ],
      })
      .select('expenseNumber expenseDate description reason expenseCategory accountName accountNameInfo employeeName amount total paidFromAccountId paidFromAccountName bankFeeUSD bankFeeFC isAutoBankFee sourceRef')
      .lean(),
    itemPurchaseSchema
      .find({
        $and: [
          branchFilter,
          {
            payments: {
              $elemMatch: {
                $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }],
              },
            },
          },
        ],
      })
      .select('itemPurchaseNumber itemPurchaseDate manufacturer description payments')
      .lean(),
    payRollSchema
      .find({
        $and: [
          branchFilter,
          { status: 'Paid' },
          {
            $or: [
              { paidFromAccountId: idStr },
              { bankAccountId: idStr },
              { paidFromAccountName: nameRegex },
              { bankAccountName: nameRegex },
            ],
          },
        ],
      })
      .select('payNumber payDate month status employeeName amountPayUSD amountPayFC paidFromAccountId paidFromAccountName bankAccountId bankAccountName bankFeeUSD bankFeeFC')
      .lean(),
    bankTransferSchema
      .find({
        $and: [
          branchFilter,
          {
            $or: [
              { toAccountId: idStr },
              { toAccountName: nameRegex },
              { fromAccountId: idStr },
              { fromAccountName: nameRegex },
            ],
          },
        ],
      })
      .select('transferNumber date createdAt fundingSource fromAccountId fromAccountName toAccountId toAccountName amountUSD amountFC feeUSD feeFC description')
      .lean(),
  ]);

  return computeBankAccountStatementPure({
    account,
    allAccounts,
    payments,
    expenses,
    itemPurchases,
    payrolls,
    transfers,
    fromDate,
    toDate,
    direction,
    search,
  });
}

module.exports = {
  round2,
  safeNum,
  toIsoDay,
  normalizeName,
  resolveMatchingAccount,
  extractPaymentBankDelta,
  extractPaymentStatementBreakdown,
  computeBankAccountLedgersPure,
  computeBranchBankBalances,
  computeBankAccountStatementPure,
  computeBankAccountStatement,
};
