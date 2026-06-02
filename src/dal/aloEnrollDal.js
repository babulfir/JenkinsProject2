const aloEnrollModel = require("../model/aloEnrollModel");
aloEnrollDal = new Object()


aloEnrollDal.createEmail = async (data) => {
  try {
    let payload = new aloEnrollModel(data);
    let result = await payload.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}
aloEnrollDal.getenroll= async (req) => {
  try {
    let query = [{ deleted: false }]
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit; 
    if (req?.enrollType) {
      query.push({ enrollType: req.enrollType });
    }
    let totalCount = await aloEnrollModel.find({ $and: query }).countDocuments().exec()
    let result = await aloEnrollModel.find({ $and: query })
    .sort('-createdAt')
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .exec()
    let response = {
      totalCount : totalCount ? totalCount : 0,
      fetchCount : result?.length ? result.length : 0,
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


aloEnrollDal.updateEnroll = async(req)=>{
    try {
        let result = await aloEnrollModel.findOneAndUpdate({ _id: req?.enrollId }, req, { new: true}).exec();
        if (result) {
          return { status: true, data: result };
        }
        return { status: false, data: result };
      } catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}
aloEnrollDal.deleteEnroll = async(id)=>{
    try {
        let payload = {
          deleted: true
        }
        const find = { _id: id }
        const set = { $set: payload }
        const options = { upsert: false, new: true }
    
        let result = await aloEnrollModel.findOneAndUpdate(find, set, options).exec();
        if (result) {
          return { status: true, data: result }
        }
        return { status: false, data: result }
      } catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

module.exports = aloEnrollDal