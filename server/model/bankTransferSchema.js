const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Bank & Mobile Money Deposit / Top-Up & Cash Box Transfer Ledger (Rule 176)
 *
 * Stores dated audit records for:
 *  - 'EXTERNAL': External Cash / Capital Injection into a Bank or Mobile Money account
 *                (increases target account LIVE AVAILABLE BALANCE; leaves Physical Cash Box untouched).
 *  - 'CASH_BOX': Transfer from Physical Cash Box into a Bank or Mobile Money account
 *                (increases target account LIVE AVAILABLE BALANCE; deducts Physical Cash Box on that date).
 */
const bankTransferSchema = new Schema(
  {
    transferNumber: {
      type: String,
      trim: true,
      default: '',
    },
    transferSeq: {
      type: Number,
      default: 0,
    },
    fundingSource: {
      type: String,
      enum: ['EXTERNAL', 'CASH_BOX'],
      default: 'EXTERNAL',
      required: true,
    },
    fromAccountId: {
      type: String,
      trim: true,
      default: '',
    },
    fromAccountName: {
      type: String,
      trim: true,
      default: 'EXTERNAL CASH / CAPITAL INJECTION',
    },
    toAccountId: {
      type: String,
      trim: true,
      required: true,
    },
    toAccountName: {
      type: String,
      trim: true,
      required: true,
      set: (v) => String(v || '').trim().toUpperCase(),
    },
    date: {
      type: Date,
      required: true,
    },
    // Gross deposit amount (USD and FC strictly separated)
    amountUSD: {
      type: Number,
      default: 0,
      min: 0,
    },
    amountFC: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Optional deposit fee (from account configuration, or waived when applyDepositFee === false)
    applyDepositFee: {
      type: Boolean,
      default: true,
    },
    feeUSD: {
      type: Number,
      default: 0,
      min: 0,
    },
    feeFC: {
      type: Number,
      default: 0,
      min: 0,
    },
    netAmountUSD: {
      type: Number,
      default: 0,
    },
    netAmountFC: {
      type: Number,
      default: 0,
    },
    feeSnapshot: {
      type: Schema.Types.Mixed,
      default: null,
    },
    linkedFeeExpenseId: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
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
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    collection: 'bankTransfer',
  }
);

bankTransferSchema.index({ tenantId: 1, branchId: 1, date: -1 });
bankTransferSchema.index({ tenantId: 1, branchId: 1, toAccountId: 1, date: -1 });
bankTransferSchema.index({ tenantId: 1, branchId: 1, transferSeq: -1 });

module.exports = mongoose.model('bankTransferSchema', bankTransferSchema);
