const mongoose = require("mongoose");
const { Schema } = mongoose;

const studentDetailSchema = new Schema({

   firstName: { type: String,default:null },
   lastName: { type: String ,default:null },
   DOB: { type: Date,default: null },
   phoneNo: { type: String,default:null},
   gender :{type:String ,enum:["male","female","others"]},
   email:{type:String , default:null},
   country:{type:String ,default:null},
   state :{type:String ,default : null},
   district :{ type:String ,default : null},
   pincode :{ type:Number , default : null},
   fullAddress :{ type:String , default : null},
   bloodgroup : { type :String , default:null},
   parentName:{type:String, default :null},
   relation:{type:String , default :null},
   emergencyContact:{ type:String},
   alternativeEmail:{type:String, default :null},
   occupation:{type:String,default : null},
   academicQualification:[{
           qualification:{type:String , default:null},
           university:{type:String ,default : null},
           fromDate:{type:String,default : null},
           toDate :{ type:String , default : null},
           grade :{type:String ,default : null}
   }],
   imageUrl:{type:String,default:null},
   signatureUrl:{type:String,default:null},
   aadharUrl:{type:String,default:null},
   markSheetUrl:{type:String,default:null},
   tcUrl:{type:String,default:null},
   status :{ type :Boolean , default:false},
   deleted :{type:Boolean ,default : false}
}, { timestamps: true })

module.exports = mongoose.model("studentDetails", studentDetailSchema);