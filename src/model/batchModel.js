const  mongoose = require ("mongoose")
const {Schema} = mongoose;

const batchSchema = mongoose.Schema({
    courseId : { type : Schema.Types.ObjectId , default : null},
    batchName:{ type : String , default : "undefined"},
    noOfStudents : { type : Number , default : 0},
    startDate : { type : Date , default : "undefined"},
    endDate : { type : Date , default : "undefined"},
    sem1PayDate: { type : Date , default : "undefined"},
    sem2PayDate : { type : Date , default : "undefined"},
    classStartIn : { type :String , default : null},
    classEndIn : { type :String , default : null},
    status : {type : String , enum :["ongoing" , "completed"], default : "ongoing"},
    deleted : { type : Boolean , default : false  }
},{ timestamps: true })

module.exports = mongoose.model ("batch" , batchSchema)
