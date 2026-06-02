const videoDal = new Object()
const videoModel = require("../model/schoolVideoModel")

videoDal.createVideo = async (data) => {
  try {
    let payload = videoModel(data);
    let result = await payload.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}

videoDal.getVideo= async (req) => {
  try {
    let query = [{ deleted: false }]
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit; 
    let totalCount = await videoModel.find({ $and: query }).countDocuments().exec()
    let result = await videoModel.find({ $and: query })
    .sort('-createdAt')
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .exec()
    let response = {
      totalCount : totalCount ? totalCount : 0,
      fetchCount : result?.length ? result.length : 0,
      data:result
    }
    if (result.length) {
      return { status: true, data: response};
    }
    return { status: false, data: response };
  } catch (err) {
    return { status: false, data: err?.message ? err.message : err }
  }
}
videoDal.updateVideoById = async (data, id) => {
  try {
    let result = await videoModel.findOneAndUpdate({ _id: id }, data, { new: true }).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
}


module.exports  = videoDal