const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Invoice Collection & Follow-Up Log (Rule 260 / 2027 Phase 2 — Zurich & Geneva Desks)
 * Tracks client collection touches, channel, and promiseToPayDate without ever mutating invoice payment status.
 */
const invoiceCollectionLogSchema = new Schema(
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
    invoiceId: {
      type: String,
      required: true,
      trim: true,
    },
    invoiceName: {
      type: String,
      default: '',
      trim: true,
    },
    customerId: {
      type: String,
      default: '',
      trim: true,
    },
    customerName: {
      type: String,
      default: '',
      trim: true,
    },
    channel: {
      type: String,
      enum: ['whatsapp', 'email', 'phone'],
      default: 'whatsapp',
    },
    promiseToPayDate: {
      type: Date,
      default: null,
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
    collection: 'invoiceCollectionLog',
  }
);

invoiceCollectionLogSchema.index({ tenantId: 1, invoiceId: 1, createdAt: -1 });
invoiceCollectionLogSchema.index({ tenantId: 1, customerId: 1, createdAt: -1 });

module.exports = mongoose.model('invoiceCollectionLogSchema', invoiceCollectionLogSchema);
