const feeBalanceDal = require("../dal/feeBalanceDal");
const appHelper = require("../helper/helper");
const feeBalanceController = new Object();
const userDal = require("../dal/userDal")   
const paymentLog = require("../dal/paymentLogDal")


feeBalanceController.createFeeBalance = async (req) => {
    try {
        let body = Array.isArray(req?.body) ? req.body : [];
        // Check if payload is an array and has items
        if (!body.length) {
            return appHelper.apiResponse(400, false, "Payload must be a non-empty array");
        }
        // Optional: Log array length
        // console.log("Array Length:", body.length);
        // Loop through array to create entries (or use bulk insert if supported)
        let createdEntries = [];

        for (let i = 0; i < body.length; i++) {
            let result = await feeBalanceDal.createFeeBalance(body[i]);

            if (result.status) {
                createdEntries.push(result.data);
            } else {
                return appHelper.apiResponse(400, false, `Failed to save entry at index ${i}`, result.data);
            }
        }

        return appHelper.apiResponse(200, true, "All feeBalances saved successfully", createdEntries);

    } catch (error) {
        return appHelper.apiResponse(500, false, error.message || "Internal server error");
    }
}

feeBalanceController.findAllFeeBalane = async (req) => {
    try {
        let result = await feeBalanceDal.findAllFeeBalance(req?.query);
        if (result.status) {
            return appHelper.apiResponse(200, true, result.message, result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to fetch Fee balance details", result.data)
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

feeBalanceController.findFeeBalanceById = async (req) => {
    try {
        let id = req?.params?.feeBalanceId;
        let result = await feeBalanceDal.findFeeBalanceById(id);
        if (result.status) {
            return appHelper.apiResponse(200, true, "Data fetched successfully", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to fetch data", result.data)
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

feeBalanceController.updateFeeBalanceById = async (req) => {
    try {
        let id = req?.params?.feeBalanceId ? req.params.feeBalanceId : undefined;
        let body = req?.body
        let updateUser = await feeBalanceDal.updatFeeBalanceById (id, body);
        if (updateUser.status) {
            let user = await userDal.fetchUserById(updateUser.data.userId);
            let userDetails = user.data;
            let updatedAt = new Date(updateUser.data.updatedAt);
            let formattedDate = new Date(updatedAt.getTime() + (5 * 60 + 30) * 60 * 1000);
            let payload = {
                feeBalanceId: updateUser.data._id,
                userId: userDetails?._id,
                studentId: userDetails?.studentId,
                noOfsem: updateUser.data.noOfsem,
                courseId: updateUser.data.courseId,
                createdBy: updateUser.data.createdBy,
                paymentDate: formattedDate,
                type: "updated",
                paidAmount: updateUser.data.paidAmount,
            };
            let result= await paymentLog.addPaymentLog(payload)
            return appHelper.apiResponse(200, true, "Fee balance Updated Successfully", updateUser.data)
        }
        return appHelper.apiResponse(400, false, "Failed to update Fee balance", {})
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

feeBalanceController.deleteFeeBalanceById = async (req) => {
    try {
        let id = req?.params?.feeBalanceId ? req.params.feeBalanceId : undefined;

        let result = await feeBalanceDal.deleteFeeBalanceById (id);
        if (result.status) {
            let user = await userDal.fetchUserById(result.data.userId);
            let userDetails = user.data;
            let updatedAt = new Date(result.data.updatedAt);
            let formattedDate = new Date(updatedAt.getTime() + (5 * 60 + 30) * 60 * 1000);
            let payload = {
               feeBalanceId:result.data._id,
                userId: userDetails?._id,
                studentId: userDetails?.studentId,
                noOfsem: result.data.noOfsem,
                courseId: result.data.courseId,
                createdBy: result.data.createdBy,
                paymentDate: formattedDate,
                type: "deleted",
                paidAmount:result.data.paidAmount,
            };
            await paymentLog.addPaymentLog(payload)
            return appHelper.apiResponse(200, true, "Fee balance deleted successfully", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to delete Fee balance", result.data)
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}
feeBalanceController.dashboard = async (req) => {
    try {
        let result = await feeBalanceDal.dashboard(req?.query);
        if (result.status) {
            return appHelper.apiResponse(200, true, result.message, result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to fetch Fee balance details", result.data)
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}


module.exports = feeBalanceController