const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const employeeAttendanceSchema = new Schema({
  timeIn: {
      type: Date,
      trim: true,
      required: true
    },
    timeOut: {
      type: Date,
      trim: true,
      required: false,
      default: null
    },
    id: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    observation: {
      type: String,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
    },
    daysWN: {
      type: Number,
      trim: true,
    },
    branchId: { type: String, default: 'HQ' },
    // Additive Rule 211 Self-Service & Audit fields (strictly optional with safe defaults)
    attendanceDate: { type: String, trim: true, default: '' },
    checkInMethod: { type: String, trim: true, default: 'HR_MANUAL' },
    checkOutMethod: { type: String, trim: true, default: '' },
    checkInGeo: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      accuracy: { type: Number, default: null },
      distanceMeters: { type: Number, default: null },
    },
    checkOutGeo: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      accuracy: { type: Number, default: null },
      distanceMeters: { type: Number, default: null },
    },
    qrBranchId: { type: String, trim: true, default: '' },
    deviceId: { type: String, trim: true, default: '' },
    checkOutReminderSentAt: { type: Date, default: null },
    editedBy: { type: String, trim: true, default: '' },
    editedAt: { type: Date, default: null },
},
  {
    collection:"employeeAttendance"
  }
  );
  
  employeeAttendanceSchema.index({ tenantId: 1, branchId: 1, timeIn: -1 });
  employeeAttendanceSchema.index({ id: 1, timeIn: -1 });
  employeeAttendanceSchema.index({ tenantId: 1, branchId: 1, attendanceDate: 1, deviceId: 1 });
  employeeAttendanceSchema.index({ attendanceDate: 1, timeOut: 1 });
  module.exports = mongoose.model("employeeAttendanceSchema", employeeAttendanceSchema);