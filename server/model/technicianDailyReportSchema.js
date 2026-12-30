const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['maintenance', 'project', 'invoice', 'other'],
      default: 'other',
      required: true,
      trim: true
    },
    linkedRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    linkedRecordNumber: {
      type: String,
      default: '',
      trim: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    customerName: {
      type: String,
      default: '',
      trim: true
    },
    workDone: {
      type: String,
      required: true,
      trim: true
    },
    progressStatus: {
      type: String,
      enum: ['Completed', 'In Progress', 'Needs Follow-up / Parts', 'Rescheduled'],
      default: 'In Progress',
      trim: true
    },
    materialsNote: {
      type: String,
      default: '',
      trim: true
    },
    photos: [
      {
        type: String,
        trim: true
      }
    ]
  },
  { _id: true }
);

const technicianDailyReportSchema = new mongoose.Schema(
  {
    reportNumber: {
      type: Number,
      required: true
    },
    reportCode: {
      type: String,
      required: true,
      trim: true
    },
    reportDate: {
      type: Date,
      default: Date.now,
      required: true
    },
    branch: {
      type: String,
      default: 'HQ',
      required: true,
      trim: true
    },
    branchId: {
      type: String,
      default: 'HQ',
      trim: true
    },
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    technicianName: {
      type: String,
      required: true,
      trim: true
    },
    entries: {
      type: [entrySchema],
      default: []
    },
    createdBy: {
      type: String,
      default: 'GG',
      trim: true
    },
    createdByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    createdByEmployeeId: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true,
    collection: 'Technician-Daily-Reports'
  }
);

technicianDailyReportSchema.index({ reportCode: 1 });
technicianDailyReportSchema.index({ branch: 1, reportDate: -1 });
technicianDailyReportSchema.index({ tenantId: 1, branchId: 1, reportDate: -1 });
technicianDailyReportSchema.index({ technicianId: 1, reportDate: -1 });
technicianDailyReportSchema.index({ technicianName: 1, reportDate: -1 });
technicianDailyReportSchema.index({ 'entries.category': 1, 'entries.linkedRecordId': 1 });
technicianDailyReportSchema.index({ 'entries.customerId': 1 });

technicianDailyReportSchema.index({ tenantId: 1, reportCode: 1 }, { unique: true });

module.exports = mongoose.model('TechnicianDailyReport', technicianDailyReportSchema);
