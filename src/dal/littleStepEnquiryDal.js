const LittleStepEnquiryModel = require("../model/littleStepEnquiryModel");
const { Types } = require("mongoose");
const littleStepEnquiryDal = new Object();

littleStepEnquiryDal.createLittleStepEnquiry = async (data) => {
    try {
        let result = await LittleStepEnquiryModel.create(data);

        if (result) {
            return {
                status: true,
                message: "Little Step enquiry Created Successfully",
                data: result,
            };
        }
        return {
            status: false,
            message: "Little step enquiry Not Created",
            data: result,
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            message: err.message ? err.message : err,
            data: {},
        };
    }
};

littleStepEnquiryDal.getLittleStepEnquiry = async ({ page, limit }) => {
    try {
        if (!page) {
            const data = await LittleStepEnquiryModel.find().sort({
                createdAt: -1,
            });
            return {
                status: true,
                message: "All enquiries fetched",
                data: { enquiries: data },
            };
        }

        const pageNumber = parseInt(page) || 1;
        const pageSize = parseInt(limit) || 10;

        const skip = (pageNumber - 1) * pageSize;

        const totalRecords = await LittleStepEnquiryModel.countDocuments();

        const data = await LittleStepEnquiryModel.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageSize);

        return {
            status: true,
            message: "Little step enquiry successfully recived",
            data: {
                enquiries: data,
                totalRecords,
                ttotalPages: Math.ceil(totalRecords / pageSize),
                currentPage: pageNumber,
            },
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            message: err.message ? err.message : err,
            data: {},
        };
    }
};

module.exports = littleStepEnquiryDal;
