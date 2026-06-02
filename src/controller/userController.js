const userController = new Object();
const userDal =  require("../dal/userDal")
const appHelper = require ("../helper/helper")
const otpRoute = require ("../helper/otpGenerateHelper")
const jwt = require ("jsonwebtoken")
const tokenHelper = require ("../helper/tokenHelper")
const courseDal = require ("../dal/courseDal")
const feeBalanceController =require("./feeBalanceController")
const mailHelper = require ("../helper/mailHelper")
const mailTemplate = require("../template/mailTemplate")
const osConfiguration = require("../helper/osConfiguration")
const excelExport = require ("../helper/excelGenerator")
const batchDal = require ("../dal/batchDal")



userController.createUser = async ( req , res) => {
    try{
         let body = req.body 

         // checking the mobile number already exit
         if (body?.mobileNo) {
            let data = {
                mobileNo : body ?. mobileNo
            }
           let mobileCheck = await userDal.validateMobile(data);
            if(mobileCheck?.status) {
              return appHelper.apiResponse(400, false ,"Mobile Number already Exists")
            }
         }
         
          //checking the email already exit
          if (body ?.email){
             let data ={
                email : body?.email
             }
             let emailCheck = await userDal.validateEmail(data)
             if(emailCheck?.status){
                return appHelper.apiResponse( 400 ,false , "Email is already Exists")
             }
          }

          body ["password"] = await otpRoute.passwordGenerator( body.name , body.mobileNo)
          body ["secret"] = await appHelper.randomString(10)
          
          // student Id generation 
          let studentId = await appHelper.generateStudentId(4)
          let existingStudentId = await userDal.existingStudentId (studentId)
          
          if(existingStudentId.status && existingStudentId.data.length > 0){
                let newStudentId = await appHelper.generateStudentId(4);
                const secondId = await userDal.existingStudentId(newStudentId);
               
                if ( secondId.status && secondId.data.length > 0 ){
                       return appHelper.apiResponse ( 400 , false , "The id has been already used" , {})
                }else{
                   body["studentId"] = newStudentId;
                }
          } else{
              body ["studentId"] = studentId;
          }

          // total Fee Amount 
          if(body?.courseId){
             let course  = await courseDal.findCourseById(body?.courseId)
               if (course?.status && course?.data) {
                      body["totalFee"] = course.data.courseFee   
                  }
                }
          if(body?.batchId){
                let batch = await batchDal.findById (body?.batchId)
                if (batch?.status && batch?.data) {
                    body["classStartIn"] = batch.data.classStartIn
                    body["classEndIn"] = batch.data.classEndIn
                }
            }
          body["paidFee"] = 0;
          body["pendingFee"] = body?.totalFee;
          let result = await userDal.registerUser(body)
         if (result.data) {
           let user = result.data;
           let course = await courseDal.findCourseById(user.courseId);
       if (user.courseId && course.data.noOfSem > 0) {
        let feeBalanceArray = [];
          for (let sem = 1; sem <= course.data.noOfSem; sem++) {
            let semFee = 0 ;
              if (sem === 1) {
               semFee = course.data.firstsemFee;
             } else if (sem === 2) {
              semFee = course.data.secondSemFee;
             } else if(sem === 3){
                 semFee = course.data.thirdSemFee
             }
            feeBalanceArray.push({
                userId: user._id,
                studentId: user.studentId,
                courseId: user.courseId,
                batchId: user.batchId,
                createdBy: user.createdBy,
                noOfsem: `${sem}`,
                semFee: semFee,
                paidAmount: 0,
                pendingAmount: semFee,
                isPaid: false
            });
        }

        // Bulk create fee balance
        await feeBalanceController.createFeeBalance({ body: feeBalanceArray });
    }
}
          if(result.status){
            payload = {
                 name :result.data.name,
                 email : result.data.email,
                 studentId : result.data.studentId,
                 password : result.data.password,
            }
            let template= await mailTemplate.loginCredentials(payload)
            await mailHelper.sendMail (result.data.email,"","Your Login Credentials",template )
          }
          if(result){
              return appHelper.apiResponse ( 200, true , " The User registered successfully" , result.data)
          }
              return appHelper.apiResponse ( 200 , false , "failed to create the user")
      }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}


