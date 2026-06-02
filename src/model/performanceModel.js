const  mongoose = require ("mongoose")
const {Schema} = mongoose;

const performanceSchema = mongoose.Schema({
    userId : { type : Schema.Types.ObjectId , default : null},
    batchId : { type : Schema.Types.ObjectId , default : null},
    courseId : { type : Schema.Types.ObjectId , default : null},
    Academic : { type : String , default : null},
    exam : { type : String , enum :["sem1" , "sem2"], default : "sem1"},
    Marks :{
        type : [Object],
        default : []
    },
    total : { type : Number , default : 0},
    average : { type : Number , default : 0},
    deleted: { type: Boolean, default: false },
},{ timestamps: true })

module.exports = mongoose.model ("performance" , performanceSchema)