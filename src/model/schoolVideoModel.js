const mongoose =require("mongoose")
const {Schema} = mongoose

const videoSchema=new Schema({
    name :{type:String , default : null },
    courseName:{ type:String , default :null },
    thumbnailImage :{ type :String , default:null},
    videoURL:{type:String , deafult :null},
    status:{type:String,enum:["active","inactive"],default:"active"},
    deleted:{type:Boolean,default:false}
},{timestamps:true})

module.exports=mongoose.model("video",videoSchema)