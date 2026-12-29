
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
    phones: [{
      type: String,
      trim: true
    }],
    // Rule 224 (SaaS Phase 1B): International Legal Registration Fields (up to 4 label/value pairs)
    registrationFields: [{
      label: { type: String, trim: true, default: '' },
      value: { type: String, trim: true, default: '' }
    }],
    // Rule 224 (SaaS Phase 1B): Configurable International Tax Settings
    taxConfig: {
      enabled: { type: Boolean, default: true },
      label: { type: String, trim: true, default: 'TVA' },
      defaultRate: { type: Number, min: 0, max: 100, default: 16 },
      defaultMode: { type: String, enum: ['excluded', 'included'], default: 'excluded' }
    },
    // Rule 224 (SaaS Phase 1B): Mobile Money / Additional Payout Channels
    mobileMoneyDetails: [{
      provider: { type: String, trim: true, default: '' },
      accountName: { type: String, trim: true, default: '' },
      accountNumber: { type: String, trim: true, default: '' }
    }],
    // Rule 225 (SaaS Phase 1C): Per-Tenant Dynamic Dual Currency Configuration
    currencyConfig: {
      enableDualCurrency: { type: Boolean, default: true },
      primary: {
        code: { type: String, trim: true, uppercase: true, default: 'USD' },
        symbol: { type: String, trim: true, default: '$' },
        position: { type: String, enum: ['before', 'after'], default: 'before' },
        decimals: { type: Number, min: 0, max: 4, default: 2 }
      },
      secondary: {
        code: { type: String, trim: true, uppercase: true, default: 'CDF' },
        symbol: { type: String, trim: true, default: 'FC' },
        position: { type: String, enum: ['before', 'after'], default: 'before' },
        decimals: { type: Number, min: 0, max: 4, default: 0 }
      },
      rateLabels: {
        dailyRateLabel: { type: String, trim: true, default: "Today's Rate" },
        posRateLabel: { type: String, trim: true, default: 'POS Rate' },
        paymentRateLabel: { type: String, trim: true, default: 'Paying Rate' }
      }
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
      registrationFields: [{
        label: { type: String, trim: true, default: '' },
        value: { type: String, trim: true, default: '' }
      }],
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