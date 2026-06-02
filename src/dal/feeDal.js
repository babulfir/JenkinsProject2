const feeModel = require("../model/feeModel");
const userModel = require("../model/userModel");
const { Types } = require("mongoose");
const feeDal = new Object();

feeDal.createFee = async (data) => {
  try {
    const payload = new feeModel(data);
    const result = await payload.save();

    if (result) {
      return { status: true, data: result };
    }
  } catch (error) {
    return { status: false, data: error.message };
  }
}

feeDal.getByFeeId = async (id) => {
    try{
        let result = await feeModel.findById({ _id: id }).exec();
        if (result) {
          return { status: true, data: result };
        }
        return { status: false, data: {} };
    }catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

feeDal.getAllFee = async (req) => {
    try{
      let query = [{ deleted: false }]
      let limit = req.limit ? parseInt(req.limit) : 10
      let offset = req.offset ? parseInt(req.offset) : 0 
      let skip =  limit * offset
      let sort = req.sort ? req.sort : "-createdAt"
      if(req?.courseId){
        query.push({courseId:new Types.ObjectId(req?.courseId)})
      }
      if (req?.batchId) {
        query.push({batchId: new Types.ObjectId(req?.batchId)});
      }
      if (req?.noOfsem){
        query.push({noOfsem:req?.noOfsem})
      }
       if(req?._id){
        query.push({_id:new Types.ObjectId(req._id)})
      }
      if(req?.userId){
        query.push({userId:new Types.ObjectId(req?.userId)})
      }
      if (req?.value) {
        query.push({
          "$or": [
            { "userDetails.name": { "$regex": req.value, "$options": "i" } },
            { "userDetails.email": { "$regex": req.value, "$options": "i" } },
            { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
            { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
          ]
        })
      }  
      let totalCountAgg = await feeModel.aggregate()
      .lookup({ from: 'users', localField: 'userId', foreignField: '_id', as: 'userDetails' })
      .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true }) 
      .match({ $and: query })
      .count('totalCount')
      .exec()
        
      let totalCount = totalCountAgg.length > 0 ? totalCountAgg[0].totalCount : 0;

      let result = await feeModel.aggregate()
      .lookup({
         from: 'users',
         localField: 'userId', 
         foreignField: '_id', 
         pipeline: [
            { $match: { deleted: false, status: "active" } },
            { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,totalFee:1,pendingFee:1,paidFee:1} }
            ],
         as: 'userDetails' })
      .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true }) 
      .lookup({from:'courses',localField:'courseId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({
        from:'batches',
        localField:'batchId',
        foreignField:'_id',
        pipeline: [
            { $match: { deleted: false, } },
            { $project: { _id: 1, batchName : 1, status : 1} }
            ],
        as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .match({ $and: query })
      .sort (sort)
      .skip (skip)
      .limit (limit)
      .exec()
      let response = {
        totalCount : totalCount ? totalCount : 0,
        fetchCount : result?.length ? result.length : 0,
        data:result
      }
      if (result) {
          return { status: true, data: response };
      }
        return { status: false, data: {} };
    }catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

feeDal.updateFee = async (id , data) => {
  try {
    let result = await feeModel.findOneAndUpdate({ _id: id }, data, { new: true }).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}

feeDal.deleteFee = async (id)=>{
  try{
      const payload ={
         deleted : true
      }
    let result = await feeModel.findOneAndUpdate({ _id: id },payload,{new : true}).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  }catch(error){
    return { status: false, data: error.message ? error.message : error };
  }
}

feeDal.excelExport = async (req) => {
    try{
      let query = [{ deleted: false }];
      let sort = req.sort ? req.sort : "-createdAt"
      if(req?.courseId){
        query.push({courseId:new Types.ObjectId(req?.courseId)})
      }
      if (req?.batchId) {
        query.push({batchId: new Types.ObjectId(req?.batchId)});
      }
      if (req?.noOfsem){
        query.push({noOfsem:req?.noOfsem})
      }
       if(req?._id){
        query.push({_id:new Types.ObjectId(req._id)})
      }
      if(req?.userId){
        query.push({userId:new Types.ObjectId(req?.userId)})
      }
      if (req?.value) {
        query.push({
          "$or": [
            { "userDetails.name": { "$regex": req.value, "$options": "i" } },
            { "userDetails.email": { "$regex": req.value, "$options": "i" } },
            { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
            { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
          ]
        })
      }  
      let totalCountAgg = await feeModel.aggregate()
      .lookup({ from: 'users', localField: 'userId', foreignField: '_id', as: 'userDetails' })
      .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true }) 
      .match({ $and: query })
      .count('totalCount')
      .exec()
        
      let totalCount = totalCountAgg.length > 0 ? totalCountAgg[0].totalCount : 0;

      let result = await feeModel.aggregate()
      .lookup({
         from: 'users',
         localField: 'userId', 
         foreignField: '_id', 
         pipeline: [
            { $match: { deleted: false, status: "active" } },
            { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,totalFee:1,pendingFee:1,paidFee:1} }
            ],
         as: 'userDetails' })
      .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true }) 
      .lookup({from:'courses',localField:'courseId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({
        from:'batches',
        localField:'batchId',
        foreignField:'_id',
        pipeline: [
            { $match: { deleted: false, } },
            { $project: { _id: 1, batchName : 1, status : 1} }
            ],
        as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .match({ $and: query })
      .sort (sort)
      .exec()
      let response = {
        totalCount : totalCount ? totalCount : 0,
        fetchCount : result?.length ? result.length : 0,
        data:result
      }
      if (result) {
          return { status: true, data: response };
      }
        return { status: false, data: {} };
    }catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}


module.exports = feeDal