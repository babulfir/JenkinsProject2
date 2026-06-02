const mongoose = require("mongoose");
const { Schema } = mongoose;

const feeSchema = new Schema({
    userId : { type: Schema.Types.ObjectId ,default : null },
    studentId : { type: String, default: null },
    courseId: { type:Schema.Types.ObjectId , default: null },
    batchId: { type:Schema.Types.ObjectId, default: null },
    receiptId: { type: String, default: null },
    paymentDate : { type: Date, default: null },
    totalFeeAmount : { type :Number , default : 0},
    paidAmount : { type : Number , default : 0},
    pendingAmount : { type : Number , default : 0},
    noOfsem : {type : String },
    modeOfPayment: { type: String,  enum: ["Cash", "Online"], default: "Cash" },
    mailStatus :{type :String ,enum :[ "Sent" , "Not Sent"] , default : "Not Sent"},
    isPaid : { type : Boolean , default : false},
    deleted: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("fee", feeSchema);