const influencerModel = require("../model/influencerModel");
const influencerDal = {};

influencerDal.createInfluencer = async (data) => {
    try {
        const result = await new influencerModel(data).save();
        return { status: true, data: result };
    } catch (err) {
        console.log(err);
        return { status: false, data: err.message || err };
    }
};

influencerDal.getAllInfluencers = async () => {
    try {
        const result = await influencerModel.find({ deleted: false });

        return {
            status: true,
            message: "Influencers received successfully",
            data: result,
        };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

influencerDal.updateInfluencer = async (influencerId, data) => {
    try {
        const result = await influencerModel.findByIdAndUpdate(
            influencerId,
            data,
            { new: true },
        );

        if (result) {
            return {
                status: true,
                message: "Influencer updated successfully",
                data: result,
            };
        }

        return { status: false, data: {} };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

influencerDal.deleteInfluencer = async (influencerId) => {
    try {
        const result = await influencerModel.findByIdAndUpdate(
            influencerId,
            { deleted: true },
            { new: true },
        );

        if (result) {
            return {
                status: true,
                message: "Influencer deleted successfully",
                data: result,
            };
        }

        return { status: false, data: {} };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

module.exports = influencerDal;
