const leadModel = require("../model/leadModel");
const leadDal = {};

// CREATE
leadDal.createLead = async (data) => {
    try {
        const result = await new leadModel(data).save();
        return { status: true, data: result };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

// GET ALL
leadDal.getAllLeads = async (page, limit, search) => {
    try {
        const pageNumber = Number(page) || 1;
        const pageSize = Number(limit) || 10;
        const skip = pageSize * (pageNumber - 1);

        let query = { deleted: false };

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { gender: { $regex: search, $options: "i" } },
                { mobileNo: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
            ].filter(Boolean);
        }

        const result = await leadModel
            .find(query)
            .skip(skip)
            .limit(pageSize)
            .sort({ createdAt: 1 })
            .populate("reference") // influencer
            .populate("createdBy");

        const total = await leadModel.countDocuments(query);
        return {
            status: true,
            message: "Leads fetched successfully",
            data: {
                data: result,

                total,
                page: pageNumber,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        };
    } catch (err) {
        console.log(err);
        return { status: false, data: err.message || err };
    }
};

// GET BY ID
leadDal.getLeadById = async (leadId) => {
    try {
        const result = await leadModel
            .findById(leadId)
            .populate("influencer")
            .populate("User");

        if (result) {
            return { status: true, data: result };
        }

        return { status: false, data: {} };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

// UPDATE
leadDal.updateLead = async (leadId, data) => {
    try {
        const result = await leadModel.findByIdAndUpdate(leadId, data, {
            new: true,
        });

        if (result) {
            return {
                status: true,
                message: "Lead updated successfully",
                data: result,
            };
        }

        return { status: false, data: {} };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

// DELETE (SOFT DELETE)
leadDal.deleteLead = async (leadId) => {
    try {
        const result = await leadModel.findByIdAndUpdate(
            leadId,
            { deleted: true },
            { new: true },
        );

        if (result) {
            return {
                status: true,
                message: "Lead deleted successfully",
                data: result,
            };
        }

        return { status: false, data: {} };
    } catch (err) {
        return { status: false, data: err.message || err };
    }
};

module.exports = leadDal;
