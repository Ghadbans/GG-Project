const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ALL_CANONICAL_MODULES = [
  'Dashboard',
  'Customer',
  'Estimate',
  'Invoice',
  'Payment',
  'Project',
  'Purchase',
  'Purchase-Order',
  'Item',
  'Item-Out',
  'Item-Purchase',
  'Item-Return',
  'Supplier',
  'Point-Of-Sell',
  'Maintenance',
  'Maintenance-Order',
  'Inspection-Report',
  'Technician-Daily-Report',
  'Delivery-Note',
  'Expenses',
  'Rate',
  'Employee',
  'Pay-Roll',
  'Fleet Management',
  'Block-Factory',
  'Block-Mixer',
  'Reports',
  'Marketing',
  'Company Profile',
  'Branch Management',
  'User Account',
  'Grant-Access',
  'Layout-Print',
];

const ALL_SUB_MODULES = [
  'whatsappInvoice',
  'marketing',
  'inspectionReport',
  'searchByImage',
  'invoiceSignStamp',
  'posViewAllTerminals',
  'manageBankAccounts',
  'selfAttendance',
  'blockFactory',
];

const tenantSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending_verification', 'active', 'grace', 'read_only', 'suspended', 'archived'],
      default: 'active',
      index: true,
    },
    planName: {
      type: String,
      trim: true,
      default: 'Enterprise',
    },
    maxActiveUsers: {
      type: Number,
      default: 10,
      min: 1,
    },
    enabledModules: {
      type: [String],
      default: () => [...ALL_CANONICAL_MODULES],
    },
    enabledSubModules: {
      type: [String],
      default: () => [...ALL_SUB_MODULES],
    },
    // null = perpetual / lifetime (used for primary internal Global Gate SARL tenant)
    subscriptionExpiresAt: {
      type: Date,
      default: null,
    },
    gracePeriodDays: {
      type: Number,
      default: 7,
      min: 0,
    },
    // Email OTP verification gate for new SaaS signups
    emailVerified: {
      type: Boolean,
      default: true,
    },
    emailOtpHash: {
      type: String,
      default: '',
    },
    emailOtpExpiresAt: {
      type: Date,
      default: null,
    },
    // Anti-spam card-required / paid 7-day trial metadata
    isTrial: {
      type: Boolean,
      default: false,
      index: true,
    },
    trialStartedAt: {
      type: Date,
      default: null,
    },
    trialPaymentStatus: {
      type: String,
      enum: ['none', 'card_verified', 'fee_paid', 'admin_override', 'converted_paid'],
      default: 'none',
    },
    paymentMethodToken: {
      type: String,
      default: '',
    },
    trialLimits: {
      whatsappDispatches: { type: Number, default: 25 },
      pdfExports: { type: Number, default: 50 },
    },
    usageCounters: {
      whatsappDispatches: { type: Number, default: 0 },
      pdfExports: { type: Number, default: 0 },
    },
    // 30 days after unpaid trial expiry -> permanently purged by trialCleanupService
    scheduledDeleteAt: {
      type: Date,
      default: null,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    collection: 'tenants',
    timestamps: true,
  }
);

// Platform-level collection: never auto-filtered by the global Mongoose tenant plugin
tenantSchema.set('tenantScoped', false);

const Tenant = mongoose.model('tenantSchema', tenantSchema);

module.exports = Tenant;
module.exports.ALL_CANONICAL_MODULES = ALL_CANONICAL_MODULES;
module.exports.ALL_SUB_MODULES = ALL_SUB_MODULES;
