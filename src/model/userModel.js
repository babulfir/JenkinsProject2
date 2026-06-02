const mongoose = require("mongoose");
const {Schema} = mongoose;

const userSchema = new mongoose.Schema({
    name: { type: String, default: null },
    ID: { type: String, default: null },
    mobileNo: { type: String, default: null },
    email: { type: String, default: null },
    fatherName: { type: String, default: null },
    alterMobileNo: { type: String, default: null },
    address: { type: String, default: null },
    blood: { type: String, enum :[ "A+" ,"A-" ,"B+" ,"B-" ,"AB+" ,"AB-" ,"O+" ,"O-","A1B+","A1B-","A1+","A1-","A2B+","A2B-","A2+","A2-"] ,default :"B+"},
    DOB: { type: Date, default: null },
    qualification: { type: String, default: null },
    courseId: { type: Schema.Types.ObjectId , default : null}, 
    batchId: { type: Schema.Types.ObjectId , default : null}, 
    aadharURL: { type: String, default: null },
    profileURL: { type: String, default: null },
    certificateURL: { type: String, default: null },
    role: { type: String, enum: ["user", "admin","sub-admin"], default: "user" },
    password: { type: String, default: null },
    secret : { type :String , default : null},
    studentId : { type : String , default : null} ,
    totalFee : { type : Number , default : null},
    pendingFee : { type: Number,default:0},
    paidFee : { type: Number, default: 0},
    dueDate : { type : Date , default : null},
    checkInStatus : { type : Boolean , default : false},
    breakStatus : { type : Boolean , default : false},
    classStartIn : { type :String , default :null},
    classEndIn : { type :String , default : null},
    deleted: { type: Boolean, default: false },
    status: { type: String , enum : ["active" , "inactive"] ,default :"active" },
    inStatus: { type: String, enum: ["ongoing","completed","placed","DropOut"], default: "ongoing" },
    createdBy: { type: Schema.Types.ObjectId, default: null },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