userController.userLogin = async (req ,res) =>{
    try{
       let body = req.body
       if(!body){
           return appHelper.apiResponse ( 400 , false , "please provide valid email/password" , {})
       }
          let user;
       if(body.email){
           user = await userDal.validateEmail(body)
         if (!user.status){
            return appHelper.apiResponse ( 400 , false , "User not found " , {})
         }
       }
       if (body.password != user.data.password){
            return appHelper.apiResponse ( 400 , false , "Invalid password" ,{})
       }
       if(user.data.status ==="inactive"){
            return appHelper.apiResponse ( 400 , false , "User is inactive" ,{})
       }
        const userAgent = req.headers['user-agent'] || '';
        isMobile = await osConfiguration.detectDevice (userAgent);
       let courseDetails = await courseDal.findCourseById (user.data.courseId)
       if (!user.data.deleted){      
           let token = await tokenHelper.generateAccessToken ( user.data._id, user.data.mobileNo ,user.data.role)
           if (token){
                 response = {
                    token: token, 
                    data: { userId: user?.data?._id,
                         name: user?.data?.name,
                         role: user?.data?.role ,
                         studentId:user?.data?.studentId ,
                         courseName:courseDetails.data.courseName,
                         courseId:courseDetails.data._id, 
                         profileURL:user.data.profileURL,
                         checkInStatus  : user.data.checkInStatus,
                         breakStatus: user.data.breakStatus,
                         isMobile : isMobile}}
           }

       }
            return appHelper.apiResponse ( 200 , true , "Login successfully" , response )
    }catch(err){
        return appHelper.apiResponse( 500 , false , err.message ? err.message : " Internal server error ")
    }
}


userController.fetchallUser = async ( req ,res )=>{
    try{
       const result = await userDal.fetchallUser (req)
       if ( result ) {
           return appHelper.apiResponse ( 200 , true , "fetch userDetails successfully" , result.data)
       }
          return appHelper.apiResponse ( 200 , false , "failed to fetch the userDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}


userController.fetchUserById = async ( req ,res ) =>{
    try{
      const userId = req.params.id
      const  result = await userDal.fetchUserById (userId)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "fetch userDetails successfully" , result.data)
      }
         return appHelper.apiResponse ( 200 , false , "failed to fetch the userDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : " Internal server error")
    }
}


userController.fetchUserByIdAndUpdate = async ( req ,res ) =>{
    try{
      const userId = req.params.id
      let body  = req.body
      const existingUser = await userDal.fetchUserById(userId);
      if (!existingUser.status) {
        return appHelper.apiResponse(404, false, "User not found", {});
      }
      if(body.email ){
        const payload = {
        name: existingUser.data.name,
        email: body.email, 
        studentId: existingUser.data.studentId,
        password: existingUser.data.password,
      };
       const template = await mailTemplate.loginCredentials(payload);
       await mailHelper.sendMail(body.email, "","Login Credentials", template);
    }
      const  result = await userDal.fetchUserByIdAndUpdate (userId , body)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "userDetails updated successfully" , result.data)
      }
         return appHelper.apiResponse ( 200 , false , "failed to update the userDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : " Internal server error")
    }
}

userController.fetchUserByIdAndDelete = async ( req ,res ) =>{
    try{
      const userId = req.params.id
      const  result = await userDal.fetchUserByIdAndDelete(userId)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "userDetails deleted successfully" , result.data)
      }
         return appHelper.apiResponse ( 200 , false , "failed to delete the userDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : " Internal server error")
    }
}
userController.countOfStudent  = async ( req ,res )=>{
    try{
       const result = await userDal.countOfStudent(req)
       if ( result ) {
           return appHelper.apiResponse ( 200 , true , "fetch userDetails successfully1111" , result.data)
       }
          return appHelper.apiResponse ( 200 , false , "failed to fetch the userDetails ")
    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
userController.excelgenerate  = async ( req ,res )=>{
    try {
        const result = await userDal.excelgenerate(req)
        if ( result.status ) {
             let excelData = await excelExport.studentExcelExport(result.data)
            return appHelper.apiResponse ( 200 , true , "fetch userDetails successfully" , excelData)
        }
           return appHelper.apiResponse ( 200 , false , "failed to fetch the userDetails ")
    }catch (err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

userController.excel = async ( req ,res )=>{
    try{
        let result = await userDal.fetchdata(req.query)
        console.log(result)
        if ( result.status ) {
            let excelData = await excelExport.userpassword (result.data)
            return appHelper.apiResponse ( 200 , true , "fetch userDetails successfully" , excelData)
        }
           return appHelper.apiResponse ( 200 , false , "failed to fetch the userDetails ")

    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
module.exports = userController

