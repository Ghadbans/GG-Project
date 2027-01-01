const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Agent Write Idempotency Store (Rule 259 / 2027 Phase 1)
 * Guarantees 24-hour replay safety for agent POST/PUT/PATCH mutations keyed by
 * (tenantId, actorAgentId, idempotencyKey).
 */
const agentIdempotencySchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      default: 'global-gate-sarl',
      trim: true,
    },
    actorAgentId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      trim: true,
    },
    method: {
      type: String,
      required: true,
      uppercase: true,
    },
    path: {
      type: String,
      required: true,
    },
    statusCode: {
      type: Number,
      default: 200,
    },
    responseBody: {
      type: Schema.Types.Mixed,
      default: null,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
      expires: 86400, // 24-hour TTL
    },
  },
  {
    collection: 'agentIdempotency',
  }
);

agentIdempotencySchema.index({ tenantId: 1, actorAgentId: 1, idempotencyKey: 1 }, { unique: true });

module.exports = mongoose.model('agentIdempotencySchema', agentIdempotencySchema);
