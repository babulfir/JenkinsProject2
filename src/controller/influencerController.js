const influencerController = new Object();
const influencerDal = require("../dal/influencerDal");
const appHelper = require("../helper/helper");

influencerController.createInfluencer = async (req) => {
    try {
        let body = req?.body ? req.body : {};
        console.log("recived");
        let result = await influencerDal.createInfluencer(body);
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "inflencer created successfully",
                result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Faild to create an influencer",
            {},
        );
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err?.message ? err.message : "Internal Server Error",
        );
    }
};
influencerController.getAllInfluencers = async (req) => {
    try {
        let result = await influencerDal.getAllInfluencers();
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "all influencers were recived successfully",
                result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Failed to get all influencers",
            {},
        );
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err?.message ? err.message : "Internal Server Error",
        );
    }
};

influencerController.updateInfluencer = async (req) => {
    try {
        let body = req?.body ? req.body : {};
        const influencerId = req.params.influencerId;
        let result = await influencerDal.updateInfluencer(influencerId, body);
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Influencer updated succesfully",
                result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Error occured while updating influencer",
            {},
        );
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err?.message ? err.message : "Internal Server Error",
        );
    }
};

influencerController.deleteInfluencer = async (req) => {
    try {
        const influencerId = req.params.influencerId;

        let result = await influencerDal.deleteInfluencer(influencerId);
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Influencer deleted successfully",
                // result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Error occured while deleting influencer",
            {},
        );
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err?.message ? err.message : "Internal Server Error",
        );
    }
};

module.exports = influencerController;
