const notificationDal = require("../dal/notificationDal")
const appHelper = require("../helper/helper")
const notificationController = new Object()


notificationController.createNotification = async (req) => {
    try{
        let body = req?.body ? req.body : {}
        let result = await notificationDal.createNotification (body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "notification created Successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to create notification',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

notificationController.getNotification = async (req) => {
    try{
        let result = await notificationDal.getNotification(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "the data fetched successfully", result.data)
        }
        return appHelper.apiResponse(200, false, 'failed to fetch the data',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

notificationController.getNotificationById = async (req) => {
    try{
        let result = await notificationDal.getNotificationById(req?.params?.id)
        if (result.status) {
            return appHelper.apiResponse(200, true, "the data fetched successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'failed to fetch the data',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}


notificationController.updateNotification= async(req)=>{
    try {
        let body = req?.body ? req.body : undefined;
        let id = req?.params?.id ? req.params.id : undefined;
        let result = await notificationDal.updateNotification (body ,id);
        if (result.status) {
          return appHelper.apiResponse(200, true, "notification detail Details updated", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to update the notification", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : "Internal Server Error")
      }
}
notificationController.deleteNotification= async(req)=>{
    try {
        let id = req?.params?.id ? req.params.id : undefined;
        let result = await notificationDal.deleteNotification(id);
        if (result.status) {
          return appHelper.apiResponse(200, true, "notification  Deleted Successfully", {})
        }
        return appHelper.apiResponse(400, false, "Failed to Delete notification", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error")
      }
}








module.exports = notificationController