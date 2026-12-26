
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const companyProfileSchema = new Schema({
    companyName: {
      type: String,
      trim: true,
      required: true
    },
    logo: {
      type: String,
      trim: true,
      default: ''
    },
    rccm: {
      type: String,
      trim: true,
      default: ''
    },
    natId: {
      type: String,
      trim: true,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      default: ''
    },
    province: {
      type: String,
      trim: true,
      default: ''
    },
    country: {
      type: String,
      trim: true,
      default: ''
    },
    bankName: {
      type: String,
      trim: true,
      default: ''
    },
    entitled: {
      type: String,
      trim: true,
      default: ''
    },
    bankAccount: {
      type: String,
      trim: true,
      default: ''
    },
    codeSwift: {
      type: String,
      trim: true,
      default: ''
    },
    termsCondition: {
      type: String,
      trim: true,
      default: ''
    },
    website: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      trim: true,
      default: ''
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    layoutConfig: {
      type: Schema.Types.Mixed,
      default: {}
    },
    // Rule 211: HQ Geofence & Branch Wall QR Configuration
    geoLat: { type: Number, default: null },
    geoLng: { type: Number, default: null },
    geoRadiusMeters: { type: Number, default: 35 },
    gpsAccuracyToleranceMeters: { type: Number, default: 20 },
    qrSecret: { type: String, trim: true, default: '' },
    qrMode: { type: String, enum: ['static', 'rotating'], default: 'static' },
    branches: [{
      branchId: String,
      branchName: String,
      companyName: String,
      logo: String,
      address: String,
      province: String,
      country: String,
      phone: String,
      email: String,
      website: String,
      rccm: String,
      natId: String,
      geoLat: { type: Number, default: null },
      geoLng: { type: Number, default: null },
      geoRadiusMeters: { type: Number, default: 35 },
      gpsAccuracyToleranceMeters: { type: Number, default: 20 },
      qrSecret: { type: String, default: '' },
      qrMode: { type: String, default: 'static' }
    }],
    branchId: { type: String, default: 'HQ' },
},
  {
    collection:"companyProfile",
    timestamps: true
  });
module.exports = mongoose.model("companyProfileSchema", companyProfileSchema);