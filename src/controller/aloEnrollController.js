const aloEnrollController = new Object()
const aloEnrollDal = require ("../dal/aloEnrollDal")
const appHelper = require ("../helper/helper")

aloEnrollController.sendEmail = async (req) => {
    try{
        let body = req?.body ? req.body : {}
        let result = await aloEnrollDal.createEmail(body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Submitted Successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to Submit Email',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

aloEnrollController.getCareers = async (req) => {
    try{
        let result = await aloEnrollDal.getenroll(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "the data fetched successfully", result.data)
        }
        return appHelper.apiResponse(200, false, 'failed to fetch the data',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

aloEnrollController.updateEnrollById = async(req)=>{
    try {
        let body = req?.body ? req.body : undefined;
        let result = await aloEnrollDal.updateEnroll(body);
        if (result.status) {
          return appHelper.apiResponse(200, true, "enroll Details updated", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to update the enroll", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : "Internal Server Error")
      }
}
aloEnrollController.deleteEnrollById = async(req)=>{
    try {
        let id = req?.body?.enrollId ? req.body?.enrollId : undefined;
        let result = await aloEnrollDal.deleteEnroll(id);
        if (result.status) {
          return appHelper.apiResponse(200, true, "enroll  Deleted Successfully", {})
        }
        return appHelper.apiResponse(400, false, "Failed to Delete enroll", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error")
      }
}
module.exports = aloEnrollController
