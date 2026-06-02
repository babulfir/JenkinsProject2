const appHelper = require('../helper/helper');
const alumniDal = require("../dal/alumniDal")
const alumniController = new Object();

alumniController.createAlumni = async (req) => {
    try {
      let body = req?.body ? req.body : {};
      let result = await alumniDal.createAlumni(body);
      if (result.status) {
        return appHelper.apiResponse(200, true, "Alumni saved successfully", result.data)
      }
      return appHelper.apiResponse(400, false, "Failed to save Alumni", result.data)
    } catch (error) {
      return appHelper.apiResponse(500, false, error.message ? error.message : "Internal server error")
    }
  }

alumniController.getList = async (req) => {
    try {
        let result = await alumniDal.getList(req?.query)
        if(result.status){
            return appHelper.apiResponse(200, true, result.message, result.data);
        }
        return appHelper.apiResponse(200, false, result.message, result.data);
    } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}  
alumniController.findAll = async (req) => {
    try {
        let result = await alumniDal.findAll(req?.query)
        if(result.status){
            return appHelper.apiResponse(200, true, result.message, result.data);
        }
        return appHelper.apiResponse(200, false, result.message, result.data);
    } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}  

alumniController.updateAlumni = async(req) =>{
    try{
    let id = req?.params?.alumniId ? req.params.alumniId : undefined;
    let body = req?.body
    let result = await alumniDal.updateAlumni(id,body)
    if(result.status){
        return appHelper.apiResponse(200,true,"Alumni Updated Successfully",result.data)
    }
    return appHelper.apiResponse(400,false,"Alumni not Updated",{} )
    }catch(err){
        return appHelper.apiResponse(500,false,err?.message ? err.message :"Internal server Error")
    }
  }  

alumniController.deleteAlumni = async(req) =>{
    try{
    let id = req?.params?.alumniId ? req.params.alumniId : undefined;
    let result = await alumniDal.deleteAlumni(id)
    if(result.status){
        return appHelper.apiResponse(200,true,"Alumni Deleted Successfully",result.data)
    }
    return appHelper.apiResponse(400,false,"Alumni not deleted",{})
  }catch(err){
    return appHelper.apiResponse(500,false,err?.message ? err.message :"Internal server Error")
  }
  
  }


module.exports = alumniController  