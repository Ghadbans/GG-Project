const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Multi-POS Terminal Schema (Rule 161 / v3.7.65)
 * Allows admins to manage named POS stations (e.g. POS ONE, POS TWO, POS THREE)
 * linked to assigned Cashiers, dynamically feeding Today's Cash Quick Add chips,
 * POS Checkout station tagging, and per-terminal shift reports.
 */
const posTerminalSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    shortLabel: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    cashierId: {
      type: String,
      trim: true,
      default: '',
    },
    cashierName: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    branchId: {
      type: String,
      trim: true,
      default: 'HQ',
    },
    Create: {
      person: { type: String, default: '' },
      date: { type: Date, default: Date.now },
    },
  },
  {
    collection: 'posTerminals',
    timestamps: true,
  }
);

posTerminalSchema.index({ tenantId: 1, branchId: 1, name: 1 }, { unique: true });
posTerminalSchema.index({ tenantId: 1, branchId: 1, isActive: 1 });

module.exports = mongoose.model('posTerminalSchema', posTerminalSchema);
