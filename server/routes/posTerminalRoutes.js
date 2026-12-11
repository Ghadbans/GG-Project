const express = require('express');
const router = express.Router();
const posTerminalSchema = require('../model/posTerminalSchema');
const posSchema = require('../model/posSchema');
const cashSchema = require('../model/cashSchema');
const { toSafeObjectId } = require('../utils/objectIdUtils');

function deriveShortLabel(name) {
  const clean = String(name || '').trim().toUpperCase();
  if (!clean) return 'ONE';
  const stripped = clean.replace(/^POS[\s\-_]*/i, '').trim();
  return stripped || clean;
}

// GET /endpoint/pos-terminals?branchId=HQ&activeOnly=true|false
router.get('/pos-terminals', async (req, res, next) => {
  try {
    const branchId = Array.isArray(req.query.branchId) ? req.query.branchId[0] : req.query.branchId;
    const filter = {};
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        filter.$or = [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }];
      } else {
        filter.branchId = branchId;
      }
    }
    if (req.query.activeOnly === 'true') {
      filter.isActive = true;
    }
    const data = await posTerminalSchema.find(filter).sort({ isDefault: -1, name: 1 }).lean();
    res.json({ data, status: 200, message: 'POS terminals fetched successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/seed-default-pos-terminal (Manual UI action only — never on server boot)
router.post('/seed-default-pos-terminal', async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const exists = await posTerminalSchema.findOne({ branchId, name: 'POS ONE' }).lean();
    let createdCount = 0;
    if (!exists) {
      await posTerminalSchema.create({
        name: 'POS ONE',
        shortLabel: 'ONE',
        cashierId: '',
        cashierName: '',
        isActive: true,
        isDefault: true,
        notes: 'Primary Point of Sale Terminal',
        branchId,
        Create: { person: req.user?.employeeName || req.body?.person || 'Admin', date: new Date() },
      });
      createdCount = 1;
    }
    const all = await posTerminalSchema.find({ branchId }).sort({ isDefault: -1, name: 1 }).lean();
    res.json({
      data: all,
      createdCount,
      status: 200,
      message: createdCount ? 'Initialized default POS ONE terminal.' : 'POS ONE terminal already exists.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/create-pos-terminal
router.post('/create-pos-terminal', async (req, res, next) => {
  try {
    const branchId = req.body.branchId || req.query.branchId || 'HQ';
    const rawName = String(req.body.name || '').trim().toUpperCase();
    if (!rawName) {
      return res.status(400).json({ message: 'POS Terminal Name is required (e.g. POS ONE, POS TWO).' });
    }
    const normalizedName = rawName.startsWith('POS') ? rawName : `POS ${rawName}`;
    const dup = await posTerminalSchema.findOne({ branchId, name: normalizedName }).lean();
    if (dup) {
      return res.status(409).json({ message: `POS Terminal "${normalizedName}" already exists in this branch.` });
    }
    const isDefault = Boolean(req.body.isDefault);
    if (isDefault) {
      await posTerminalSchema.updateMany({ branchId }, { $set: { isDefault: false } });
    }
    const created = await posTerminalSchema.create({
      name: normalizedName,
      shortLabel: String(req.body.shortLabel || deriveShortLabel(normalizedName)).trim().toUpperCase(),
      cashierId: String(req.body.cashierId || '').trim(),
      cashierName: String(req.body.cashierName || '').trim().toUpperCase(),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      isDefault,
      notes: String(req.body.notes || '').trim(),
      branchId,
      Create: { person: req.user?.employeeName || req.body?.person || 'Admin', date: new Date() },
    });
    res.status(200).json({ data: created, status: 200, message: `POS Terminal "${normalizedName}" created.` });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'A POS Terminal with this name already exists.' });
    }
    next(err);
  }
});

// PUT /endpoint/update-pos-terminal/:id
router.put('/update-pos-terminal/:id', async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: 'Invalid POS Terminal ID.' });
    const existing = await posTerminalSchema.findById(safeId).lean();
    if (!existing) return res.status(404).json({ message: 'POS Terminal not found.' });

    const updateFields = {};
    if (req.body.name !== undefined) {
      const rawName = String(req.body.name || '').trim().toUpperCase();
      if (!rawName) return res.status(400).json({ message: 'POS Terminal Name cannot be empty.' });
      const normalizedName = rawName.startsWith('POS') ? rawName : `POS ${rawName}`;
      const dup = await posTerminalSchema.findOne({
        branchId: existing.branchId,
        name: normalizedName,
        _id: { $ne: safeId },
      }).lean();
      if (dup) return res.status(409).json({ message: `POS Terminal "${normalizedName}" already exists.` });
      updateFields.name = normalizedName;
      updateFields.shortLabel = String(req.body.shortLabel || deriveShortLabel(normalizedName)).trim().toUpperCase();
    }
    if (req.body.cashierId !== undefined) updateFields.cashierId = String(req.body.cashierId || '').trim();
    if (req.body.cashierName !== undefined) updateFields.cashierName = String(req.body.cashierName || '').trim().toUpperCase();
    if (req.body.isActive !== undefined) updateFields.isActive = Boolean(req.body.isActive);
    if (req.body.notes !== undefined) updateFields.notes = String(req.body.notes || '').trim();
    if (req.body.isDefault !== undefined) {
      updateFields.isDefault = Boolean(req.body.isDefault);
      if (updateFields.isDefault) {
        await posTerminalSchema.updateMany({ branchId: existing.branchId, _id: { $ne: safeId } }, { $set: { isDefault: false } });
      }
    }

    const updated = await posTerminalSchema.findByIdAndUpdate(safeId, { $set: updateFields }, { new: true });
    res.json({ data: updated, status: 200, message: 'POS Terminal updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /endpoint/delete-pos-terminal/:id (Safe-delete 409 guard if historical POS/Cash rows exist)
router.delete('/delete-pos-terminal/:id', async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) return res.status(400).json({ message: 'Invalid POS Terminal ID.' });
    const existing = await posTerminalSchema.findById(safeId).lean();
    if (!existing) return res.status(404).json({ message: 'POS Terminal not found.' });

    const idStr = String(safeId);
    const [usedInPos, usedInCash] = await Promise.all([
      posSchema.findOne({ $or: [{ posTerminalId: idStr }, { posTerminalName: existing.name }] }).select('_id').lean(),
      cashSchema.findOne({ $or: [{ 'amount.posTerminalId': idStr }, { 'amount.posTerminalName': existing.name }] }).select('_id').lean(),
    ]);

    if (usedInPos || usedInCash) {
      return res.status(409).json({
        message: `Cannot delete "${existing.name}" because it has historical ${[usedInPos && 'POS tickets', usedInCash && "Today's Cash float rows"].filter(Boolean).join(' and ')}. Mark it Inactive instead.`,
      });
    }

    await posTerminalSchema.findByIdAndDelete(safeId);
    res.json({ status: 200, message: `POS Terminal "${existing.name}" deleted.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
