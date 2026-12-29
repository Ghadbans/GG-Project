const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bankAccountSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      set: (v) => String(v || '').trim().toUpperCase(),
    },
    accountType: {
      type: String,
      enum: ['Bank', 'Mobile Money', 'Other'],
      default: 'Bank',
    },
    supportedCurrencies: {
      type: String,
      enum: ['USD', 'FC', 'BOTH'],
      default: 'USD',
    },
    // Editable Deposit Fee (Money In)
    depositFeeType: {
      type: String,
      enum: ['NONE', 'FLAT', 'PERCENT', 'BOTH'],
      default: 'NONE',
    },
    depositFeeFlatUSD: { type: Number, default: 0, min: 0 },
    depositFeeFlatFC: { type: Number, default: 0, min: 0 },
    depositFeePercent: { type: Number, default: 0, min: 0 },
    // Editable Withdrawal Fee (Money Out)
    withdrawalFeeType: {
      type: String,
      enum: ['NONE', 'FLAT', 'PERCENT', 'BOTH'],
      default: 'NONE',
    },
    withdrawalFeeFlatUSD: { type: Number, default: 0, min: 0 },
    withdrawalFeeFlatFC: { type: Number, default: 0, min: 0 },
    withdrawalFeePercent: { type: Number, default: 0, min: 0 },
    // Initial Opening Balance (initialized once in Rate -> Bank & Mobile Money Accounts Manager)
    openingBalanceUSD: { type: Number, default: 0 },
    openingBalanceFC: { type: Number, default: 0 },
    openingBalanceDate: { type: Date, default: null },
    isActive: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    branchId: {
      type: String,
      default: 'HQ',
    },
    Create: {
      type: Schema.Types.Mixed,
      default: {},
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    collection: 'bankAccount',
  }
);

bankAccountSchema.index({ tenantId: 1, branchId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('bankAccountSchema', bankAccountSchema);
