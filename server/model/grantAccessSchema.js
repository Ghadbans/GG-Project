const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const grantAccessSchema = new Schema(
  {
    employeeName: {
      type: String,
      required: true,
    },
    userID: {
      type: String,
      required: true,
    },
    modules: [],
    branches: [{ type: String }],
    costVisibility: { type: Boolean, default: false },
    notificationVisibility: { type: Boolean, default: false },
    messageVisibility: { type: Boolean, default: false },
    backupVisibility: { type: Boolean, default: false },
    marketing: { type: Boolean, default: false },
    whatsappInvoice: { type: Boolean, default: false },
    invoiceSignStamp: { type: Boolean, default: false },
    inspectionReport: { type: Boolean, default: false },
    posViewAllTerminals: { type: Boolean, default: false },
    manageBankAccounts: { type: Boolean, default: false },
    searchByImage: { type: Boolean, default: false },
    viewAllTechReports: { type: Boolean, default: false },
    branchId: { type: String, default: 'HQ' },
  },
  {
    collection: "Grant-Access"
  }
);

grantAccessSchema.index({ tenantId: 1, employeeName: 1 }, { unique: true });
grantAccessSchema.index({ tenantId: 1, userID: 1 }, { unique: true });

module.exports = mongoose.model("grantAccessSchema", grantAccessSchema);
