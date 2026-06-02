const mongoose = require("mongoose");
const { Schema } = mongoose;

const eventSchema = new Schema({
    title: { type: String, default: null },
    description: { type: String, default: null },
    time: { type: String, default: null },
    date: { type: Date, default: null },
    day:{type: String, default: null},  
    eventType:{type:String,enum:["birthday","anniversary","function","meeting",],default:"birthday"},
    activeStatus: { type: String, enum: ["active", "inactive"], default: "active" },
    deleted: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("events", eventSchema);