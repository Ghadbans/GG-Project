const express = require('express');
const router = express.Router();
const bankAccountSchema = require('../model/bankAccountSchema');
const grantAccessSchema = require('../model/grantAccessSchema');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const cashSchema = require('../model/cashSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const { isMasterOrCEO, isAdminOrCEO } = require('../Middleware/auth');
const { inferCashAccountType, parseCleanNumber, round2 } = require('../utils/cashUtils');
const { computeBranchBankBalances } = require('../utils/bankBalanceUtils');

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

    const [payRef, expRef, ipRef, cashRef] = await Promise.all([
      paymentSchema.findOne({ $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }] }).lean(),
      expenseSchema.findOne({ $or: [{ paidFromAccountId: idStr }, { paidFromAccountName: nameRegex }] }).lean(),
      itemPurchaseSchema.findOne({ 'payments': { $elemMatch: { $or: [{ bankAccountId: idStr }, { bankAccountName: nameRegex }] } } }).lean(),
      cashSchema.findOne({ 'amount': { $elemMatch: { $or: [{ bankAccountId: idStr }, { note: nameRegex }] } } }).lean(),
    ]);

    if (payRef || expRef || ipRef || cashRef) {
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

router.canUserManageBankAccounts = canUserManageBankAccounts;
router.requireManageBankAccounts = requireManageBankAccounts;
module.exports = router;
