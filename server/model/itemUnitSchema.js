const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const itemUnitSchema = new Schema(
  {   
    itemUnit: {
        type: String,        trim: true,
      },
    branchId: { type: String, default: 'HQ' },
},
  {
    collection: "itemUnit",
  }
);
itemUnitSchema.index({ tenantId: 1, itemUnit: 1 }, { unique: true });

module.exports = mongoose.model("itemUnitSchema",  itemUnitSchema);