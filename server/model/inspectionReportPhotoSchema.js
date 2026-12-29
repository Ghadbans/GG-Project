const mongoose = require('mongoose');

/**
 * Standalone photo binary store for Inspection Reports.
 * Each photo is stored in its own lightweight (~120KB-220KB) document so
 * Inspection-Reports documents only store `/uploads/inspection-reports/<filename>` URLs
 * and never approach MongoDB's 16MB BSON limit, while remaining 100% durable
 * across ephemeral Railway container redeploys.
 */
const inspectionReportPhotoSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      trim: true
    },
    contentType: {
      type: String,
      required: true,
      default: 'image/jpeg'
    },
    data: {
      type: Buffer,
      required: true
    },
    size: {
      type: Number,
      default: 0
    },
    reportId: {
      type: String,
      default: '',
      index: true
    }
  },
  {
    timestamps: true,
    collection: 'Inspection-Report-Photos'
  }
);

inspectionReportPhotoSchema.index({ tenantId: 1, filename: 1 }, { unique: true });

module.exports = mongoose.model('InspectionReportPhoto', inspectionReportPhotoSchema);
