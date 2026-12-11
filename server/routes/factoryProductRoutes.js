const express = require('express');
const router = express.Router();
const FactoryProduct = require('../model/factoryProductSchema');
const BlockConfig = require('../model/blockConfigSchema');
const BlockProduction = require('../model/blockProductionSchema');
const BlockSales = require('../model/blockSalesSchema');
const BlockDamage = require('../model/blockDamageSchema');
const BlockInventoryCount = require('../model/BlockInventoryCount');
const { toSafeObjectId } = require('../utils/objectIdUtils');
const { getAuthorizedBranchFilter } = require('../Middleware/auth');

function buildFactoryBranchFilter(req, explicitBranchId) {
  const authFilter = getAuthorizedBranchFilter(req, explicitBranchId || req.query.branchId);
  if (!authFilter || Object.keys(authFilter).length === 0) return {};
  if (authFilter.branchId === 'HQ') {
    return {
      $or: [
        { branchId: 'HQ' },
        { branchId: '' },
        { branchId: null },
        { branchId: { $exists: false } },
      ],
    };
  }
  return authFilter;
}

function resolveWriteBranchId(req) {
  const raw = req.body?.branchId || req.query?.branchId;
  if (raw && raw !== 'ALL') return String(raw).trim();
  const userBranch = req.user?.branchId;
  if (userBranch && userBranch !== 'ALL') return String(userBranch).trim();
  return 'HQ';
}

function buildDefaultProductsFromConfig(config, branchId, person) {
  const lr = config?.laborRates || {};
  const dmg = Number(config?.damageRate) > 0 ? Number(config.damageRate) : 3000;
  const r50 = lr.rate50_33 || { perSack: 2000 };
  const r20 = lr.rate20 || { t1_sacks: 1, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500 };
  const r15 = lr.rate15 || { t1_sacks: 1, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500 };
  const r14 = lr.rate14 || lr.rate10_14_12 || { t1_sacks: 1, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500 };
  const r12 = lr.rate12 || lr.rate10_14_12 || { t1_sacks: 1, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500 };
  const r10 = lr.rate10 || lr.rate10_14_12 || { t1_sacks: 1, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500 };

  const defaultRecipe = (concasseWb, gravelWb, sandWb) => ([
    { materialName: 'Cement (50kg)', qtyPerBatch: 1, unit: 'sack', unitCostUSD: Number(config?.cementPrice) || 0 },
    { materialName: '0-5mm Crushed Aggregate (Concasse)', qtyPerBatch: concasseWb, unit: 'wheelbarrow', unitCostUSD: 0 },
    ...(gravelWb > 0 ? [{ materialName: 'Gravel', qtyPerBatch: gravelWb, unit: 'wheelbarrow', unitCostUSD: 0 }] : []),
    ...(sandWb > 0 ? [{ materialName: 'Sand', qtyPerBatch: sandWb, unit: 'wheelbarrow', unitCostUSD: 0 }] : []),
  ]);

  return [
    {
      name: 'Block 20', code: 'BLK-20', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 30, expectedYieldMax: 35,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'tiered', standardSpots: 3, perSackRateFC: 0, perUnitRateFC: 0,
      laborTiers: r20, damagePenaltyFC: dmg, legacyBlockType: 'Block 20', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 15', code: 'BLK-15', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 35, expectedYieldMax: 42,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'tiered', standardSpots: 3, perSackRateFC: 0, perUnitRateFC: 0,
      laborTiers: r15, damagePenaltyFC: dmg, legacyBlockType: 'Block 15', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 14', code: 'BLK-14', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 38, expectedYieldMax: 45,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'tiered', standardSpots: 3, perSackRateFC: 0, perUnitRateFC: 0,
      laborTiers: r14, damagePenaltyFC: dmg, legacyBlockType: 'Block 14', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 12', code: 'BLK-12', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 42, expectedYieldMax: 50,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'tiered', standardSpots: 3, perSackRateFC: 0, perUnitRateFC: 0,
      laborTiers: r12, damagePenaltyFC: dmg, legacyBlockType: 'Block 12', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 10', code: 'BLK-10', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 45, expectedYieldMax: 55,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'tiered', standardSpots: 3, perSackRateFC: 0, perUnitRateFC: 0,
      laborTiers: r10, damagePenaltyFC: dmg, legacyBlockType: 'Block 10', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 50', code: 'BLK-50', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 12, expectedYieldMax: 16,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'per_sack', standardSpots: 3, perSackRateFC: Number(r50.perSack) || 2000, perUnitRateFC: 0,
      laborTiers: r20, damagePenaltyFC: dmg, legacyBlockType: 'Block 50', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
    {
      name: 'Block 33', code: 'BLK-33', category: 'Blocks', unit: 'pcs',
      sellingPriceUSD: 0, sellingPriceFC: 0, batchUnit: 'Sack (50kg)',
      expectedYieldMin: 18, expectedYieldMax: 24,
      recipe: defaultRecipe(6, 0, 0),
      laborPricingMode: 'per_sack', standardSpots: 3, perSackRateFC: Number(r50.perSack) || 2000, perUnitRateFC: 0,
      laborTiers: r20, damagePenaltyFC: dmg, legacyBlockType: 'Block 33', isActive: true, branchId,
      Create: { person, date: new Date() },
    },
  ];
}

function sanitizeRecipe(rawRecipe) {
  if (!Array.isArray(rawRecipe)) return [];
  return rawRecipe
    .filter((r) => r && String(r.materialName || '').trim())
    .map((r) => ({
      materialName: String(r.materialName).trim(),
      qtyPerBatch: Math.max(0, Number(r.qtyPerBatch) || 0),
      unit: String(r.unit || 'wheelbarrow').trim(),
      unitCostUSD: Math.max(0, Number(r.unitCostUSD) || 0),
    }));
}

function sanitizeLaborTiers(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    t1_sacks: Math.max(0, Number(src.t1_sacks ?? 1)),
    t1_rate: Math.max(0, Number(src.t1_rate ?? 9000)),
    t2_sacks: Math.max(0, Number(src.t2_sacks ?? 7)),
    t2_rate: Math.max(0, Number(src.t2_rate ?? 16500)),
    t3_sacks: Math.max(0, Number(src.t3_sacks ?? 8)),
    t3_rate: Math.max(0, Number(src.t3_rate ?? 19000)),
    t4_sacks: Math.max(0, Number(src.t4_sacks ?? 12)),
    t4_rate: Math.max(0, Number(src.t4_rate ?? 21500)),
  };
}

