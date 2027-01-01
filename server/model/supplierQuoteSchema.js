const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Structured Vendor RFQ Quote Store (Rule 260 / 2027 Phase 2 — Shanghai Desk)
 * Stores structured supplier quote replies linked to PUR- / itemId with immutable actorAgentId.
 */
const supplierQuoteSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      default: 'global-gate-sarl',
      trim: true,
    },
    branchId: {
      type: String,
      default: 'HQ',
      trim: true,
    },
    purchaseId: {
      type: String,
      default: '',
      trim: true,
    },
    purchaseName: {
      type: String,
      default: '',
      trim: true,
    },
    supplierId: {
      type: String,
      default: '',
      trim: true,
    },
    supplierName: {
      type: String,
      required: true,
      trim: true,
    },
    supplierReference: {
      type: String,
      default: '',
      trim: true,
    },
    currency: {
      type: String,
      enum: ['USD', 'FC'],
      default: 'USD',
    },
    leadTimeDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    items: [
      {
        itemId: { type: String, default: '' },
        itemName: { type: String, required: true, trim: true },
        quantity: { type: Number, default: 1, min: 0 },
        unitPrice: { type: Number, required: true, min: 0 },
        historicalCostPrice: { type: Number, default: 0 },
        priceVariancePct: { type: Number, default: 0 },
        priceVarianceAlert: { type: Boolean, default: false },
      },
    ],
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Received', 'Selected', 'Converted', 'Rejected'],
      default: 'Received',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    actorAgentId: {
      type: String,
      default: '',
      trim: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    collection: 'supplierQuote',
  }
);

supplierQuoteSchema.index({ tenantId: 1, branchId: 1, createdAt: -1 });
supplierQuoteSchema.index({ tenantId: 1, purchaseId: 1 });

module.exports = mongoose.model('supplierQuoteSchema', supplierQuoteSchema);
