const subjectDal = require ("../dal/subjectDal")
const appHelper = require ("../helper/helper")

const subjectController = new Object()

subjectController.addSubject = async (req, res) => {
    try {
        let data = req.body
        let result = await subjectDal.addSubject(data)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Subject added successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "Failed to add subject", result.data);
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

subjectController.getSubject = async (req, res) => {
    try {
        let result = await subjectDal.getSubject(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Subject fetched successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "Failed to fetch subject", result.data);
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

subjectController.updateSubject = async (req, res) => {
    try {
        let id = req?.params?.subjectId
        let data = req.body
        let result = await subjectDal.updateSubject(id, data)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Subject updated successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "Failed to update subject", result.data);
    } catch (error) {
        return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
}

module.exports = subjectController