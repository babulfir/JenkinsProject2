const studentModel = require ("../model/studentDetailsModel")
const studentDal = new Object()


studentDal.createStudent = async (data) => {
  try {
    let payload = new studentModel(data);
    let result = await payload.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}

studentDal.getStudentById = async (id) => {
  try {
    let result = await studentModel.findById({ _id: id }).exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error }
  }
}
studentDal.getStudent= async (req) => {
  try {
    let query = [{ deleted: false }]
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit; 
    let totalCount = await studentModel.find({ $and: query }).countDocuments().exec()
    let result = await studentModel.find({ $and: query })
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

studentDal.updateStudent= async(req)=>{
    try {
        let result = await studentModel.findOneAndUpdate({ _id: req?.enrollId }, req, { new: true}).exec();
        if (result) {
          return { status: true, data: result };
        }
        return { status: false, data: result };
      } catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

studentDal.deleteStudent= async(id)=>{
    try {
        let payload = {
          deleted: true
        }
        const find = { _id: id }
        const set = { $set: payload }
        const options = { upsert: false, new: true }
    
        let result = await studentModel.findOneAndUpdate(find, set, options).exec();
        if (result) {
          return { status: true, data: result }
        }
        return { status: false, data: result }
      } catch (error) {
        return { status: false, data: error.message ? error.message : error };
      }
}

module.exports = studentDal