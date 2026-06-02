const  videoController = new Object()
const  videoDal = require("../dal/schoolVideoDal")
const appHelper = require ("../helper/helper")

videoController.create= async (req) => {
    try{
        let body = req?.body ? req.body : {}
        let result = await videoDal.createVideo(body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Submitted Successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to Submit Email',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

videoController.getVideo = async (req) => {
    try{
        let result = await videoDal.getVideo(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "video Details fetched successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to fetch video Details',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

videoController.updateVideoById = async (req) => {
  try {
    let body = req?.body ? req.body : undefined;
    let id = req?.params?.id ? req.params.id : undefined;
    let result = await videoDal.updateVideoById(body, id);
    if (result.status) {
      return appHelper.apiResponse(200, true, "Role Details updated", result.data)
    }
    return appHelper.apiResponse(400, false, "Failed to update Role", {})
  } catch (err) {
    return appHelper.apiResponse(500, false, err?.message ? err.message : "Internal Server Error")
  }
}
module.exports = videoController