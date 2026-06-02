const feeBalanceDal = new Object();
const feeBalanceModel = require("../model/feeBalanceModel"); 
const userModel = require("../model/userModel");
const courseModel = require("../model/courseModel");
const {Types} = require("mongoose");


feeBalanceDal.createFeeBalance = async (data) => {
    try {
        if (Array.isArray(data)) {
            const inserted = await feeBalanceModel.insertMany(data);
            return { status: true, data: inserted };
        }
        const newEntry = new feeBalanceModel(data);
        const saved = await newEntry.save();
        return { status: true, data: saved };
    } catch (err) {
        return { status: false, data: err };
    }
}

feeBalanceDal.findAllFeeBalance = async (req) => {
  try {
    let queryArray = [{ deleted: false }];
    if(req?.userId){
      queryArray.push({userId:req?.userId})
    }
    let result = await feeBalanceModel.find({ $and: queryArray })
    .sort('-updatedAt')
    .limit()
    .exec();
    if (result) {
      let response = {
        data: result,
        totalCount: result?.length ? result.length : 0
      }
      return { status: true, message: "fee fetched successfully", data: response }
    } else {
      return { status: false, message: "No feedetails not found ", data: [] }
    }

  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}
feeBalanceDal.findFeeBalanceById = async (id) => {
  try {
    let result = await feeBalanceModel.findById(id).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: {} };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}

feeBalanceDal.updatFeeBalanceById = async (id, data) => {
  try {
    let result = await feeBalanceModel.findOneAndUpdate({ _id: id },data, { new: true }).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}

feeBalanceDal.deleteFeeBalanceById = async (id) => {
  let payload = {
    deleted: true
  }
  const find = { _id: id }
  const set = { $set: payload }
  const options = { upsert: false, new: true }

  let result = await feeBalanceModel.findOneAndUpdate(find, set, options).exec();
  if (result) {
    return { status: true, data: result }
  }
  return { status: false, data: result }
}

feeBalanceDal.dashboard = async (req, res) => {
  try {
    let query = [{ deleted: false }];
    if(req?.userId){
      query.push({userId:new Types.ObjectId(req?.userId)})
    }
    if(req?.courseId ){
      query.push({courseId :new Types.ObjectId(req?.courseId )})
    }
    if(req?.batchId){
      query.push({batchId:new Types.ObjectId(req?.batchId)})
    }
    if(req?.noOfsem){
      query.push({noOfsem:req.noOfsem})
    }
    if(req.value){
      query.push({
        "$or": [
          { "userDetails.name": { "$regex": req.value, "$options": "i" } },
          { "userDetails.email": { "$regex": req.value, "$options": "i" } },
          { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
          { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
        ]
      })
    }
   let result = await feeBalanceModel.aggregate()
   .lookup({ from: "users",localField: "userId",foreignField: "_id", as: "userDetails"})
   .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
   .lookup({ from: "courses",localField: "courseId",foreignField: "_id", as: "courseDetails"})
   .unwind({ path: "$courseDetails", preserveNullAndEmptyArrays: true })
   .lookup({ from: "batches",localField: "batchId",foreignField: "_id", as: "batchDetails"})
   .unwind({ path: "$batchDetails", preserveNullAndEmptyArrays: true })
   .match({$and:query})
   .addFields({
    totalFee:{$sum:"$semFee"},
    paidFee:{$sum:"$paidAmount"},
    pendingFee:{$subtract:["$semFee","$paidAmount"]}
   })
   .group({
     _id: null,
     totalFee: { $sum: "$totalFee" },
     pendingFee: { $sum: "$pendingFee" },
     paidFee: { $sum: "$paidFee" }
   })
   .project({
     _id: 0,
     totalFee: 1,
     paidFee: 1,
     pendingFee: 1
   })
   .exec();
   let response = {
     data: result,
  }
    if (result) {
      return { status: true, data: response };
    }
    return { status: false, data: [] };

  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}

module.exports = feeBalanceDal