const mongoose = require("mongoose");
const { Schema } = mongoose;

const feeBalanceSchema = mongoose.Schema({
    userId : { type: Schema.Types.ObjectId ,default : null },
    studentId : { type: String, default: null },
    courseId: { type:Schema.Types.ObjectId , default: null },
    batchId: { type:Schema.Types.ObjectId, default: null },
    createdBy : { type : Schema.Types.ObjectId , default : null},
    paymentDate : { type: Date, default: null },
    noOfsem : {type : String },
    semFee : { type :Number , default : 0},
    paidAmount : { type : Number , default : 0},
    pendingAmount : { type : Number , default : 0},
    deleted: { type: Boolean, default: false },
},{ timestamps: true });


module.exports = mongoose.model("feeBalance", feeBalanceSchema);