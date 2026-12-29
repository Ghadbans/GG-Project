const mongoose = require('mongoose');
const blockInventoryCountSchema = mongoose.Schema({
    blockType: {
        type: String,
        required: true
    },
    physicalCount: {
        type: Number,
        required: true
    },
    dateUpdated: {
        type: String
    },
    synced: {
        type: Boolean,
        default: true
    },
    updateS: {
        type: Boolean,
        default: true
    },
    branchId: { type: String, default: 'HQ' }
}, { timestamps: true });

blockInventoryCountSchema.index({ tenantId: 1, branchId: 1, blockType: 1 }, { unique: true });

module.exports = mongoose.models.BlockInventoryCount || mongoose.model("BlockInventoryCount", blockInventoryCountSchema);
