const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const blockSalesSchema = new Schema({
    date: String,
    clientName: String,
    blockType: String,
    productId: String,
    quantity: Number,
    quantitySold: Number,
    pricePerUnit: Number,
    totalAmount: Number,
    paymentStatus: { type: String, default: 'Unpaid' },
    paymentMethod: { type: String, default: 'Cash' },
    accountName: { type: String, default: '' },
    branchId: { type: String, default: 'HQ' },
}, { strict: false, collection: "blockSales" });

blockSalesSchema.index({ tenantId: 1, branchId: 1, date: -1 });
blockSalesSchema.index({ tenantId: 1, branchId: 1, blockType: 1 });
blockSalesSchema.index({ tenantId: 1, branchId: 1, paymentStatus: 1, date: -1 });

if (mongoose.models && mongoose.models.blockSalesSchema) {
  delete mongoose.models.blockSalesSchema;
}
module.exports = mongoose.model('blockSalesSchema', blockSalesSchema);
