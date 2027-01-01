const express = require('express');
const router = express.Router();
const bankAccountSchema = require('../model/bankAccountSchema');
const bankTransferSchema = require('../model/bankTransferSchema');
const grantAccessSchema = require('../model/grantAccessSchema');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const cashSchema = require('../model/cashSchema');
const rateSchema = require('../model/rateSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const { isMasterOrCEO, isAdminOrCEO } = require('../Middleware/auth');
const { inferCashAccountType, parseCleanNumber, round2 } = require('../utils/cashUtils');
const { computeBranchBankBalances, computeBankAccountStatement } = require('../utils/bankBalanceUtils');
const {
  calculateBankFee,
  syncLinkedBankFeeExpense,
  deleteLinkedBankFeeExpense,
} = require('../utils/bankFeeUtils');

/**
 * Grant Access guard for Bank & Mobile Money Accounts mutations (Rule 169).
 * - GG and CEO always allowed.
 * - ADMIN allowed by default unless explicitly denied (manageBankAccounts === false) in Grant Access.
 * - All other users require explicit manageBankAccounts === true in Grant Access.
 */
async function canUserManageBankAccounts(user) {
  if (!user) return false;
  if (isMasterOrCEO(user)) return true;

  const uid = String(user._id || '');
  const uName = String(user.employeeName || '').trim();
  const gaOr = [];
  if (uid) gaOr.push({ userID: uid });
  if (uName) gaOr.push({ employeeName: new RegExp(`^${uName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });

  const ga = gaOr.length > 0 ? await grantAccessSchema.findOne({ $or: gaOr }).lean() : null;
  if (ga && ga.manageBankAccounts !== undefined) {
    return Boolean(ga.manageBankAccounts);
  }
  return isAdminOrCEO(user);
}

async function requireManageBankAccounts(req, res, next) {
  try {
    const allowed = await canUserManageBankAccounts(req.user);
    if (!allowed) {
      return res.status(403).json({
        status: 403,
        code: 'BANK_ACCOUNTS_FORBIDDEN',
        message: 'Forbidden: "Manage Bank & Mobile Money Accounts & Balances" permission is required in Grant Access.',
      });
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

function parseOptionalDate(val) {
  if (val === null || val === undefined || val === '') return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function parseBalanceNumber(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

const DEFAULT_SEED_ACCOUNTS = [
  {
    name: 'SOFI',
    accountType: 'Bank',
    supportedCurrencies: 'USD',
    depositFeeType: 'FLAT',
    depositFeeFlatUSD: 10,
    depositFeeFlatFC: 0,
    depositFeePercent: 0,
    withdrawalFeeType: 'PERCENT',
    withdrawalFeeFlatUSD: 0,
    withdrawalFeeFlatFC: 0,
    withdrawalFeePercent: 1.6,
    isActive: true,
    notes: 'SOFIBANQUE SA ($10 flat deposit fee, 1.6% withdrawal fee — fully editable)',
  },
  {
    name: 'TMB',
    accountType: 'Bank',
    supportedCurrencies: 'USD',
    depositFeeType: 'NONE',
    depositFeeFlatUSD: 0,
    depositFeeFlatFC: 0,
    depositFeePercent: 0,
    withdrawalFeeType: 'NONE',
    withdrawalFeeFlatUSD: 0,
    withdrawalFeeFlatFC: 0,
    withdrawalFeePercent: 0,
    isActive: true,
    notes: 'Trust Merchant Bank (TMB)',
  },
  {
    name: 'WHISH',
    accountType: 'Mobile Money',
    supportedCurrencies: 'USD',
    depositFeeType: 'NONE',
    depositFeeFlatUSD: 0,
    depositFeeFlatFC: 0,
    depositFeePercent: 0,
    withdrawalFeeType: 'NONE',
    withdrawalFeeFlatUSD: 0,
    withdrawalFeeFlatFC: 0,
    withdrawalFeePercent: 0,
    isActive: true,
    notes: 'Whish Money',
  },
  {
    name: 'RAWBANK',
    accountType: 'Bank',
    supportedCurrencies: 'BOTH',
    depositFeeType: 'NONE',
    depositFeeFlatUSD: 0,
    depositFeeFlatFC: 0,
    depositFeePercent: 0,
    withdrawalFeeType: 'NONE',
    withdrawalFeeFlatUSD: 0,
    withdrawalFeeFlatFC: 0,
    withdrawalFeePercent: 0,
    isActive: true,
    notes: 'Rawbank DRC',
  },
];

// GET /endpoint/bank-accounts?branchId=HQ&activeOnly=true|false&includeBalances=true|false&date=YYYY-MM-DD
router.get('/bank-accounts', async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const activeOnly = req.query.activeOnly === 'true';
    const includeBalances = req.query.includeBalances === 'true';

    if (includeBalances) {
      const data = await computeBranchBankBalances({
        branchId,
        targetDate: req.query.date || null,
        activeOnly,
      });
      return res.json({ data, status: 200, message: 'Bank accounts & live balances fetched successfully.' });
    }

    const filter = {};
    if (branchId && branchId !== 'ALL') {
      filter.branchId = branchId;
    }
    if (activeOnly) {
      filter.isActive = true;
    }
    const data = await bankAccountSchema.find(filter).sort({ name: 1 }).lean();
    res.json({ data, status: 200, message: 'Bank accounts fetched successfully.' });
  } catch (err) {
    next(err);
  }
});

// GET /endpoint/bank-accounts/balances?branchId=HQ&date=YYYY-MM-DD&activeOnly=true|false
router.get('/bank-accounts/balances', async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const activeOnly = req.query.activeOnly !== 'false';
    const data = await computeBranchBankBalances({
      branchId,
      targetDate: req.query.date || null,
      activeOnly,
    });
    res.json({ data, status: 200, message: 'Bank account balances computed successfully.' });
  } catch (err) {
    next(err);
  }
});

// GET /endpoint/bank-accounts/:id/statement?branchId=HQ&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&direction=ALL|IN|OUT&search=...
router.get('/bank-accounts/:id/statement', async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ status: 400, message: 'Invalid bank account ID.' });
    }

    const statement = await computeBankAccountStatement({
      accountId: safeId,
      branchId: req.query.branchId || 'HQ',
      fromDate: req.query.fromDate || null,
      toDate: req.query.toDate || null,
      direction: req.query.direction || 'ALL',
      search: req.query.search || '',
    });

    if (!statement) {
      return res.status(404).json({ status: 404, message: 'Bank account not found.' });
    }

    res.json({
      data: statement,
      status: 200,
      message: `Statement computed for ${statement.account.name}.`,
    });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/sync-bank-balances-from-cash (One-time migration helper — requires Manage Bank Accounts permission)
router.post('/sync-bank-balances-from-cash', requireManageBankAccounts, async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const branchFilter =
      branchId === 'HQ'
        ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] }
        : { branchId };

    const accounts = await bankAccountSchema.find(branchFilter).sort({ name: 1 }).lean();
    if (accounts.length === 0) {
      return res.status(400).json({
        status: 400,
        message: 'No bank or mobile money accounts found to sync. Create accounts first.',
      });
    }

    // Find the most recent Today's Cash document containing at least one Bank / Mobile Money row
    const recentCashDocs = await cashSchema
      .find(branchFilter)
      .sort({ cashDate: -1 })
      .limit(60)
      .lean();

    let sourceDoc = null;
    let bankRows = [];
    for (const doc of recentCashDocs) {
      if (!Array.isArray(doc.amount)) continue;
      const found = doc.amount.filter((r) => inferCashAccountType(r) === 'Bank / Mobile Money');
      if (found.length > 0) {
        sourceDoc = doc;
        bankRows = found;
        break;
      }
    }

    if (!sourceDoc || bankRows.length === 0) {
      return res.status(404).json({
        status: 404,
        message: "No recent Today's Cash sheet with Bank / Mobile Money rows was found.",
      });
    }

    const synced = [];
    const unmatched = [];
    const effectiveDate = new Date(sourceDoc.cashDate);

    // Aggregate in case the same bank account appears more than once in the sheet
    const totalsByAcctId = new Map();
    const normalizeKey = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, ' ');
    const stripTrailingB = (s) => normalizeKey(s).replace(/\s+B$/, '');

    for (const row of bankRows) {
      const noteNorm = normalizeKey(row.note);
      const noteBase = stripTrailingB(row.note);
      const matchedAcct =
        accounts.find((a) => row.bankAccountId && String(a._id) === String(row.bankAccountId)) ||
        accounts.find((a) => normalizeKey(a.name) === noteNorm) ||
        accounts.find((a) => stripTrailingB(a.name) === noteBase);

      const fc = round2(parseCleanNumber(row.amountFC));
      const hasExplicitUsd = row.amountUsd !== undefined && row.amountUsd !== null && row.amountUsd !== '';
      const usd = round2(
        hasExplicitUsd ? parseCleanNumber(row.amountUsd) : fc === 0 ? parseCleanNumber(row.total) : 0
      );

      if (!matchedAcct) {
        unmatched.push({ note: noteNorm || '(UNNAMED)', usd, fc });
        continue;
      }

      const key = String(matchedAcct._id);
      const prev = totalsByAcctId.get(key) || { acct: matchedAcct, usd: 0, fc: 0, sourceNote: noteNorm };
      prev.usd = round2(prev.usd + usd);
      prev.fc = round2(prev.fc + fc);
      totalsByAcctId.set(key, prev);
    }

    for (const { acct, usd, fc, sourceNote } of totalsByAcctId.values()) {
      await bankAccountSchema.findByIdAndUpdate(acct._id, {
        $set: {
          openingBalanceUSD: usd,
          openingBalanceFC: fc,
          openingBalanceDate: effectiveDate,
          updatedAt: new Date(),
        },
      });
      synced.push({
        _id: acct._id,
        name: acct.name,
        sourceNote,
        openingBalanceUSD: usd,
        openingBalanceFC: fc,
        openingBalanceDate: effectiveDate,
      });
    }

    const refreshed = await computeBranchBankBalances({ branchId, activeOnly: false });
    res.json({
      status: 200,
      data: refreshed,
      synced,
      unmatched,
      sourceCashDate: sourceDoc.cashDate,
      sourceCashNumber: sourceDoc.cashNumber,
      message: `Synced ${synced.length} account(s) from Today's Cash (${effectiveDate.toISOString().slice(0, 10)}).`,
    });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/seed-default-bank-accounts (Manual UI action only — never run on server boot)
router.post('/seed-default-bank-accounts', requireManageBankAccounts, async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const created = [];
    for (const seed of DEFAULT_SEED_ACCOUNTS) {
      const exists = await bankAccountSchema
        .findOne({ branchId, name: seed.name })
        .lean();
      if (!exists) {
        const doc = await bankAccountSchema.create({
          ...seed,
          branchId,
          Create: { person: req.user?.employeeName || req.body?.person || 'Admin', date: new Date() },
        });
        created.push(doc);
      }
    }
    const all = await bankAccountSchema.find({ branchId }).sort({ name: 1 }).lean();
    res.json({
      data: all,
      createdCount: created.length,
      status: 200,
      message: `Initialized ${created.length} default account(s).`,
    });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/create-bank-account
router.post('/create-bank-account', requireManageBankAccounts, async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const name = String(req.body.name || '').trim().toUpperCase();
    if (!name) {
      return res.status(400).json({ message: 'Account Name is required.', status: 400 });
    }
    const existing = await bankAccountSchema.findOne({ branchId, name }).lean();
    if (existing) {
      return res.status(409).json({
        message: `Account "${name}" already exists for branch ${branchId}.`,
        status: 409,
      });
    }
    const payload = {
      name,
      accountType: req.body.accountType || 'Bank',
      supportedCurrencies: req.body.supportedCurrencies || 'USD',
      depositFeeType: req.body.depositFeeType || 'NONE',
      depositFeeFlatUSD: Math.max(0, Number(req.body.depositFeeFlatUSD) || 0),
      depositFeeFlatFC: Math.max(0, Number(req.body.depositFeeFlatFC) || 0),
      depositFeePercent: Math.max(0, Number(req.body.depositFeePercent) || 0),
      withdrawalFeeType: req.body.withdrawalFeeType || 'NONE',
      withdrawalFeeFlatUSD: Math.max(0, Number(req.body.withdrawalFeeFlatUSD) || 0),
      withdrawalFeeFlatFC: Math.max(0, Number(req.body.withdrawalFeeFlatFC) || 0),
      withdrawalFeePercent: Math.max(0, Number(req.body.withdrawalFeePercent) || 0),
      openingBalanceUSD: parseBalanceNumber(req.body.openingBalanceUSD),
      openingBalanceFC: parseBalanceNumber(req.body.openingBalanceFC),
      openingBalanceDate: parseOptionalDate(req.body.openingBalanceDate),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      notes: String(req.body.notes || '').trim(),
      branchId,
      Create: {
        person: req.user?.employeeName || req.body?.person || 'Admin',
        date: new Date(),
      },
      updatedAt: new Date(),
    };
    const doc = await bankAccountSchema.create(payload);
    res.json({ data: doc, status: 200, message: 'Bank account created.' });
  } catch (err) {
    next(err);
  }
});

// PUT /endpoint/update-bank-account/:id (Never mutates historical transactions)
router.put('/update-bank-account/:id', requireManageBankAccounts, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: 'Invalid bank account ID.', status: 400 });
    }
    const current = await bankAccountSchema.findById(safeId).lean();
    if (!current) {
      return res.status(404).json({ message: 'Bank account not found.', status: 404 });
    }

    const nextName =
      req.body.name !== undefined
        ? String(req.body.name).trim().toUpperCase()
        : current.name;
    if (!nextName) {
      return res.status(400).json({ message: 'Account Name cannot be empty.', status: 400 });
    }
    if (nextName !== current.name) {
      const dup = await bankAccountSchema
        .findOne({ branchId: current.branchId, name: nextName, _id: { $ne: safeId } })
        .lean();
      if (dup) {
        return res.status(409).json({
          message: `Account "${nextName}" already exists.`,
          status: 409,
        });
      }
    }

    const updateFields = {
      name: nextName,
      accountType: req.body.accountType || current.accountType,
      supportedCurrencies: req.body.supportedCurrencies || current.supportedCurrencies,
      depositFeeType: req.body.depositFeeType || current.depositFeeType,
      depositFeeFlatUSD:
        req.body.depositFeeFlatUSD !== undefined
          ? Math.max(0, Number(req.body.depositFeeFlatUSD) || 0)
          : current.depositFeeFlatUSD,
      depositFeeFlatFC:
        req.body.depositFeeFlatFC !== undefined
          ? Math.max(0, Number(req.body.depositFeeFlatFC) || 0)
          : current.depositFeeFlatFC,
      depositFeePercent:
        req.body.depositFeePercent !== undefined
          ? Math.max(0, Number(req.body.depositFeePercent) || 0)
          : current.depositFeePercent,
      withdrawalFeeType: req.body.withdrawalFeeType || current.withdrawalFeeType,
      withdrawalFeeFlatUSD:
        req.body.withdrawalFeeFlatUSD !== undefined
          ? Math.max(0, Number(req.body.withdrawalFeeFlatUSD) || 0)
          : current.withdrawalFeeFlatUSD,
      withdrawalFeeFlatFC:
        req.body.withdrawalFeeFlatFC !== undefined
          ? Math.max(0, Number(req.body.withdrawalFeeFlatFC) || 0)
          : current.withdrawalFeeFlatFC,
      withdrawalFeePercent:
        req.body.withdrawalFeePercent !== undefined
          ? Math.max(0, Number(req.body.withdrawalFeePercent) || 0)
          : current.withdrawalFeePercent,
      openingBalanceUSD:
        req.body.openingBalanceUSD !== undefined
          ? parseBalanceNumber(req.body.openingBalanceUSD)
          : (current.openingBalanceUSD ?? 0),
      openingBalanceFC:
        req.body.openingBalanceFC !== undefined
          ? parseBalanceNumber(req.body.openingBalanceFC)
          : (current.openingBalanceFC ?? 0),
      openingBalanceDate:
        req.body.openingBalanceDate !== undefined
          ? parseOptionalDate(req.body.openingBalanceDate)
          : (current.openingBalanceDate ?? null),
      isActive:
        req.body.isActive !== undefined ? Boolean(req.body.isActive) : current.isActive,
      notes: req.body.notes !== undefined ? String(req.body.notes).trim() : current.notes,
      updatedAt: new Date(),
    };

    const updated = await bankAccountSchema.findByIdAndUpdate(
      safeId,
      { $set: updateFields },
      { new: true }
    );
    res.json({ data: updated, status: 200, message: 'Bank account updated.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /endpoint/delete-bank-account/:id (Blocked with 409 if historical transactions exist)
router.delete('/delete-bank-account/:id', requireManageBankAccounts, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: 'Invalid bank account ID.', status: 400 });
    }
    const acct = await bankAccountSchema.findById(safeId).lean();
    if (!acct) {
      return res.status(404).json({ message: 'Bank account not found.', status: 404 });
    }

    const idStr = String(acct._id);
    const nameRegex = new RegExp(`^${acct.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

    const [payRef, expRef, ipRef, cashRef, trRef] = await Promise.all([
      paymentSchema.findOne({ $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }] }).lean(),
      expenseSchema.findOne({ $or: [{ paidFromAccountId: idStr }, { paidFromAccountName: nameRegex }] }).lean(),
      itemPurchaseSchema.findOne({ 'payments': { $elemMatch: { $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }] } } }).lean(),
      cashSchema.findOne({ 'amount': { $elemMatch: { $or: [{ bankAccountId: idStr }, { note: nameRegex }] } } }).lean(),
      bankTransferSchema.findOne({ $or: [{ toAccountId: idStr }, { toAccountName: nameRegex }, { fromAccountId: idStr }, { fromAccountName: nameRegex }] }).lean(),
    ]);

    if (payRef || expRef || ipRef || cashRef || trRef) {
      return res.status(409).json({
        message: `Account "${acct.name}" has historical transactions and cannot be deleted. Mark it as Inactive instead.`,
        status: 409,
      });
    }

    await bankAccountSchema.findByIdAndDelete(safeId);
    res.json({ status: 200, message: 'Bank account deleted.' });
  } catch (err) {
    next(err);
  }
});

// ── Bank & Mobile Money Deposit / Top-Up & Cash Box Transfer Ledger (Rule 176) ──

function buildTransferBranchFilter(branchId) {
  if (!branchId || branchId === 'ALL') return {};
  if (branchId === 'HQ') {
    return { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] };
  }
  return { branchId };
}

// GET /endpoint/bank-transfers?branchId=HQ&date=YYYY-MM-DD&accountId=...&limit=50
router.get('/bank-transfers', async (req, res, next) => {
  try {
    const branchId = req.query.branchId || 'HQ';
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const andClauses = [buildTransferBranchFilter(branchId)];

    if (req.query.accountId) {
      const acctId = String(req.query.accountId).trim();
      andClauses.push({ $or: [{ toAccountId: acctId }, { fromAccountId: acctId }] });
    }

    if (req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.date).trim())) {
      const iso = String(req.query.date).trim();
      const start = new Date(`${iso}T00:00:00.000Z`);
      const end = new Date(`${iso}T23:59:59.999Z`);
      andClauses.push({ date: { $gte: start, $lte: end } });
    }

    const query = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };
    const data = await bankTransferSchema
      .find(query)
      .sort({ date: -1, createdAt: -1, _id: -1 })
      .limit(limit)
      .lean();

    res.json({ data, status: 200, message: 'Bank deposits & transfers fetched successfully.' });
  } catch (err) {
    next(err);
  }
});

function normalizeFundingSource(raw) {
  const s = String(raw || 'EXTERNAL').trim().toUpperCase();
  if (s === 'CASH_BOX' || s === 'CASH_BOX_TRANSFER') return 'CASH_BOX';
  return 'EXTERNAL';
}

// POST /endpoint/bank-transfers (Requires Manage Bank Accounts permission)
router.post('/bank-transfers', requireManageBankAccounts, async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const safeTargetId = toSafeObjectId(req.body.toAccountId || req.body.targetAccountId);
    if (!safeTargetId) {
      return res.status(400).json({ status: 400, message: 'Valid target bank / mobile money account is required.' });
    }

    const targetAcct = await bankAccountSchema.findById(safeTargetId).lean();
    if (!targetAcct) {
      return res.status(404).json({ status: 404, message: 'Target bank / mobile money account not found.' });
    }

    const fundingSource = normalizeFundingSource(req.body.fundingSource || req.body.sourceType);
    const fromAccountName =
      fundingSource === 'CASH_BOX'
        ? 'PHYSICAL CASH BOX'
        : 'EXTERNAL CASH / CAPITAL INJECTION';

    const amountUSD = Math.max(0, round2(Number(req.body.amountUSD) || 0));
    const amountFC = Math.max(0, round2(Number(req.body.amountFC) || 0));
    if (amountUSD <= 0 && amountFC <= 0) {
      return res.status(400).json({ status: 400, message: 'Deposit amount ($ or FC) must be greater than zero.' });
    }

    const parsedDate = req.body.date ? new Date(req.body.date) : new Date();
    const safeDate = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const applyDepositFee = req.body.applyDepositFee !== undefined ? Boolean(req.body.applyDepositFee) : true;
    let feeUSD = 0;
    let feeFC = 0;
    let feeSnapshot = null;

    if (applyDepositFee) {
      const calc = calculateBankFee(targetAcct, 'deposit', amountUSD, amountFC);
      feeUSD = calc.feeUSD;
      feeFC = calc.feeFC;
      feeSnapshot = calc.snapshot;
    }

    const netAmountUSD = round2(amountUSD - feeUSD);
    const netAmountFC = round2(amountFC - feeFC);

    // Sequential DEP-#### per branch
    const highest = await bankTransferSchema
      .findOne(buildTransferBranchFilter(branchId))
      .sort({ transferSeq: -1 })
      .lean();
    const nextSeq = (Number(highest?.transferSeq) || 0) + 1;
    const transferNumber = `DEP-${String(nextSeq).padStart(4, '0')}`;

    const actorName = req.user?.employeeName || req.body?.person || 'Admin';
    const description = String(req.body.description || '').trim();

    const created = await bankTransferSchema.create({
      transferNumber,
      transferSeq: nextSeq,
      fundingSource,
      fromAccountId: '',
      fromAccountName,
      toAccountId: String(targetAcct._id),
      toAccountName: targetAcct.name,
      date: safeDate,
      amountUSD,
      amountFC,
      applyDepositFee,
      feeUSD,
      feeFC,
      netAmountUSD,
      netAmountFC,
      feeSnapshot,
      linkedFeeExpenseId: '',
      description,
      branchId,
      Create: {
        person: actorName,
        date: new Date(),
      },
      createdAt: new Date(),
    });

    // Auto-post linked BANK FEES expense if deposit fee > 0 (Rule 154 / Rule 169 / Rule 176)
    let linkedFeeExpenseId = '';
    if (feeUSD > 0 || feeFC > 0) {
      let currentRate = 2800;
      try {
        const rateDoc = await rateSchema.findOne(buildTransferBranchFilter(branchId)).sort({ _id: -1 }).lean();
        if (rateDoc && Number(rateDoc.rate) > 100) currentRate = Number(rateDoc.rate);
      } catch (_) {}

      const expId = await syncLinkedBankFeeExpense({
        sourceType: 'bankTransfer',
        sourceId: String(created._id),
        sourceNumber: transferNumber,
        date: safeDate,
        branchId,
        accountId: String(targetAcct._id),
        accountName: targetAcct.name,
        feeUSD,
        feeFC,
        rate: currentRate,
        direction: 'deposit',
        actorName,
      });
      if (expId) {
        linkedFeeExpenseId = expId;
        await bankTransferSchema.findByIdAndUpdate(created._id, { $set: { linkedFeeExpenseId } });
      }
    }

    const savedDoc = { ...created.toObject(), linkedFeeExpenseId };
    const balances = await computeBranchBankBalances({ branchId, activeOnly: false });

    res.json({
      status: 200,
      data: savedDoc,
      balances,
      message: `Recorded ${transferNumber} to ${targetAcct.name}.`,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /endpoint/bank-transfers/:id (Edit deposit / cash box transfer — requires Manage Bank Accounts permission, Rule 178)
router.put('/bank-transfers/:id', requireManageBankAccounts, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ status: 400, message: 'Invalid deposit/transfer ID.' });
    }
    const current = await bankTransferSchema.findById(safeId).lean();
    if (!current) {
      return res.status(404).json({ status: 404, message: 'Deposit/transfer record not found.' });
    }

    const requestedTargetId = req.body.toAccountId || req.body.targetAccountId || current.toAccountId;
    const safeTargetId = toSafeObjectId(requestedTargetId);
    if (!safeTargetId) {
      return res.status(400).json({ status: 400, message: 'Valid target bank / mobile money account is required.' });
    }
    const targetAcct = await bankAccountSchema.findById(safeTargetId).lean();
    if (!targetAcct) {
      return res.status(404).json({ status: 404, message: 'Target bank / mobile money account not found.' });
    }

    const fundingSource =
      req.body.fundingSource !== undefined || req.body.sourceType !== undefined
        ? normalizeFundingSource(req.body.fundingSource ?? req.body.sourceType)
        : normalizeFundingSource(current.fundingSource);
    const fromAccountName =
      fundingSource === 'CASH_BOX'
        ? 'PHYSICAL CASH BOX'
        : 'EXTERNAL CASH / CAPITAL INJECTION';

    const amountUSD =
      req.body.amountUSD !== undefined
        ? Math.max(0, round2(Number(req.body.amountUSD) || 0))
        : Math.max(0, round2(Number(current.amountUSD) || 0));
    const amountFC =
      req.body.amountFC !== undefined
        ? Math.max(0, round2(Number(req.body.amountFC) || 0))
        : Math.max(0, round2(Number(current.amountFC) || 0));

    if (amountUSD <= 0 && amountFC <= 0) {
      return res.status(400).json({ status: 400, message: 'Deposit amount ($ or FC) must be greater than zero.' });
    }

    const parsedDate = req.body.date !== undefined ? new Date(req.body.date) : new Date(current.date);
    const safeDate = isNaN(parsedDate.getTime()) ? new Date(current.date || Date.now()) : parsedDate;

    const applyDepositFee =
      req.body.applyDepositFee !== undefined
        ? Boolean(req.body.applyDepositFee)
        : Boolean(current.applyDepositFee);

    let feeUSD = 0;
    let feeFC = 0;
    let feeSnapshot = null;
    if (applyDepositFee) {
      const calc = calculateBankFee(targetAcct, 'deposit', amountUSD, amountFC);
      feeUSD = calc.feeUSD;
      feeFC = calc.feeFC;
      feeSnapshot = calc.snapshot;
    }

    const netAmountUSD = round2(amountUSD - feeUSD);
    const netAmountFC = round2(amountFC - feeFC);
    const description =
      req.body.description !== undefined
        ? String(req.body.description || '').trim()
        : String(current.description || '').trim();
    const branchId = current.branchId || req.body.branchId || req.query.branchId || 'HQ';
    const actorName = req.user?.employeeName || req.body?.person || current.Create?.person || 'Admin';

    // Sync linked BANK FEES expense (updates in-place if fee > 0, creates if newly applied, or deletes if waived to 0)
    let currentRate = 2800;
    if (feeUSD > 0 || feeFC > 0) {
      try {
        const rateDoc = await rateSchema.findOne(buildTransferBranchFilter(branchId)).sort({ _id: -1 }).lean();
        if (rateDoc && Number(rateDoc.rate) > 100) currentRate = Number(rateDoc.rate);
      } catch (_) {}
    }

    const syncedExpenseId = await syncLinkedBankFeeExpense({
      sourceType: 'bankTransfer',
      sourceId: String(current._id),
      sourceNumber: current.transferNumber || '',
      date: safeDate,
      branchId,
      accountId: String(targetAcct._id),
      accountName: targetAcct.name,
      feeUSD,
      feeFC,
      rate: currentRate,
      direction: 'deposit',
      actorName,
      existingExpenseId: current.linkedFeeExpenseId || null,
    });

    const updated = await bankTransferSchema.findByIdAndUpdate(
      safeId,
      {
        $set: {
          fundingSource,
          fromAccountId: '',
          fromAccountName,
          toAccountId: String(targetAcct._id),
          toAccountName: targetAcct.name,
          date: safeDate,
          amountUSD,
          amountFC,
          applyDepositFee,
          feeUSD,
          feeFC,
          netAmountUSD,
          netAmountFC,
          feeSnapshot,
          linkedFeeExpenseId: syncedExpenseId || '',
          description,
        },
      },
      { new: true }
    ).lean();

    const balances = await computeBranchBankBalances({ branchId, activeOnly: false });

    res.json({
      status: 200,
      data: updated,
      balances,
      message: `Updated ${updated.transferNumber || 'deposit'} (${targetAcct.name}).`,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /endpoint/bank-transfers/:id (Requires Manage Bank Accounts permission)
router.delete('/bank-transfers/:id', requireManageBankAccounts, async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ status: 400, message: 'Invalid deposit/transfer ID.' });
    }
    const doc = await bankTransferSchema.findById(safeId).lean();
    if (!doc) {
      return res.status(404).json({ status: 404, message: 'Deposit/transfer record not found.' });
    }
    if (doc.linkedFeeExpenseId) {
      await deleteLinkedBankFeeExpense(doc.linkedFeeExpenseId);
    }
    await bankTransferSchema.findByIdAndDelete(safeId);
    const balances = await computeBranchBankBalances({ branchId: doc.branchId || 'HQ', activeOnly: false });
    res.json({
      status: 200,
      balances,
      message: `Deleted ${doc.transferNumber || 'deposit'} record.`,
    });
  } catch (err) {
    next(err);
  }
});

router.canUserManageBankAccounts = canUserManageBankAccounts;
router.requireManageBankAccounts = requireManageBankAccounts;
module.exports = router;
