const mongoose = require("mongoose");

const InfluencerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        platforms: {
            type: [String], // youtube, instagram
        },
        deleted: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model("influencer", InfluencerSchema);
