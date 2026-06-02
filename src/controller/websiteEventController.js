const websiteEventDal = require("../dal/websiteEventDal");
const websiteEventController = new Object();
const appHelper = require("../helper/helper");

websiteEventController.createAloEvent = async(req) => {
    try{
        let body = req.body;
        console.log(body)
        let result = await websiteEventDal.createAloEvent(body);
        if(result.status){
            return appHelper.apiResponse(200,true,"AloEvent Created Successfully",result.data);
        }
        return appHelper.apiResponse(400,false,"AloEvent Not Created",result.data);
    }
    catch(err){
        return appHelper.apiResponse(500,false,err.message ? err.message : "Internal server error");
    }
}

websiteEventController.getAllAloEvent = async(req)=>{
    try{
        let result = await websiteEventDal.getAllAloEvent(req.query);
        if(result.status){
            return appHelper.apiResponse(200,true,"AloEvent fetched successfully",result.data);
        }
        return appHelper.apiResponse(200,false,"No AloEvent Found",result.data);
    }
    catch(err){
        return appHelper.apiResponse(500,false,err.message ? err.message : "Internal server error");
    }
}

websiteEventController.updateByAloEventId = async(req)=>{
    try{
        let  id = req?.params?.id ? req.params.id : req?.body?.id; 
        let data = req.body 
        let result = await websiteEventDal.updateByAloEventId(id,data);
        if(result.status){
            return appHelper.apiResponse(200,true,"AloEvent Updated Successfully",result.data);
        }
        return appHelper.apiResponse(200,false,"AloEvent Not Updated",result.data);
    }
    catch(err){
        return appHelper.apiResponse(500,false,err.message ? err.message : "Internal server error");
    }
}

websiteEventController.deleteByAloEventId = async(req)=>{
    try{
        let id = req?.params?.id ? req.params.id : req?.body?.id;
        let result = await websiteEventDal.deleteByAloEventId(id);
        if(result.status){
            return appHelper.apiResponse(200,true,"AloEvent deleted successfully",result.data);
        }
        return appHelper.apiResponse(200,false,"No AloEvent Found",result.data);
    }
    catch(err){
        return appHelper.apiResponse(500,false,err.message ? err.message : "Internal server error");
    }
}




module.exports = websiteEventController



