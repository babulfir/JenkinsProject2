const  mongoose = require ("mongoose")
const {Schema} = mongoose;

const courseSchema = mongoose.Schema({
    courseName :{ type:String, default :null},
    courseFee :{ type :Number , default : null} ,
    admissionFee : { type :Number , default : null},
    duration : { type : String , default : null},
    noOfSem : { type:Number , default : 2} ,
    firstsemFee : { type : Number , default : 0},
    secondSemFee : { type : Number , default : 0},
    deleted : { type : Boolean , default : false  }
},{ timestamps: true })

module.exports = mongoose.model ("course" , courseSchema)