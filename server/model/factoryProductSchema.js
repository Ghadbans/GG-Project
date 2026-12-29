const mongoose = require('mongoose');

const recipeItemSchema = new mongoose.Schema({
  materialName: { type: String, required: true, trim: true },
  qtyPerBatch: { type: Number, required: true, min: 0, default: 0 },
  unit: { type: String, default: 'wheelbarrow', trim: true },
  unitCostUSD: { type: Number, default: 0, min: 0 },
}, { _id: false });

const laborTiersSchema = new mongoose.Schema({
  t1_sacks: { type: Number, default: 1 },
  t1_rate: { type: Number, default: 9000 },
  t2_sacks: { type: Number, default: 7 },
  t2_rate: { type: Number, default: 16500 },
  t3_sacks: { type: Number, default: 8 },
  t3_rate: { type: Number, default: 19000 },
  t4_sacks: { type: Number, default: 12 },
  t4_rate: { type: Number, default: 21500 },
}, { _id: false });

const factoryProductSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, default: '', trim: true },
  category: { type: String, default: 'Blocks', trim: true },
  unit: { type: String, default: 'pcs', trim: true },
  sellingPriceUSD: { type: Number, default: 0, min: 0 },
  sellingPriceFC: { type: Number, default: 0, min: 0 },
  batchUnit: { type: String, default: 'Sack (50kg)', trim: true },
  expectedYieldMin: { type: Number, default: 30, min: 0 },
  expectedYieldMax: { type: Number, default: 35, min: 0 },
  recipe: { type: [recipeItemSchema], default: [] },
  laborPricingMode: {
    type: String,
    enum: ['tiered', 'per_sack', 'per_unit'],
    default: 'tiered',
  },
  standardSpots: { type: Number, default: 3, min: 1 },
  perSackRateFC: { type: Number, default: 0, min: 0 },
  perUnitRateFC: { type: Number, default: 0, min: 0 },
  laborTiers: { type: laborTiersSchema, default: () => ({}) },
  damagePenaltyFC: { type: Number, default: 3000, min: 0 },
  legacyBlockType: { type: String, default: '', trim: true },
  isActive: { type: Boolean, default: true },
  notes: { type: String, default: '', trim: true },
  branchId: { type: String, default: 'HQ', trim: true },
  Create: {
    person: { type: String, default: 'System' },
    date: { type: Date, default: Date.now },
  },
}, {
  timestamps: true,
  collection: 'factoryProducts',
});

factoryProductSchema.index({ tenantId: 1, branchId: 1, name: 1 }, { unique: true });
factoryProductSchema.index({ tenantId: 1, branchId: 1, isActive: 1, name: 1 });

module.exports = mongoose.models.FactoryProduct || mongoose.model('FactoryProduct', factoryProductSchema);
