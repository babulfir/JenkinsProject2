const alumniModel = require("../model/alumniModel")
const { Types } = require("mongoose");
const alumniDal = new Object();


alumniDal.createAlumni = async (data) => {
    try {
        let payload = new alumniModel(data);
        let result = await payload.save();
        if (result) {
            return { status: true, data: result };
        }
        return { status: false, data: result }
    } catch (error) {
        return { status: false, data: error.message ? error.message : error }
    }

}
alumniDal.findAll = async (req) => {
    try {
        let sort = req?.sort ? req.sort : "-createdAt";
        let queryArray = [{ deleted: false }];
        if(req?.model){
            queryArray.push({model:req?.model})
        }
        let result = await alumniModel.aggregate()
            .match({ $and: queryArray })
            .sort(sort)
            .exec();
        if (result) {
            return { status: true, message: "Alumini details fetched successfully", data: result }
        } else {
            return { status: false, message: "No Alumini detail Found", data: [] }
        }

    } catch (error) {
        return { status: false, data: error.message ? error.message : error }
    }
}

alumniDal.getList = async (req) => {
    try {
      let query = [{ deleted: false }];
      let offset = req?.page ? req.page : 0;
      let limit = req?.limit ? req.limit : 10;
      let skip = offset * limit
      let totalCount = await alumniModel.find({ $and: query }).countDocuments().exec()
      let result = await alumniModel.find({ $and: query })
      .sort('-createdAt')
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .exec();
  
      let response = {
        totalCount: totalCount ? totalCount : 0,
        fetchCount: result?.length ? result.length : 0,
        data: result
    }
      if (result.length) {
        return { status: true, message: 'Details', data: response };
      }
      return { status: false, message: 'No Data Found', data: response };
    } catch (err) {
      return { status: false, data: err.message ? err.message : err };
    }
  }

alumniDal.updateAlumni = async(id,data) =>{
    try{
       let result = await alumniModel.findOneAndUpdate({ _id: id }, data, { new: true }).exec();
       if(result){
          return {status :true,data:result}
       }
       return {status :false,data :result}
    }catch(err){
    return {status :false,data:err?.message ? err.message:err}
    }
  }

alumniDal.deleteAlumni = async(id) =>{
    try{
       let payload = {
          deleted: true
        }
        const find = { _id: id }
        const set = { $set: payload }
        const options = { upsert: false, new: true }
       let result = await alumniModel.findOneAndUpdate(find,set,options).exec()
       if(result){
          return {status:true,data:result}
       }
       return {status:false,data:result}
    }catch(err){
       return {status:false,data:err?.message ? err?.message :err}
    }
  }
  
module.exports = alumniDal  
