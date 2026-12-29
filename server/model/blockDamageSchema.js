const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const blockDamageSchema = new Schema({
    date: String,
    machineNo: String,
    blockType: String,
    productId: String,
    productionId: String,
    damagedBlocks: Number,
    damageRate: Number,
    totalCost: Number,
    branchId: { type: String, default: 'HQ' },
}, { strict: false, collection: "blockDamage" });

blockDamageSchema.index({ tenantId: 1, branchId: 1, date: -1 });
blockDamageSchema.index({ tenantId: 1, branchId: 1, productionId: 1 });

if (mongoose.models && mongoose.models.blockDamageSchema) {
  delete mongoose.models.blockDamageSchema;
}
module.exports = mongoose.model('blockDamageSchema', blockDamageSchema);
