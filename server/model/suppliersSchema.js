
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SupplierSchema = new Schema({
    supplierName:{
      type: String,
      trim: true,
    },
    storeName:{
      type: String,
      trim: true,
      required: true,    },
    customerPhone1: {
        type: String,
        trim: true,
      },
    customerPhone2: {
        type: String,
        trim: true,
      },
    address: {
        type: String,
        trim: true,
      },
    description:{
        type: String,
        trim: true,
      },
    branchId: { type: String, default: 'HQ' },
}
  ,
  {
    collection:"Supplier"
  }
  );
  
  SupplierSchema.index({ tenantId: 1, supplierName: 1 }, { unique: true });

module.exports = mongoose.model("SupplierSchema", SupplierSchema);