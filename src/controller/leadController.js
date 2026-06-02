const leadController = {};
const leadDal = require("../dal/leadDal");
const appHelper = require("../helper/helper");

// CREATE
leadController.createLead = async (req) => {
    try {
        const body = req?.body || {};
        const result = await leadDal.createLead(body);
        console.log(result);
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Lead created successfully",
                result.data,
            );
        }

        return appHelper.apiResponse(400, false, "Failed to create lead", {});
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message || "Internal Server Error",
        );
    }
};

// GET ALL
leadController.getAllLeads = async (req) => {
    try {
        const { page, limit, search } = req.query;
        console.log(page, limit);
        const result = await leadDal.getAllLeads(page, limit, search);
        console.log("result);");
        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                result.message,
                result.data,
            );
        }

        return appHelper.apiResponse(400, false, "Failed to fetch leads", {});
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message || "Internal Server Error",
        );
    }
};

// GET BY ID
leadController.getLeadById = async (req) => {
    try {
        const { id } = req.params;

        const result = await leadDal.getLeadById(id);

        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                "Lead fetched successfully",
                result.data,
            );
        }

        return appHelper.apiResponse(404, false, "Lead not found", {});
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message || "Internal Server Error",
        );
    }
};

// UPDATE
leadController.updateLead = async (req) => {
    try {
        const { id } = req.params;
        const body = req?.body || {};

        const result = await leadDal.updateLead(id, body);

        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                result.message,
                result.data,
            );
        }

        return appHelper.apiResponse(400, false, "Failed to update lead", {});
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message || "Internal Server Error",
        );
    }
};

// DELETE
leadController.deleteLead = async (req) => {
    try {
        const { id } = req.params;

        const result = await leadDal.deleteLead(id);

        if (result.status) {
            return appHelper.apiResponse(
                200,
                true,
                result.message,
                result.data,
            );
        }

        return appHelper.apiResponse(400, false, "Failed to delete lead", {});
    } catch (err) {
        return appHelper.apiResponse(
            500,
            false,
            err.message || "Internal Server Error",
        );
    }
};

module.exports = leadController;
