const batchModel = require("../model/batchModel");
const courseModel = require("../model/courseModel");
const { Types } = require("mongoose");
const batchDal = new Object();

batchDal.createBatch = async (data) => {
  try {
    const payload = new batchModel(data);
    const result = await payload.save();

    if (result) {
      return { status: true, data: result };
    }
  } catch (error) {
    return { status: false, data: error.message };
  }
};
batchDal.findById = async (id) => {
  try {
    let result = await batchModel.findById(id).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: {} };
  } catch (error) {
    return { status: false, data: error.message };
  }
}
batchDal.findBatch = async (req, res) => {
  try {
        let page = req?.page ? req?.page : 0;
        let limit = req?.limit ? req?.limit : 10;
        let skip = limit * page;
        let sort = req?.sort ? req?.sort : "createdAt";

        let query = [{ deleted: false }];
        if(req?.courseId){
          query.push({courseId:new Types.ObjectId(req?.courseId)})
        }

        let totalCount = await batchModel.find({ $and: query }).countDocuments();
        let result = await batchModel.aggregate()
         .match({ $and: query})
          .lookup({
            from: "users",
            let: { batchId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq:["$batchId", "$$batchId"] },
                  deleted: false,
                  status: "active",
                  role: "user",
                },
              },
            ],
            as: "students",
            
          })
          .addFields({
               noOfStudents: { $size: "$students" }, 
          })
          .project({
            students: 0,
          })
          .sort(sort)
          .skip(parseInt(skip))
          .limit(parseInt(limit))
          .exec();
    let response = {
      totalCount: totalCount,
      fetchCount: result?.length ? result.length : 0,
      data: result,
    };
    if (result) {
      return { status: true, data: response };
    }
    return { status: false, data: {} };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
};

batchDal.updateBatch = async (id , data) => {
  try {
    let result = await batchModel
      .findOneAndUpdate({ _id: id }, data, { new: true })
      .exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
};

batchDal.filterBatch = async ( req , res ) =>{
  try{
    let query = [{ deleted: false }]
    if(req?.courseId){
      query.push({_id:new Types.ObjectId(req?.courseId)})
    }
    let courseResult = await courseModel.aggregate()
    .lookup({ from: 'batches', localField: '_id', foreignField: 'courseId', pipeline: [{ $match: { deleted: false }}], as: 'batches' })
    .match({ $and: query})
    .project({
      _id: 1,
      courseName: 1,
      "batches.batchName": 1  ,
      "batches._id": 1
    })
    .exec();
    if (courseResult) {
      return { status: true, data: courseResult };
    }
    return { status: false, data: {} };
  }catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}



module.exports = batchDal;
