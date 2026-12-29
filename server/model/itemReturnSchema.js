const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const itemReturnSchema = new Schema(
    {   
      outNumber:{
        type:Number,
        trim: true },
  
      itemOutDate: {
          type: Date,
          trim: true,
          required: true
      },
      reason: {
          type: String,
          trim: true,
          required: true
      },
      reference: {
        },  
        itemsQtyArray:[
  
      ],
      description: {
          type: String,
          trim: true },
      // Rule 204: Supplier Return link metadata (optional, only populated when reason === 'Supplier Return')
      supplierId: { type: String, trim: true, default: '' },
      supplierName: { type: String, trim: true, default: '' },
      linkedPurchaseId: { type: String, trim: true, default: '' },
      linkedPurchaseNumber: { type: Number, default: null },
      linkedPurchaseRef: { type: String, trim: true, default: '' },
      returnTotalUSD: { type: Number, default: 0 },
      returnTotalFC: { type: Number, default: 0 },
        Create: {
        },
        branchId: { type: String, default: 'HQ' } },
    {
      collection: "itemReturn" }
  );


  
itemReturnSchema.index({ tenantId: 1, branchId: 1, outNumber: 1 }, { unique: true });

// Attach stock sync hooks
require('./stockUtils').attachStockHooks(itemReturnSchema);
itemReturnSchema.index({ itemOutDate: -1 });
itemReturnSchema.index({ tenantId: 1, branchId: 1, itemOutDate: -1 });
itemReturnSchema.index({ outNumber: -1 });
itemReturnSchema.index({ linkedPurchaseId: 1 });
itemReturnSchema.index({ supplierId: 1 });
module.exports = mongoose.model("itemReturnSchema",  itemReturnSchema);
