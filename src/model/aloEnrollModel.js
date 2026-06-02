const mongoose = require("mongoose");
const { Schema } = mongoose;

const enrollSchema = new Schema({
  firstName: { type: String, default: null },
  lastName :{ type: String, default: null },
  name:{ type :String , default : null },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: null
  },
  phoneNumber : { type: String, default: null },
  subject :{ type : String , default : null},
  question:{type:String,default:null},
  message : { type :String , default :null},
 enrollType:{type:String,enum:["request","message","toMessage"],default:"request"},
  deleted: { type: Boolean, default: false},
}, {timestamps: true})

module.exports = mongoose.model("aloEnroll", enrollSchema)