// GET /endpoint/factory-products?branchId=HQ&activeOnly=true|false&autoSeed=true
router.get('/factory-products', async (req, res, next) => {
  try {
    const branchScope = buildFactoryBranchFilter(req);
    const filter = { ...branchScope };
    if (req.query.activeOnly === 'true') {
      filter.isActive = true;
    }
    let data = await FactoryProduct.find(filter).sort({ isActive: -1, category: 1, name: 1 }).lean();

    // Auto-seed default legacy block products on first access when branch has 0 products
    if (data.length === 0 && req.query.autoSeed !== 'false') {
      const targetBranch = resolveWriteBranchId(req);
      const existingAny = await FactoryProduct.countDocuments(branchScope);
      if (existingAny === 0) {
        const cfg = await BlockConfig.findOne(branchScope).sort({ lastUpdated: -1 }).lean();
        const defaults = buildDefaultProductsFromConfig(cfg, targetBranch, req.user?.employeeName || 'System');
        for (const prod of defaults) {
          try {
            await FactoryProduct.updateOne(
              { branchId: targetBranch, name: prod.name },
              { $setOnInsert: prod },
              { upsert: true }
            );
          } catch (_) { /* ignore race duplicate */ }
        }
        data = await FactoryProduct.find(filter).sort({ isActive: -1, category: 1, name: 1 }).lean();
      }
    }

    res.json({ data, status: 200, message: 'Factory products fetched successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/seed-default-factory-products (Idempotent manual seed)
router.post('/seed-default-factory-products', async (req, res, next) => {
  try {
    const targetBranch = resolveWriteBranchId(req);
    const branchScope = buildFactoryBranchFilter(req, targetBranch);
    const cfg = await BlockConfig.findOne(branchScope).sort({ lastUpdated: -1 }).lean();
    const defaults = buildDefaultProductsFromConfig(cfg, targetBranch, req.user?.employeeName || 'Admin');
    let createdCount = 0;
    for (const prod of defaults) {
      const exists = await FactoryProduct.findOne({ branchId: targetBranch, name: prod.name }).lean();
      if (!exists) {
        await FactoryProduct.create(prod);
        createdCount++;
      }
    }
    const all = await FactoryProduct.find(branchScope).sort({ isActive: -1, category: 1, name: 1 }).lean();
    if (req.io && createdCount > 0) req.io.emit('blockDataChanged');
    res.json({
      data: all,
      createdCount,
      status: 200,
      message: createdCount > 0
        ? `Seeded ${createdCount} default factory product(s).`
        : 'All default factory products already exist.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/create-factory-product
router.post('/create-factory-product', async (req, res, next) => {
  try {
    const branchId = resolveWriteBranchId(req);
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ status: 400, message: 'Product name is required.' });
    }
    const dup = await FactoryProduct.findOne({
      branchId,
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    }).lean();
    if (dup) {
      return res.status(409).json({ status: 409, message: `Factory product "${name}" already exists in this branch.` });
    }

    const expectedYieldMin = Math.max(0, Number(req.body.expectedYieldMin) || 0);
    const expectedYieldMax = Math.max(expectedYieldMin, Number(req.body.expectedYieldMax) || expectedYieldMin);
    const allowedModes = ['tiered', 'per_sack', 'per_unit'];
    const laborPricingMode = allowedModes.includes(req.body.laborPricingMode) ? req.body.laborPricingMode : 'tiered';

    const doc = await FactoryProduct.create({
      name,
      code: String(req.body.code || '').trim(),
      category: String(req.body.category || 'Blocks').trim(),
      unit: String(req.body.unit || 'pcs').trim(),
      sellingPriceUSD: Math.max(0, Number(req.body.sellingPriceUSD) || 0),
      sellingPriceFC: Math.max(0, Number(req.body.sellingPriceFC) || 0),
      batchUnit: String(req.body.batchUnit || 'Sack (50kg)').trim(),
      expectedYieldMin,
      expectedYieldMax,
      recipe: sanitizeRecipe(req.body.recipe),
      laborPricingMode,
      standardSpots: Math.max(1, Number(req.body.standardSpots) || 3),
      perSackRateFC: Math.max(0, Number(req.body.perSackRateFC) || 0),
      perUnitRateFC: Math.max(0, Number(req.body.perUnitRateFC) || 0),
      laborTiers: sanitizeLaborTiers(req.body.laborTiers),
      damagePenaltyFC: Math.max(0, Number(req.body.damagePenaltyFC ?? 3000)),
      legacyBlockType: String(req.body.legacyBlockType || '').trim(),
      isActive: req.body.isActive !== false,
      notes: String(req.body.notes || '').trim(),
      branchId,
      Create: { person: req.user?.employeeName || 'Admin', date: new Date() },
    });

    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: 'Factory product created successfully.' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ status: 409, message: 'A factory product with that name already exists in this branch.' });
    }
    next(err);
  }
});

// PUT /endpoint/update-factory-product/:id
router.put('/update-factory-product/:id', async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ status: 400, message: 'Invalid factory product ID.' });
    }
    const branchScope = buildFactoryBranchFilter(req);
    const existing = await FactoryProduct.findOne({ _id: safeId, ...branchScope }).lean();
    if (!existing) {
      return res.status(404).json({ status: 404, message: 'Factory product not found.' });
    }

    const updates = {};
    if (req.body.name !== undefined) {
      const cleanName = String(req.body.name || '').trim();
      if (!cleanName) {
        return res.status(400).json({ status: 400, message: 'Product name cannot be empty.' });
      }
      if (cleanName.toLowerCase() !== String(existing.name || '').toLowerCase()) {
        const dup = await FactoryProduct.findOne({
          _id: { $ne: safeId },
          branchId: existing.branchId || 'HQ',
          name: { $regex: new RegExp(`^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        }).lean();
        if (dup) {
          return res.status(409).json({ status: 409, message: `Factory product "${cleanName}" already exists in this branch.` });
        }
      }
      updates.name = cleanName;
    }
    if (req.body.code !== undefined) updates.code = String(req.body.code || '').trim();
    if (req.body.category !== undefined) updates.category = String(req.body.category || 'Blocks').trim();
    if (req.body.unit !== undefined) updates.unit = String(req.body.unit || 'pcs').trim();
    if (req.body.sellingPriceUSD !== undefined) updates.sellingPriceUSD = Math.max(0, Number(req.body.sellingPriceUSD) || 0);
    if (req.body.sellingPriceFC !== undefined) updates.sellingPriceFC = Math.max(0, Number(req.body.sellingPriceFC) || 0);
    if (req.body.batchUnit !== undefined) updates.batchUnit = String(req.body.batchUnit || 'Sack (50kg)').trim();
    if (req.body.expectedYieldMin !== undefined) updates.expectedYieldMin = Math.max(0, Number(req.body.expectedYieldMin) || 0);
    if (req.body.expectedYieldMax !== undefined) {
      const minVal = updates.expectedYieldMin !== undefined ? updates.expectedYieldMin : (existing.expectedYieldMin || 0);
      updates.expectedYieldMax = Math.max(minVal, Number(req.body.expectedYieldMax) || minVal);
    }
    if (req.body.recipe !== undefined) updates.recipe = sanitizeRecipe(req.body.recipe);
    if (req.body.laborPricingMode !== undefined && ['tiered', 'per_sack', 'per_unit'].includes(req.body.laborPricingMode)) {
      updates.laborPricingMode = req.body.laborPricingMode;
    }
    if (req.body.standardSpots !== undefined) updates.standardSpots = Math.max(1, Number(req.body.standardSpots) || 3);
    if (req.body.perSackRateFC !== undefined) updates.perSackRateFC = Math.max(0, Number(req.body.perSackRateFC) || 0);
    if (req.body.perUnitRateFC !== undefined) updates.perUnitRateFC = Math.max(0, Number(req.body.perUnitRateFC) || 0);
    if (req.body.laborTiers !== undefined) updates.laborTiers = sanitizeLaborTiers(req.body.laborTiers);
    if (req.body.damagePenaltyFC !== undefined) updates.damagePenaltyFC = Math.max(0, Number(req.body.damagePenaltyFC) || 0);
    if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);
    if (req.body.notes !== undefined) updates.notes = String(req.body.notes || '').trim();

    const updated = await FactoryProduct.findOneAndUpdate(
      { _id: safeId, ...branchScope },
      { $set: updates },
      { new: true }
    );

    // If renamed, cascade name update to same-branch historical records linked by productId or old blockType
    if (updates.name && updates.name !== existing.name) {
      const prodBranchScope = buildFactoryBranchFilter(req, existing.branchId || 'HQ');
      const matchCriteria = {
        ...prodBranchScope,
        $or: [{ productId: String(safeId) }, { blockType: existing.name }],
      };
      await Promise.all([
        BlockProduction.updateMany(matchCriteria, { $set: { blockType: updates.name, productId: String(safeId) } }),
        BlockSales.updateMany(matchCriteria, { $set: { blockType: updates.name, productId: String(safeId) } }),
        BlockDamage.updateMany(matchCriteria, { $set: { blockType: updates.name, productId: String(safeId) } }),
        BlockInventoryCount.updateMany(
          { ...prodBranchScope, blockType: existing.name },
          { $set: { blockType: updates.name } }
        ),
      ]);
    }

    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: updated, status: 200, message: 'Factory product updated successfully.' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ status: 409, message: 'A factory product with that name already exists in this branch.' });
    }
    next(err);
  }
});

// DELETE /endpoint/delete-factory-product/:id (Safe-delete guard: 409 if referenced)
router.delete('/delete-factory-product/:id', async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ status: 400, message: 'Invalid factory product ID.' });
    }
    const branchScope = buildFactoryBranchFilter(req);
    const existing = await FactoryProduct.findOne({ _id: safeId, ...branchScope }).lean();
    if (!existing) {
      return res.status(404).json({ status: 404, message: 'Factory product not found.' });
    }

    const refScope = buildFactoryBranchFilter(req, existing.branchId || 'HQ');
    const refQuery = {
      ...refScope,
      $or: [{ productId: String(safeId) }, { blockType: existing.name }],
    };
    const [prodCount, salesCount, dmgCount] = await Promise.all([
      BlockProduction.countDocuments(refQuery),
      BlockSales.countDocuments(refQuery),
      BlockDamage.countDocuments(refQuery),
    ]);

    if (prodCount > 0 || salesCount > 0 || dmgCount > 0) {
      return res.status(409).json({
        status: 409,
        message: `Cannot delete "${existing.name}" because it has ${prodCount} production run(s), ${salesCount} sale(s), and ${dmgCount} damage record(s). Deactivate it instead to preserve historical reports.`,
        counts: { production: prodCount, sales: salesCount, damage: dmgCount },
      });
    }

    await FactoryProduct.findOneAndDelete({ _id: safeId, ...branchScope });
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ status: 200, message: `Factory product "${existing.name}" deleted.` });
  } catch (err) {
    next(err);
  }
});

// GET /endpoint/factory-inventory-counts?branchId=HQ
router.get('/factory-inventory-counts', async (req, res, next) => {
  try {
    const branchScope = buildFactoryBranchFilter(req);
    const data = await BlockInventoryCount.find(branchScope).sort({ blockType: 1 }).lean();
    res.json({ data, status: 200 });
  } catch (err) {
    next(err);
  }
});

// POST /endpoint/upsert-factory-inventory-count
router.post('/upsert-factory-inventory-count', async (req, res, next) => {
  try {
    const branchId = resolveWriteBranchId(req);
    const blockType = String(req.body.blockType || '').trim();
    if (!blockType) {
      return res.status(400).json({ status: 400, message: 'Product name (blockType) is required.' });
    }
    const physicalCount = Math.max(0, Number(req.body.physicalCount) || 0);
    const dateUpdated = req.body.dateUpdated || new Date().toISOString().split('T')[0];

    const doc = await BlockInventoryCount.findOneAndUpdate(
      { branchId, blockType },
      { $set: { physicalCount, dateUpdated, synced: true, updateS: true, branchId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (req.io) req.io.emit('blockDataChanged');
    res.json({ data: doc, status: 200, message: 'Physical count saved.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
