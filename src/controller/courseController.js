const courseDal = require ("../dal/courseDal")
const courseController = new Object()
const appHelper = require ("../helper/helper")

courseController.createCourse = async ( req ,res ) =>{
    try {
         let body = req?.body ? req.body : {};
         let existingcourseName = await courseDal.existingcourseName(body.courseName)
         if(existingcourseName.status){
              return appHelper.apiResponse ( 400 , false , "Course name already exist" ,  {})
         }
         body.firstsemFee = Number(body.firstsemFee) || 0;
         body.secondSemFee = Number(body.secondSemFee) || 0;
         body.courseFee = body.firstsemFee + body.secondSemFee;
         
         let result = await courseDal.addCourse(body)
         if( result ){
              return appHelper.apiResponse ( 200 , true , " the course details created successfully" ,  result.data)
         }
            return appHelper.apiResponse ( 200 , true , " the course details created successfully" ,  {})
        }catch(err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

courseController.findAllCourse = async ( req ,res ) =>{
    try {
         let result = await courseDal.findAllCourse( req )
         if( result ){
              return appHelper.apiResponse ( 200 , true , " All the course details fetched successfully" ,  result.data)
         }
            return appHelper.apiResponse ( 200 , true , " failed to fetch the course details" ,  {})
        }catch(err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

courseController.findById = async ( req ,res) =>{
     try{
     let userId = req.params.id 
        let  result = await courseDal.findCourseById(userId)
        if ( result ){
          return appHelper.apiResponse ( 200 , true , "  the course details fetched successfully" ,  result.data)
        }
           return appHelper.apiResponse ( 200 , true , " failed to fetch the course details" ,  {})
     }catch (err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
     }
}

courseController.fetchCourseByIdAndUpdate = async (req, res) => {
  try {
    const courseId = req.params.id;
    let body = req?.body ? req.body : {};

    // Fetch existing course
    let existingCourse = await courseDal.findCourseById(courseId);
    if (!existingCourse) {
      return appHelper.apiResponse(404, false, "Course not found");
    }

    // Safely parse semester fees (default to 0 if missing/invalid)
    const firstsemFee = body.firstsemFee !== undefined ? Number(body.firstsemFee) || 0 : Number(existingCourse.firstsemFee) || 0;

    const secondSemFee = body.secondSemFee !== undefined ? Number(body.secondSemFee) || 0 : Number(existingCourse.secondSemFee) || 0;

    // Recalculate total fee
    body.courseFee = firstsemFee + secondSemFee;

    // Update course
    let result = await courseDal.fetchCourseByIdAndUpdate(courseId, body);

    if (result) {
      return appHelper.apiResponse( 200, true, "Course details updated successfully", result.data );
    }

    return appHelper.apiResponse(200, false, "Failed to update the course details");
  } catch (err) {
    return appHelper.apiResponse( 500, false, err.message ? err.message : "Internal server error"
    );
  }
};


courseController.fetchCourseByIdAndDelete = async ( req ,res ) =>{
    try{
      const courseId = req.params.id
      const  result = await courseDal.fetchCourseByIdAndDelete(courseId)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "courseDetails deleted successfully" , result.data)
      }
         return appHelper.apiResponse ( 200 , false , "failed to delete the courseDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : " Internal server error")
    }
}

courseController.totalStudentByCourse = async ( req ,res ) =>{
    try {
         let result = await courseDal.totalStudentByCourse( req?.query )
         if( result ){
              return appHelper.apiResponse ( 200 , true , "the details fecthed successfully" ,  result.data)
         }
            return appHelper.apiResponse ( 200 , true , " failed to fetch the course details" ,  {})
        }catch(err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}


module.exports = courseController