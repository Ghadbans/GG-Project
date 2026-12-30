const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { DEFAULT_TENANT_ID } = require("../utils/tenantContext");

const employeeUserSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      default: DEFAULT_TENANT_ID,
      trim: true,
      lowercase: true,
      index: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    loginUsername: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
    },
    employeeEmail: {
      type: String,
      required: true,
    },
   
    role: {
      type: String,
      enum: ["Admin", "User", "CEO"],
      required: true,
    },
    // Platform-level Super Admin console flags (strictly separate from client tenant Grant Access)
    isSuperAdmin: {
      type: Boolean,
      default: false,
    },
    superAdminRole: {
      type: String,
      enum: ["none", "staff", "owner"],
      default: "none",
    },
    superAdminPermissions: {
      viewTenants: { type: Boolean, default: false },
      onboardTenants: { type: Boolean, default: false },
      extendTrials: { type: Boolean, default: false },
      recordManualPayments: { type: Boolean, default: false },
      viewRevenue: { type: Boolean, default: false },
      suspendReactivateTenants: { type: Boolean, default: false },
    },
    emailVerified: {
      type: Boolean,
      default: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
      required: true,
    },
    verificationCode: {
      type: String,
    },
    codeExpiration : {
      type: Date,
      default: () => Date.now() + 3600000,
    },


    employeeRecordId: { type: String, trim: true, default: '' },
    branchId: { type: String, default: 'HQ' },
    branches: [{ type: String }],
},
  { timestamps: true },
  
);

employeeUserSchema.index({ tenantId: 1, employeeName: 1 }, { unique: true });
employeeUserSchema.index({ tenantId: 1, employeeEmail: 1 }, { unique: true });
employeeUserSchema.index({ loginUsername: 1 }, { unique: true, sparse: true });

// // Hash the password before saving it to the database
// employeeUserSchema.pre('save', async function (next) {
//   const user = this;
//   if (!user.isModified('password')) return next();

//   try {
//     const salt = await bcrypt.genSalt(10);
//     user.password = await bcrypt.hash(user.password, salt);
//     next();
//   } catch (error) {
//     return next(error);
//   }
// });

// // Compare the given password with the hashed password in the database
// employeeUserSchema.methods.comparePassword = async function (password) {
//   return bcrypt.compare(password, this.password);
// };



module.exports = mongoose.model("employeeUserSchema", employeeUserSchema);
