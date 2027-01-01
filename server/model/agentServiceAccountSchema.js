const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Dedicated Non-Human Agent Service Account Registry (Rule 259 / 2027 Phase 1)
 * Stores SHA-256 token hashes (never plaintext) and explicit least-privilege scopes.
 * Strictly locked to primary tenant `global-gate-sarl`.
 */
const agentServiceAccountSchema = new Schema(
  {
    agentId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    displayName: {
      type: String,
      trim: true,
      default: '',
    },
    tenantId: {
      type: String,
      required: true,
      default: 'global-gate-sarl',
      trim: true,
      lowercase: true,
    },
    tokenHash: {
      type: String,
      required: true,
      trim: true,
    },
    scopes: {
      agentReadFinance: { type: Boolean, default: false },
      agentReadOps: { type: Boolean, default: false },
      agentReadSupply: { type: Boolean, default: false },
      agentReadHR: { type: Boolean, default: false },
      agentDraftPO: { type: Boolean, default: false },
      agentLogCollection: { type: Boolean, default: false },
      agentAttachFieldEvidence: { type: Boolean, default: false },
      agentManageMarketing: { type: Boolean, default: false },
    },
    posViewAllTerminals: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: String,
      trim: true,
      default: 'SYSTEM',
    },
  },
  {
    collection: 'agentServiceAccount',
    timestamps: true,
  }
);

agentServiceAccountSchema.index({ tenantId: 1, agentId: 1 }, { unique: true });
agentServiceAccountSchema.index({ tenantId: 1, tokenHash: 1 }, { unique: true });

module.exports = mongoose.model('agentServiceAccountSchema', agentServiceAccountSchema);
