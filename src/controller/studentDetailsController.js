const studentDal = require("../dal/studentDetailsDal")
const studentController = new Object()
const appHelper = require("../helper/helper")

studentController.createStudent = async (req) => {
    try{
        let body = req?.body ? req.body : {}
        let result = await studentDal.createStudent(body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "Student Details Created successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed tto create Student Details',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

studentController.getStudent = async (req) => {
    try{
        let result = await studentDal.getStudent(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Details fetched successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to fetch student Details',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}
studentController.getStudentById = async(req)=>{
    try {
        let id = req?.params?.id ? req.params.id : undefined;
        let result = await studentDal.getStudentById(id);
        if (result.status) {
          return appHelper.apiResponse(200, true, "student Details fetched successfully", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to fetch student", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : "Internal Server Error")
      }
}

studentController.updateStudentById = async(req)=>{
    try {
        let body = req?.body ? req.body : undefined;
        let result = await studentDal.updateStudent(body);
        if (result.status) {
          return appHelper.apiResponse(200, true, "student Details updated successfully", result.data)
        }
        return appHelper.apiResponse(400, false, "Failed to update the student", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : "Internal Server Error")
      }
}

studentController.deleteStudentById = async(req)=>{
    try {
        let id = req?.body?.studentId ? req.body?.studentId : undefined;
        let result = await (id);
        if (result.status) {
          return appHelper.apiResponse(200, true, "student  Deleted Successfully", {})
        }
        return appHelper.apiResponse(400, false, "Failed to Delete student", {})
      } catch (err) {
        return appHelper.apiResponse(500, false, err.message ? err.message : "Internal server error")
      }
}



module.exports = studentController