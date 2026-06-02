const notificationModel = require("../model/notificationModel")
const notificationDal = new Object()
const { Types } = require("mongoose");

notificationDal.createNotification = async (data) => {
  try {
    let notification = new notificationModel(data);
    let result = await notification.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}

notificationDal.getNotification= async (req) => {
  try {
    let query = [{ deleted: false }]
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit; 

    if(req?.userId){
      query.push({userId:new Types.ObjectId(req?.userId)})
    }
    if(req?.notificationType){
      query.push({notificationType:req?.notificationType})
    }
    let totalCount = await notificationModel.find({ $and: query }).countDocuments().exec()
    let fetchCount = await notificationModel.find({ $and:[...query,{isRead: false}] }).countDocuments().exec()
    let result = await notificationModel.aggregate()
    .match({ $and: query })
    .sort('-createdAt')
    // .skip(parseInt(skip))
    // .limit(parseInt(limit))
    .exec()
    let response = {
      totalCount : totalCount ? totalCount : 0,
      fetchCount : fetchCount ? fetchCount : 0,
      data: result
    }
    if (result.length) {
      return { status: true, data: response };
    }
    return { status: false, data: response };
  } catch (err) {
    return { status: false, data: err?.message ? err.message : err }
  }
}

notificationDal.getNotificationById= async (id) => {
  try {
    let result = await notificationModel.findById(id).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (err) {
    return { status: false, data: err?.message ? err.message : err }
  }
}

notificationDal.updateNotification = async(body,id)=>{
    try {
        let result = await notificationModel.findOneAndUpdate({ _id:id }, body, { new: true}).exec();
        if (result) {
          return { status: true, data: result };
        }
        return { status: false, data: result };
      } catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

notificationDal.deleteNotification= async(id)=>{
  try{
     const payload ={
            deleted : true 
     }
     let result = await notificationModel.findByIdAndUpdate( {_id : id } ,  payload , { new : true}) .exec()
     if(result){
       return { status : true , data : result}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}




module.exports = notificationDal