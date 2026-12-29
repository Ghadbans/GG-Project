const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const blockMixerSchema = new Schema({
    date: String,
    workerName: String,
    halfDay: Boolean,
    mixerRatePerSack: Number,
    branchId: { type: String, default: 'HQ' },
}, { strict: false, collection: "blockMixer" });

blockMixerSchema.index({ tenantId: 1, branchId: 1, date: -1 });
blockMixerSchema.index({ tenantId: 1, branchId: 1, workerName: 1, date: 1 });

if (mongoose.models && mongoose.models.blockMixerSchema) {
  delete mongoose.models.blockMixerSchema;
}
module.exports = mongoose.model('blockMixerSchema', blockMixerSchema);
