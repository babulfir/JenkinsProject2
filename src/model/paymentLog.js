const mongoose = require("mongoose");
const { Schema } = mongoose;

const paymentLogSchema = new mongoose.Schema ({
    userId : { type: Schema.Types.ObjectId ,default : null },
    feeBalanceId: { type : Schema.Types.ObjectId , default : null},
    studentId : { type: String, default: null },
    noOfsem : {type : String , default : null },
    paidAmount : { type : Number , default : 0},
    paymentDate : { type : Date , default : null},
    type:{type:String,default:"updated"},
    createdBy : { type : Schema.Types.ObjectId , default : null},
    deleted : { type : Boolean , default : false  }
},{ timestamps: true });

module.exports = mongoose.model ("paymentLog" , paymentLogSchema)
