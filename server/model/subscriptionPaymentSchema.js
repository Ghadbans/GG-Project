const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const subscriptionPaymentSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'USD',
    },
    paymentMethod: {
      type: String,
      enum: [
        'cash',
        'bank_transfer',
        'whish_link',
        'mobile_money',
        'stripe',
        'flutterwave',
        'whish_api',
      ],
      required: true,
    },
    reference: {
      type: String,
      trim: true,
      default: '',
    },
    renewalDuration: {
      type: String,
      enum: ['1m', '1y', '7d_trial', 'custom'],
      default: '1m',
    },
    previousExpiry: {
      type: Date,
      default: null,
    },
    newExpiry: {
      type: Date,
      default: null,
    },
    recordedBy: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'voided'],
      default: 'active',
      index: true,
    },
    voidedAt: {
      type: Date,
      default: null,
    },
    voidedBy: {
      type: String,
      trim: true,
      default: '',
    },
    voidReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    collection: 'subscriptionPayments',
    timestamps: true,
  }
);

// Platform-level billing ledger: never auto-filtered by tenant plugin
subscriptionPaymentSchema.set('tenantScoped', false);

module.exports = mongoose.model('subscriptionPaymentSchema', subscriptionPaymentSchema);
