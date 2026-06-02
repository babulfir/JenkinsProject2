const performanceModel = require ("../model/performanceModel")
const performanceDal = new Object()
const { Types } = require("mongoose");


performanceDal.addPerformance = async (data) => {
  try {
    let payload = new performanceModel(data);
    let result = await payload.save();
    console.log(result);
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};

performanceDal.getPerformance = async (req) => {
  try {
    let query = [{ deleted: false }]
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit; 
    
    if(req?.userId){
      query.push({userId:new Types.ObjectId(req?.userId)})
    }
    if(req?.studentId){
      query.push({studentId:new Types.ObjectId(req?.studentId)})
    }
    if(req?.courseId){
      query.push({"userDetails.courseId":new Types.ObjectId(req?.courseId)})
    }
    if(req?.batchId){
      query.push({"userDetails.batchId":new Types.ObjectId(req?.batchId)})
    }
    if(req?.id){
        query.push({_id:new Types.ObjectId(req?.id)})
    }
    if(req?.Academic){
      query.push({Academic:req.Academic})
    }
    if(req?.exam){
      query.push({exam:req.exam})
    }
      if (req.value) {
          query.push({
            "$or": [
              { "userDetails.name": { "$regex": req.value, "$options": "i" } },
              { "userDetails.email": { "$regex": req.value, "$options": "i" } },
              { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
              { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
            ]
          })
        }
    
    let totalCount = await performanceModel.aggregate()
    .lookup({
        from: "users",
        localField: "userId",
        foreignField: "_id",
        pipeline: [
        { $match: { deleted: false }},
        { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
        ],
        as: "userDetails"
        })
    .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
    .match({ $and: query })
    .exec()
    let result = await performanceModel.aggregate()
    .lookup({
        from: "users",
        localField: "userId",
        foreignField: "_id",
        pipeline: [
        { $match: { deleted: false }},
        { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
        ],
        as: "userDetails"
        })
    .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
    .lookup({
      from : "courses",
      localField : "userDetails.courseId",
      foreignField : "_id",
      pipeline : [
        { $match : { deleted : false } },
        { $project : { _id : 1 , courseName : 1 } }
      ],
      as : "courseDetails"
    })
    .unwind({ path: "$courseDetails", preserveNullAndEmptyArrays: true })
    .lookup({
      from : "batches",
      localField : "userDetails.batchId",
      foreignField : "_id",
      pipeline : [
        { $match : { deleted : false } },
        { $project : { _id : 1 , batchName : 1 } }
      ],
      as : "batchDetails"
    })
     .match({ $and: query })
     .sort({total :-1})
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .exec()
    let response = {
      totalCount : totalCount.length ? totalCount.length : 0,
      fetchCount : result?.length ? result.length : 0,
      data: result
    }
    if (result.length) {
      return { status: true, data: response };
    }
    return { status: false, data: response };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};


performanceDal.updatePerformance = async (id, data) => {
  try {
    let result = await performanceModel.findOneAndUpdate({ _id: id }, data, { new: true });
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};

performanceDal.deletePerformance = async (id) => {
  try {
    let result = await performanceModel.findOneAndUpdate({ _id: id }, { deleted: true }, { new: true });
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};

performanceDal.dashboardperformance = async (req)=>{
  try{
    let query = [{ deleted: false }];
    let limit = req.limit ? req.limit : 5
    let offset = req.offset ? req.offset : 0
    let skip = limit * offset
    if(req?.userId){
      query.push({userId:new Types.ObjectId(req?.userId)})
    }
    if(req?.studentId){
      query.push({studentId:new Types.ObjectId(req?.studentId)})
    }
    if(req?.courseId){
      query.push({"userDetails.courseId":new Types.ObjectId(req?.courseId)})
    }
    if(req?.batchId){
      query.push({"userDetails.batchId":new Types.ObjectId(req?.batchId)})
    }
    if(req?.Academic){
      query.push({Academic:req.Academic})
    }
    if(req?.exam){
      query.push({exam:req.exam})
    }
    let highestScore = await performanceModel.aggregate()
    .lookup({
        from: "users",
        localField: "userId",
        foreignField: "_id",
        pipeline: [
        { $match: { deleted: false }},
        { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
        ],
        as: "userDetails"
        })
    .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
     .lookup({
      from : "courses",
      localField : "userDetails.courseId",
      foreignField : "_id",
      pipeline : [
        { $match : { deleted : false } },
        { $project : { _id : 1 , courseName : 1 } }
      ],
      as : "courseDetails"
    })
    .unwind({ path: "$courseDetails", preserveNullAndEmptyArrays: true })
    .lookup({
      from : "batches",
      localField : "userDetails.batchId",
      foreignField : "_id",
      pipeline : [
        { $match : { deleted : false } },
        { $project : { _id : 1 , batchName : 1 } }
      ],
      as : "batchDetails"
    })
    .match({ $and: query })
    .sort({ total : -1})
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .exec()

    if(highestScore.length){
      return { status: true, data: highestScore };
    }
    return { status: false, data: highestScore };

  }catch(err){
    return { status: false, data: err.message ? err.message : err };
  }
}


performanceDal.excelExport = async (req,res)=>{
  try {
   let query = [{ deleted : false}]
   if(req?.userId){
    query.push({userId:new Types.ObjectId(req?.userId)})
  }
  if(req?.studentId){
    query.push({studentId:new Types.ObjectId(req?.studentId)})
  }
  if(req?.courseId){
    query.push({"userDetails.courseId":new Types.ObjectId(req?.courseId)})
  }
  if(req?.batchId){
    query.push({"userDetails.batchId":new Types.ObjectId(req?.batchId)})
  }
  if(req?.Academic){
    query.push({Academic:req.Academic})
  }
  if(req?.exam){
    query.push({exam:req.exam})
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
    

  let result = await performanceModel.aggregate()
  .lookup({
      from: "users",
      localField: "userId",
      foreignField: "_id",
      pipeline: [
      { $match: { deleted: false }},
      { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
      ],
      as: "userDetails"
      })
  .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
   .lookup({
    from : "courses",
    localField : "userDetails.courseId",
    foreignField : "_id",
    pipeline : [
      { $match : { deleted : false } },
      { $project : { _id : 1 , courseName : 1 } }
    ],
    as : "courseDetails"
  })
  .unwind({ path: "$courseDetails", preserveNullAndEmptyArrays: true })
  .lookup({
    from : "batches",
    localField : "userDetails.batchId",
    foreignField : "_id",
    pipeline : [
      { $match : { deleted : false } },
      { $project : { _id : 1 , batchName : 1 } }
    ],
    as : "batchDetails" 
  })
  .match({ $and: query })
  .sort({ total : -1})
  .exec()
  if(result){
    return { status: true, data: result };
  }
  return { status: false, data: {} };
  }catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
}


module.exports = performanceDal