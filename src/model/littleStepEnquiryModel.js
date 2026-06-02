const mongoose = require("mongoose");

const LittleStepEnquiryModel = new mongoose.Schema(
    {
        parentsName: {
            type: String,
            index: true,
        },
      
        childsName: {
            type: String,
            index: true,
            required: true,
        },

        phoneNumber: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
        },

        programOfInterest: {
            type: String,
            enum: [
                "Day Care (6 months to 2 years)","Playgroup (2 - 3 years)","Nursery (3 - 4 years)","LKG (4 - 5 years)","UKG (5 - 6 years)"
            ],
            required: true,
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model(
    "LittleStepEnquiryModel",
    LittleStepEnquiryModel,
);
