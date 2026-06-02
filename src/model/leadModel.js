const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        gender: {
            type: String,
            enum: ["male", "female", "others"],
            default: "others",
        },
        mobileNo: {
            type: String,
            required: true,
        },
        age: {
            type: Number,
            required: true,
        },
        location: {
            type: String,
            required: true,
        },
        enquiredCourse: {
            type: String,
            required: true,
        },
        enquiredDate: {
            type: Date,
            required: true,
        },
        nextFollowupDate: {
            type: Date,
        },
        converted: {
            type: String,
            enum: ["yes", "no"],
            default: "no",
        },
        priority: {
            type: String,
            enum: ["Hot", "Cold", "Rejected"],
            default: "Cold",
        },
        leadStatus: {
            type: String,
            enum: ["New", "Contacted", "Followup", "RNR", "Enrolled"],
            default: "New",
        },
        source: {
            type: String,
            enum: ["online", "offline"],
        },

        reference: {
            type: mongoose.Types.ObjectId,
            ref: "influencer",
        },
        platform: {
            type: String, //instagram || youtube
            enum: ["instagram", "youtube", "facebook", "whatsapp"],
        },
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
        },
        deleted: {
            type: Boolean,
            default: false,
        },
        remarks: { type: [Object], default: [] },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Lead", leadSchema);
