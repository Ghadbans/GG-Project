/**
 * Canonical Bank & Mobile Money Fee Calculation & Auto-Posting Engine (Rule 154)
 *
 * - Strictly separates USD and FC fees (never converts FC/rate into USD fees).
 * - Stores immutable fee snapshots on transactions so future fee edits in Rate
 *   never alter historical transactions.
 * - Auto-posts / updates / deletes linked `BANK FEES` Daily Expenses so P&L OpEx
 *   and bank balances reconcile 100% automatically without touching Physical Cash.
 */

const expenseSchema = require('../model/ExpenseSchema');
const dailyExpensesCategorySchema = require('../model/dailyExpensesCategorySchema');
const { toSafeObjectId } = require('./objectIdUtils');

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/**
 * Pure fee calculator for deposit ('deposit') or withdrawal ('withdrawal').
 */
function calculateBankFee(account, direction = 'deposit', grossUSD = 0, grossFC = 0) {
  const gUSD = safeNum(grossUSD);
  const gFC = safeNum(grossFC);
  if (!account || typeof account !== 'object') {
    return { feeUSD: 0, feeFC: 0, snapshot: null };
  }

  const isDeposit = String(direction).toLowerCase() === 'deposit';
  const feeType = String(
    isDeposit ? account.depositFeeType : account.withdrawalFeeType || 'NONE'
  ).toUpperCase();
  const flatUSD = safeNum(isDeposit ? account.depositFeeFlatUSD : account.withdrawalFeeFlatUSD);
  const flatFC = safeNum(isDeposit ? account.depositFeeFlatFC : account.withdrawalFeeFlatFC);
  const pct = safeNum(isDeposit ? account.depositFeePercent : account.withdrawalFeePercent);

  let feeUSD = 0;
  let feeFC = 0;

  if (feeType === 'FLAT' || feeType === 'BOTH') {
    if (gUSD > 0) feeUSD += flatUSD;
    if (gFC > 0) feeFC += flatFC;
  }
  if (feeType === 'PERCENT' || feeType === 'BOTH') {
    if (gUSD > 0 && pct > 0) feeUSD += (gUSD * pct) / 100;
    if (gFC > 0 && pct > 0) feeFC += (gFC * pct) / 100;
  }

  feeUSD = round2(feeUSD);
  feeFC = round2(feeFC);

  return {
    feeUSD,
    feeFC,
    snapshot: {
      accountId: account._id ? String(account._id) : '',
      accountName: String(account.name || '').trim().toUpperCase(),
      direction: isDeposit ? 'deposit' : 'withdrawal',
      feeType,
      flatUSD,
      flatFC,
      percent: pct,
      calculatedUSD: feeUSD,
      calculatedFC: feeFC,
      capturedAt: new Date().toISOString(),
    },
  };
}

async function ensureBankFeesCategory() {
  let cat = await dailyExpensesCategorySchema
    .findOne({ expensesCategory: /^bank fees$/i })
    .lean();
  if (!cat) {
    cat = await dailyExpensesCategorySchema.create({ expensesCategory: 'BANK FEES' });
  }
  return {
    _id: String(cat._id),
    expensesCategory: cat.expensesCategory || 'BANK FEES',
  };
}

async function deleteLinkedBankFeeExpense(linkedExpenseId) {
  const safeId = toSafeObjectId(linkedExpenseId);
  if (!safeId) return;
  try {
    await expenseSchema.findByIdAndDelete(safeId);
  } catch (err) {
    console.error('[bankFeeUtils] Failed to delete linked bank fee expense:', err.message);
  }
}

/**
 * Create, update, or remove a linked `BANK FEES` expense in `expenseSchema`.
 * Returns the linked expense `_id` (string) or `null` if no fee applies.
 */
async function syncLinkedBankFeeExpense({
  sourceType,
  sourceId,
  sourceNumber,
  date,
  branchId = 'HQ',
  accountId = '',
  accountName = '',
  feeUSD = 0,
  feeFC = 0,
  rate = 2300,
  direction = 'deposit',
  actorName = 'System',
  existingExpenseId = null,
}) {
  const cleanFeeUSD = round2(safeNum(feeUSD));
  const cleanFeeFC = round2(safeNum(feeFC));

  // If fee is 0 (or waived/cleared), delete any prior linked fee expense
  if (cleanFeeUSD <= 0 && cleanFeeFC <= 0) {
    if (existingExpenseId) {
      await deleteLinkedBankFeeExpense(existingExpenseId);
    }
    return null;
  }

  const safeRate = safeNum(rate) > 100 ? safeNum(rate) : 2800;
  // Rule 160: Sum both USD and FC-converted fees so mixed USD+FC bank fees never drop feeFC
  const effectiveTotalUSD = round2(cleanFeeUSD + (cleanFeeFC > 0 ? cleanFeeFC / safeRate : 0));
  const categoryObj = await ensureBankFeesCategory();
  const dirLabel = String(direction).toLowerCase() === 'deposit' ? 'DEPOSIT' : 'WITHDRAWAL';
  const acctLabel = String(accountName || 'BANK').trim().toUpperCase();
  const refLabel = sourceNumber ? ` — ${sourceNumber}` : '';
  const description = `BANK ${dirLabel} FEE (${acctLabel})${refLabel}`;
  const safeDate = date ? new Date(date) : new Date();

  const existingObjId = toSafeObjectId(existingExpenseId);
  if (existingObjId) {
    const updated = await expenseSchema.findByIdAndUpdate(
      existingObjId,
      {
        $set: {
          expenseDate: isNaN(safeDate.getTime()) ? new Date() : safeDate,
          description,
          expenseCategory: categoryObj,
          accountName: 'Office',
          amount: cleanFeeFC,
          rate: safeRate,
          total: effectiveTotalUSD,
          paidFromAccountId: accountId ? String(accountId) : '',
          paidFromAccountName: acctLabel,
          isAutoBankFee: true,
          sourceRef: {
            type: sourceType,
            id: String(sourceId || ''),
            number: String(sourceNumber || ''),
          },
        },
      },
      { new: true }
    );
    if (updated) return String(updated._id);
  }

  // Create new linked BANK FEES expense with next sequential expenseNumber for branch
  const highest = await expenseSchema
    .findOne({ branchId })
    .sort({ expenseNumber: -1 })
    .lean();
  const nextNum = (Number(highest?.expenseNumber) || 0) + 1;

  const created = await expenseSchema.create({
    branchId,
    expenseDate: isNaN(safeDate.getTime()) ? new Date() : safeDate,
    expenseNumber: nextNum,
    description,
    expenseCategory: categoryObj,
    accountName: 'Office',
    accountNameInfo: { _id: accountId ? String(accountId) : '', name: acctLabel },
    amount: cleanFeeFC,
    rate: safeRate,
    total: effectiveTotalUSD,
    paidFromAccountId: accountId ? String(accountId) : '',
    paidFromAccountName: acctLabel,
    isAutoBankFee: true,
    sourceRef: {
      type: sourceType,
      id: String(sourceId || ''),
      number: String(sourceNumber || ''),
    },
    Create: {
      person: actorName || 'System',
      dateComment: (isNaN(safeDate.getTime()) ? new Date() : safeDate).toISOString().slice(0, 10),
    },
  });

  return String(created._id);
}

module.exports = {
  round2,
  safeNum,
  calculateBankFee,
  ensureBankFeesCategory,
  syncLinkedBankFeeExpense,
  deleteLinkedBankFeeExpense,
};
