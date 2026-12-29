const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const hiddenSchema = new Schema(
  { 
    idRow: {
        type: String,
        trim: true,        },
    hiddenByCEO:{
      type: Boolean,
      trim: true,
        },
    branchId: { type: String, default: 'HQ' },
},
  {
    collection: "hidden",
  }
);

hiddenSchema.index({ tenantId: 1, idRow: 1 }, { unique: true });

module.exports = mongoose.model("hiddenSchema", hiddenSchema);
