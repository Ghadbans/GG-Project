const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const purchaseSchema = new Schema(
  { 
    customerName: {
    },
   purchaseNumber: {
      type: Number,
      
      trim: true },
    purchaseName: {
      type: String,
      required: true,
      trim: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'projectSchema',
      index: true,
      default: null
    },
      projectName: {
      _id:{
        type: String,
        trim: true },
      projectName:{
       type: String,
       trim: true,      }
    },
    purchaseDate: {
      type: Date,
      trim: true,
      require: true
      },
      statusInfo: {
        type: String,
        trim: true,
        set: (v) => {
          if (!v) return 'Pending';
          const upper = String(v).toUpperCase().trim();
          if (upper === 'PENDING') return 'Pending';
          if (upper === 'ON-GOING' || upper === 'ONGOING') return 'On-Going';
          if (upper === 'STOPPED') return 'Stopped';
          if (upper === 'COMPLETED') return 'Completed';
          return v;
        },
        default: 'Pending'
      },
      items: [ ],
      status: {
        type: String,
        trim: true
      },
      description: {
        type: String,
        trim: true
      },
      purchaseAmount1: {
        type: Number,
        trim: true,
        minimum: 0 },
      purchaseAmount2: {
        type: Number,
        trim: true,
        minimum: 0 },
      Create: {
      },ReferenceName: {
        type: String,
        trim: true },ReferenceName2: {
        type: String,
        trim: true }, noteInfo: {
        type: String,
        trim: true },estimateDefect: {
        type: String,
        trim: true },estimateSubject: {
        type: String,
        trim: true }, Position: {
        type: String,
        trim: true },
      previousStatus: {
        type: String,
        trim: true,
        default: ''
      },
      previousStatusInfo: {
        type: String,
        trim: true,
        default: ''
      },
      convertedTo: {
        type: String,
        trim: true,
        default: ''
      },
      convertedRef: {
        type: String,
        trim: true,
        default: ''
      },
      attachedLetter: {
        type: String,
        trim: true,
        default: ''
      },
      includeLetter: {
        type: Boolean,
        default: false
      },
   
    branchId: { type: String, default: 'HQ' } },
  {
    collection: "purchase", strict: false }
);



purchaseSchema.index({ tenantId: 1, branchId: 1, purchaseNumber: 1 }, { unique: true });

purchaseSchema.index({ tenantId: 1, branchId: 1, purchaseName: 1 }, { unique: true });
purchaseSchema.index({ purchaseDate: -1 });
purchaseSchema.index({ purchaseNumber: -1 });
purchaseSchema.index({ tenantId: 1, ReferenceName: 1 });
purchaseSchema.index({ tenantId: 1, ReferenceName2: 1 });
purchaseSchema.index({ tenantId: 1, projectId: 1 });
module.exports = mongoose.model("purchaseSchema", purchaseSchema);
