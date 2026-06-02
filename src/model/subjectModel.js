const mongoose = require("mongoose");
const { Schema } = mongoose;


const subjectSchema = new Schema({
    exam : { type : String , enum :["sem1" , "sem2"], default : "sem1"},
    subjects :{
        type : [Object],
        default : []
    },
    courseId : { type : Schema.Types.ObjectId , default : null},
    batchId : { type : Schema.Types.ObjectId , default : null},
    deleted: { type: Boolean, default: false },
}, { timestamps: true });


module.exports = mongoose.model("subject", subjectSchema);