const eventController = new Object()
const appHelper = require ("../helper/helper")
const eventDal = require("../dal/eventDal"); 
const moment = require("moment");

eventController.createEvent = async(req,res)=>{
    try{
          if (req.body.date) {
            const dateObj = moment(req.body.date)
            req.body.date = dateObj.toDate();
            req.body.day = dateObj.format("dddd"); 
        }
        let result = await eventDal.createEvent(req.body);
        if(result.status){
            return appHelper.apiResponse(200, true, "Event Created Successfully", result.data);
        }
        return appHelper.apiResponse(400, false, "Event Not Created", result.data);
    }
    catch(err){
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error");
    }
}

eventController.getEventById = async(req,res)=>{
    try{
        let id = req?.params?.id ? req.params.id : req?.body?.id;
        let result = await eventDal.getEventById(id);
        if(result.status){
            return appHelper.apiResponse(200, true, "Event fetched successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "No Event Found", result.data);
    }
    catch(err){
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error");
    }
}  

eventController.getAllEvent = async(req,res)=>{
    try{
        let result = await eventDal.getAllEvent(req.query);
        if(result.status){
            return appHelper.apiResponse(200, true, "Event fetched successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "No Event Found", result.data);
    }
    catch(err){
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error");
    }
}

eventController.updateEventById = async(req,res)=>{
    try{
        let body = req.body
        let id = req?.params?.id ? req.params.id : req?.body?.id;
        let result = await eventDal.updateEventById(id,body);
        if(result.status){
            return appHelper.apiResponse(200, true, "Event updated successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "No Event Found", result.data);
    }
    catch(err){
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error");
    }
}

eventController.deleteEventById = async(req,res)=>{
    try{
        let id = req?.params?.id ? req.params.id : req?.body?.id;
        let result = await eventDal.deleteEventById(id);
        if(result.status){
            return appHelper.apiResponse(200, true, "Event deleted successfully", result.data);
        }
        return appHelper.apiResponse(200, false, "No Event Found", result.data);
    }
    catch(err){
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error");
    }
}



module.exports = eventController