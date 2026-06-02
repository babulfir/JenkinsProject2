const mongoose = require("mongoose");
const { Schema } = mongoose;

const attendanceSchema = new Schema({
    userId :{ type :Schema.Types.ObjectId , dafault : null} ,
    leaveRequestId : { type : Schema.Types.ObjectId , default : null},
    date : { type : Date , default : null },
    inTime : { type : Date , default : null},
    outTime : { type : Date , default : null},
    onLeave : { type : Boolean , default : false } ,
    remarks : { type :String , default : null} ,
    totalWorkHours : { type : String , default : "00:00"},
    breakTime :[{type:Date , default : null}] ,
    breakHours : { type : String , default : "00:00"},
    status : { type : Boolean , default : true } ,
    permissionHours : { type : Number , default : 0 } ,
    inLateLogin:{type:Boolean, default: false},
    onTime:{type:Boolean, default: false},
    onPermission:{type:Boolean, default: false},
    onEarlyPermission:{type:Boolean, default: false},
    deleted : { type : Boolean , default : false}  
}, { timestamps: true });

module.exports = mongoose.model("attendance", attendanceSchema);