const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const itemCodeSchema = new Schema(
  {   
  itemCode: {
    type: String,    trim: true,
  },
    itemCategory: {
        type: String,        trim: true,
      },
    branchId: { type: String, default: 'HQ' },
},
  {
    collection: "itemCode",
  }
);
itemCodeSchema.index({ tenantId: 1, itemCode: 1 }, { unique: true });
itemCodeSchema.index({ tenantId: 1, itemCategory: 1 }, { unique: true });

module.exports = mongoose.model("itemCodeSchema",  itemCodeSchema);