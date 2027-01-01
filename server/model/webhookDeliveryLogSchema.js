const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Bounded TTL Delivery Log for Signed Outbound ERP Webhooks (Rule 259 / 2027 Phase 1)
 * Automatically expires after 14 days so collection size stays strictly bounded.
 */
const webhookDeliveryLogSchema = new Schema(
  {
    eventId: {
      type: String,
      required: true,
      trim: true,
    },
    event: {
      type: String,
      required: true,
      trim: true,
    },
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
    targetUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['DELIVERED', 'FAILED', 'SKIPPED'],
      default: 'DELIVERED',
    },
    attempts: {
      type: Number,
      default: 1,
    },
    httpStatus: {
      type: Number,
      default: 0,
    },
    error: {
      type: String,
      default: '',
    },
    durationMs: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
      expires: 14 * 24 * 60 * 60, // 14-day TTL
    },
  },
  {
    collection: 'webhookDeliveryLog',
  }
);

webhookDeliveryLogSchema.index({ eventId: 1 });
webhookDeliveryLogSchema.index({ event: 1, createdAt: -1 });

module.exports = mongoose.model('webhookDeliveryLogSchema', webhookDeliveryLogSchema);
