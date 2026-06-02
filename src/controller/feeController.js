const feeDal = require ("../dal/feeDal")
const appHelper = require ("../helper/helper")
const courseDal = require ("../dal/courseDal")
const paymentLogDal  = require("../dal/paymentLogDal")
const userDal = require ("../dal/userDal")
const { Types }  = require ("mongoose")
const mailTemplate = require("../template/mailTemplate")
const mailHelper = require("../helper/mailHelper")
const excelExport = require ("../helper/excelGenerator")
const feeController = new Object()


feeController.createFee = async ( req , res ) =>{
    try {
        let body = req.body ? req.body : {};
        body ["receiptId"]  =await appHelper.receiptId(6)
        // body["paymentDate"] =new Date();

         // total Fee Amount from course
         let totalFeeAmount = 0;
        if(body?.courseId){
            let course = await courseDal.findCourseById(new Types.ObjectId(body.courseId));
                if (course?.status && course?.data) {
                       totalFeeAmount = course.data.courseFee || null;
                 }
         }
        const paidAmount = Number(body.paidAmount) || 0;      
        let user = await userDal.fetchUserById(body?.userId)
            if (!user?.status || !user.data) {
            return appHelper.apiResponse(404, false, "User not found", {});
            }

            if (user.data.pendingFee <= 0) {
            return appHelper.apiResponse(400, false, "User has no pending fee", {});
            }
            if (paidAmount > user.data.pendingFee) {
                 return appHelper.apiResponse(400, false, `Paid amount cannot be greater than pending fee ${user.data.pendingFee},but you tried to pay ${paidAmount}`, {});
            }
             body["totalFeeAmount"] = totalFeeAmount;
             body["pendingAmount"] = (user.data.pendingFee || totalFeeAmount) - paidAmount;
             body["isPaid"] = body["pendingAmount"] === 0;
            let result = await feeDal.createFee(body)
        if ( result ) {
              if (result.data.userId && result.data.paidAmount){
                   let user = await userDal.fetchUserById(body?.userId)
                   if( user ){
                       let updatedPendingFee = (user.data.pendingFee || 0) - paidAmount;
                        let updatedPaidFee = (user.data.paidFee || 0) + paidAmount;


                await userDal.fetchUserByIdAndUpdate(body.userId ,{
                        pendingFee : updatedPendingFee , 
                        paidFee : updatedPaidFee,
                        dueDate: body.paymentDate  
                    })
                    
                   }
              
             }
             if(user.data.email){
                    emailPayload = {
                        name : user.data.name,
                        email : user.data.email,
                        mobileNo : user.data.mobileNo,
                        receiptId : result.data.receiptId,
                        paidAmount : result.data.paidAmount,
                        paymentDate : new Date(result.data.paymentDate).toISOString().split("T")[0],
                        modeOfPayment : result.data.modeOfPayment

                    }

                     const template =await mailTemplate.invoiceTemplate(emailPayload)
                     await mailHelper.sendMail (user.data.email,"","Fee Receipt",template )
                }

    
            return appHelper.apiResponse ( 200 , true , "Fee created successfully" , result.data )
        }
        return appHelper.apiResponse ( 200 , false , "Failed to create fee" , result.data )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

feeController.getByFeeId = async (req ,res) =>{
    try{   
      let feeId = req.params.id ? req.params.id : {};
      let result = await feeDal.getByFeeId ( feeId )
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "Fee fetched successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch fee" , result.data )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

feeController.getAllFee = async (req ,res) =>{
    try{
      let result = await feeDal.getAllFee(req?.query)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "Fee fetched successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch fee" , result.data )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

feeController.updateFee = async (req ,res) =>{
    try{
      let feeId = req.params.id ? req.params.id : {};
      let result = await feeDal.updateFee ( feeId , req.body )
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "Fee updated successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to update fee" , result.data )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

feeController.deleteFee = async (req ,res) =>{
    try{
      let feeId = req.params.id ? req.params.id : {};
      let result = await feeDal.deleteFee ( feeId ,)
      if ( result ) {
          return appHelper.apiResponse ( 200 , true , "Fee deleted successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to delete fee" , result.data )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
feeController.mailRequest = async (req ,res) =>{
    try{
      let body = req.body
      if(body._id){
        let user = await feeDal.getByFeeId(body._id)
        let updateUser = await userDal.fetchUserById(user.data.userId)
        emailPayload = {
            name : updateUser.data.name,
            date : new Date().toISOString().split("T")[0],
            totalFee: updateUser.data.totalFee,
            pendingFee: updateUser.data.pendingFee,
            paidFee: updateUser.data.paidFee,
        }
        const template =await mailTemplate.pendigFeeReceipt(emailPayload)
        let mail= await mailHelper.sendMail (updateUser.data.email,"","Pending Fee Reminder",template )
       
        return appHelper.apiResponse(200, true, "Mail sent successfully", mail);
      }
     
      return appHelper.apiResponse ( 200 , false , "Failed to fetch fee" , {} )
    }catch (err) {
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

feeController.excelExport = async ( req ,res )=>{
 try{
     const result = await feeDal.excelExport (req?.query)
     if( result.status){
       let excelData = await excelExport.feeExcelExport(result.data)
       return appHelper.apiResponse ( 200 , true , "details fetched successfully" , excelData )
     }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" ,{})
 }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
 }
}



module.exports = feeController