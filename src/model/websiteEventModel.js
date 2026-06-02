const mongoose = require("mongoose");

const websiteSchema = new mongoose.Schema({
    eventName: { type: String, default: null },
    eventDate: { type: Date, default: null },
    eventImage:[{
        type:String
    }],
    status : { type : Boolean , default : true },
    deleted : { type : Boolean , default : false  }
},{ timestamps: true })

module.exports = mongoose.model ("website" , websiteSchema)