const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const blockProductionSchema = new Schema({
    date: { type: String, required: true },
    machineNo: String,
    operatorName: String,
    blockType: String,
    productId: String,
    sacksUsed: Number,
    sackDetails: [Number],
    totalBlocks: Number,
    expectedYieldMin: Number,
    expectedYieldMax: Number,
    yieldVariance: Number,
    recipeSnapshot: [Schema.Types.Mixed],
    laborPot: Number,
    overheadSnapshot: Number,
    totalCost: Number,
    branchId: { type: String, default: 'HQ' },
}, { strict: false, collection: "blockProduction" });

blockProductionSchema.index({ tenantId: 1, branchId: 1, date: -1 });
blockProductionSchema.index({ tenantId: 1, branchId: 1, blockType: 1 });
blockProductionSchema.index({ tenantId: 1, branchId: 1, date: 1, machineNo: 1, blockType: 1 });

if (mongoose.models && mongoose.models.blockProductionSchema) {
  delete mongoose.models.blockProductionSchema;
}
module.exports = mongoose.model('blockProductionSchema', blockProductionSchema);
