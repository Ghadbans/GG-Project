
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const planingSchema = new Schema({
    employeeName:{
      type: String,
      trim: true,
    },
    employeeID:{
      type: String,
      trim: true,
    },
    reason: {
      type: String,
      trim: true
  },
    planingDate: {
        type: Date,
        trim: true,
        required: true
      },
      dayPayUSd: {
        type: Number,
        trim: true, 
      },
      projectName: {
    },
    status: {
        type: String,
        trim: true,
        default: 'Full-Day'
      },
      workNumber: {
        type: Number,
        trim: true, 
      },
      planingDescription: {
        type: String,
        trim: true,
      },
      planingTask: {
        type: String,
        trim: true,
      },
    branchId: { type: String, default: 'HQ' },
}
  ,
  {
    collection:"Planing"
  }
  );
  
  planingSchema.index({ tenantId: 1, branchId: 1, planingDate: -1 });
  planingSchema.index({ 'projectName._id': 1 });
  planingSchema.index({ employeeID: 1, planingDate: -1 });
  module.exports = mongoose.model("planingSchema", planingSchema);