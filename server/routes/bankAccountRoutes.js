const express = require('express');
const router = express.Router();
const bankAccountSchema = require('../model/bankAccountSchema');
const paymentSchema = require('../model/paymentSchema');
const expenseSchema = require('../model/ExpenseSchema');
const itemPurchaseSchema = require('../model/itemPurchaseSchema');
const cashSchema = require('../model/cashSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');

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

// GET /endpoint/bank-accounts?branchId=HQ&activeOnly=true|false
router.get('/bank-accounts', async (req, res, next) => {
  try {
    const branchId = req.query.branchId;
    const filter = {};
    if (branchId && branchId !== 'ALL') {
      filter.branchId = branchId;
    }
    if (req.query.activeOnly === 'true') {
      filter.isActive = true;
    }
    const data = await bankAccountSchema.find(filter).sort({ name: 1 }).lean();
    res.json({ data, status: 200, message: 'Bank accounts fetched successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/seed-default-bank-accounts (Manual UI action only — never run on server boot)
router.post('/seed-default-bank-accounts', async (req, res, next) => {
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
router.post('/create-bank-account', async (req, res, next) => {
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
router.put('/update-bank-account/:id', async (req, res, next) => {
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
router.delete('/delete-bank-account/:id', async (req, res, next) => {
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

module.exports = router;
