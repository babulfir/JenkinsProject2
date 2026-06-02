const mongoose = require("mongoose");
const { Schema } = mongoose;

const leaveRequestSchema = new Schema({
  userId: { type: Schema.Types.ObjectId ,default : null },
  date : { type : Date , default : null},
  noOfDays: { type :Number , default : null},
  fromDate: { type : Date , default : null},
  toDate: { type : Date , default : null},
  leaveType : { type : String ,  enum :["Casual" , "Sick" ,"permission","earlyPermission","other"] , default :"Casual"},
  discription : { type : String , default : "undefined"},
  status: { type: String, enum: ["Created", "Approved", "Rejected"], default: "Created" },
  approverId: { type: Schema.Types.ObjectId, default: null },
  approvedReason : { type :String , default :null},
  rejectReason : { type :String , default :null},
  permissionDate:{ type: Date, default : null }, 
  permissionTime:{type:Number,default : null},
  startTime: { type: Date, default : null },
  endTime: { type: Date, default : null },
  isEarlyPermission: { type: Boolean, default : false },
  isPermission : { type: Boolean, default : false },
  deleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("leaveRequest", leaveRequestSchema);