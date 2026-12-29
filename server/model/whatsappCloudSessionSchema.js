const mongoose = require('mongoose');

const whatsappCloudSessionSchema = new mongoose.Schema({
  key: { type: String, required: true, index: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  updatedAt: { type: Date, default: Date.now }
});

// Rule 229 (SaaS Phase 2A): Compound tenant-scoped unique index (no global unique key)
whatsappCloudSessionSchema.index({ tenantId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('WhatsAppCloudSession', whatsappCloudSessionSchema);
