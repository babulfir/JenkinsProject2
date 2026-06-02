const mongoose = require("mongoose");
const { type } = require("os");
const { Schema } = mongoose;

const  alumniSchema = new Schema({
    alumniImage:{type:String,default :null},
    companyLogo:{type:String,default:null},
    alumniName:{type:String,default:null},
    companyName:{type:String,default:null},
    position:{type:String},
    link:{type:String , default :null},
    thumbnailImage:{type:String , default :null},
    model:{type:String, enum:["alumni","work"],default:"work"},
    deleted:{type:Boolean,default:false}
},{timestamps:true})

module.exports = mongoose.model("alumni",alumniSchema)