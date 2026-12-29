const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const itemPurchaseSchema = new Schema(
  {   
    itemPurchaseDate: { type: Date, required: true },
    itemPurchaseNumber: { type: Number },
    manufacturer: { type: String },
    manufacturerNumber: { type: String },
    manufacturerID: { type: String },
    items: [],
    description: { type: String },
    status: { type: String, default: 'UNPAID' },
    isPaid: { type: Boolean, default: false },
    reason: { type: String },
    note: { type: String },
    POID: { type: String },
    totalUSD: { type: Number },
    total: { type: Number },
    totalFC: { type: Number },
    projectName: {},
    CheckTvA: { type: Boolean, default: false },
    tax: { type: Number, default: 0 },
    Create: {
      userName: { type: String },
      date: { type: Date },
      person: { type: String },
      dateComment: { type: String }
    },
    // THIS IS THE MISSING KEY PART:
    payments: [
      {
        amount: { type: Number },
        amountFC: { type: Number },
        rate: { type: Number },
        totalUSD: { type: Number },
        date: { type: Date },
        mode: { type: String },
        reference: { type: String },
        note: { type: String },
        id: { type: String },
        bankAccountId: { type: String, default: '' },
        bankAccountName: { type: String, default: '' },
        bankFeeUSD: { type: Number, default: 0 },
        bankFeeFC: { type: Number, default: 0 },
        bankFeeSnapshot: { type: Schema.Types.Mixed, default: null },
        linkedFeeExpenseId: { type: String, default: '' }
      }
    ],
    totalAmountFC: { type: String },
    // Rule 204: Linked Supplier Return deduction summary (original items[] and totalUSD preserved intact)
    returnedAmountUSD: { type: Number, default: 0 },
    returnedAmountFC: { type: Number, default: 0 },
    returnedItems: { type: Array, default: [] },
    branchId: { type: String, default: 'HQ' } },
  {
    collection: "itemPurchase"
  }
);



itemPurchaseSchema.index({ tenantId: 1, branchId: 1, itemPurchaseNumber: 1 }, { unique: true });

// Attach stock sync hooks
require('./stockUtils').attachStockHooks(itemPurchaseSchema);
itemPurchaseSchema.index({ itemPurchaseDate: -1 });
itemPurchaseSchema.index({ itemPurchaseNumber: -1 });
itemPurchaseSchema.index({ tenantId: 1, branchId: 1, itemPurchaseDate: -1 });
itemPurchaseSchema.index({ tenantId: 1, branchId: 1, _id: -1 });
itemPurchaseSchema.index({ 'items.itemName._id': 1, itemPurchaseDate: -1 });
module.exports = mongoose.model("itemPurchaseSchema", itemPurchaseSchema);
