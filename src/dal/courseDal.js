const courseModel = require("../model/courseModel");
const userModel = require("../model/userModel");
const { Types } = require("mongoose");
const courseDal = new Object();

courseDal.addCourse = async (data) => {
  try {
    let payload = new courseModel(data);
    let result = await payload.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};
courseDal.existingcourseName= async ( courseName ) =>{
  try {
      let result = await courseModel.findOne({ courseName: courseName }).exec();
      if ( result ){
          return { status : true , data : result }
      }
          return { status : false , data : {} }
  }catch (err){
       return { status: false, data: err.message ? err.message : err };
  }
}

courseDal.findAllCourse = async (req) => {
  try {
    let query = [{ deleted: false }];
    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit;
    let sort = req?.sort ? req.sort : "-createdAt";

    let totalCount = await courseModel
      .aggregate()
      .match({ $and: query })
      .exec();
    let result = await courseModel
      .aggregate()
      .match({ $and: query })
      .sort(sort)
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .exec();
    let response = {
      totalCount: totalCount.length ? totalCount.length : 0,
      fetchCount: result?.length ? result.length : 0,
      data: result,
    };
    if (result) {
      return { status: true, data: response };
    } else {
      return { status: false, data: [] };
    }
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
};

courseDal.findCourseById = async (id) => {
  try {
    let result = await courseModel.findById(id).exec();
    if (result) {
      return { status: true, data: result }; 
    }
    return { status: false, data: {} };
  } catch (error) {
    return { status: false, data: error.message ? error.message : error };
  }
};


courseDal.fetchCourseByIdAndUpdate = async (id, data) => {
  try {
    let result = await courseModel
      .findByIdAndUpdate({ _id: id }, data, { new: true })
      .exec();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: {} };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};

courseDal.fetchCourseByIdAndDelete = async (id) => {
  try {
    const payload = {
      deleted: true,
    };
    let result = await courseModel
      .findByIdAndUpdate({ _id: id }, payload, { new: true })
      .exec();
    if (result) {
      return { status: true, data: result[0] };
    }
    return { status: false, data: {} };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};
courseDal.totalStudentByCourse = async (req, res) => {
  try {
    let page = req?.page ? req?.page : 0;
    let limit = req?.limit ? req?.limit : 10;
    let skip = limit * page;
    let sort = req?.sort ? req?.sort : "-createdAt";
    let courseQuery = [{ deleted: false }];
    let userQuery = [{ deleted: false }];

    if (req?.courseId) {
      courseQuery.push({ _id: new Types.ObjectId(req?.courseId) });
      userQuery.push({ courseId: new Types.ObjectId(req?.courseId) });
    }
    let totalCount = await courseModel
      .find({ $and: courseQuery })
      .countDocuments();
    let studentTotalCount = await userModel
      .find({ deleted: false, role: "user" })
      .countDocuments();
    let result = await courseModel
      .aggregate()
      .match({ $and: courseQuery })
      .lookup({
        from: "users",
        let: { courseId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$courseId", "$$courseId"] },
              deleted: false,
              status: "active",
              role: "user",
              inStatus: "ongoing",
            },
          },
        ],
        as: "students",
      })
      .addFields({
        studentCount: { $size: "$students" },
      })
      .project({
        students: 0,
      })
      .sort(sort)
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .exec();
    let response = {
      studentTotalCount: studentTotalCount,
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

module.exports = courseDal;
