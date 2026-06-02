const littleStepEnquiryDal = require("../dal/littleStepEnquiryDal");
const appHelper = require("../helper/helper");
const littleStepEnquiryController = new Object();
littleStepEnquiryController.createLittleStepEnquiry = async (req) => {
    try {
        let body = req.body;
        let result = await littleStepEnquiryDal.createLittleStepEnquiry(body);
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Little step enquiry Created Successfully",
                result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Little step enquiry Not Created",
            result.data,
        );
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message ? err.message : "Internal server error",
        );
    }
};

littleStepEnquiryController.getLittleStepEnquiry = async (req) => {
    try {
        const { page, limit } = req.query;

        let result = await littleStepEnquiryDal.getLittleStepEnquiry({
            page,
            limit,
        });
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Little step enquiry recived Successfully",
                result.data,
            );
        }
        return appHelper.apiResponse(
            400,
            false,
            "Little step enquiry Not recived",
            result.data,
        );
    } catch (err) {
        console.log(err);
        return appHelper.apiResponse(
            500,
            false,
            err.message ? err.message : "Integernal server error",
        );
    }
};

module.exports = littleStepEnquiryController;
