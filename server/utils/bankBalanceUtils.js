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

module.exports = {
  round2,
  safeNum,
  toIsoDay,
  normalizeName,
  resolveMatchingAccount,
  extractPaymentBankDelta,
  computeBankAccountLedgersPure,
  computeBranchBankBalances,
};
