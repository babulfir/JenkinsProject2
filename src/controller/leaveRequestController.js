const leaveRequestDal = require ("../dal/leaveRequestDal")
const attendanceDal = require ("../dal/attendanceDal")
const appHelper = require ("../helper/helper")
const time = require ("../helper/timeHelpher")
const userDal = require ("../dal/userDal")
const notificationDal = require ("../dal/notificationDal")
const { response } = require("express")
const mailHelpher = require ("../helper/mailHelper")
const leaveMailTemplate = require ("../template/leaveMailTemplate")
const leaveRequestModel = require("../model/leaveRequestModel")
const leaveRequestController = new Object()


leaveRequestController.createLeave = async ( req , res ) =>{
    try {  
    let body = req?.body ? req.body : {};

    if(body.userId){
        let userDetails =  await userDal.fetchUserById(body.userId)
           if(!userDetails.status){
                return appHelper.apiResponse(400, false, "No user Found", userDetails.message);
            }
    }
    if(body.leaveType === "Casual"){
        let existingCasualLeave = await leaveRequestDal.checkCasualLeaveInMonth(body.userId, body.fromDate);
        if (existingCasualLeave.status){
            return appHelper.apiResponse(400, false, "You have already applied for casual leave in this month", existingCasualLeave.message);
        }
    }
    const currentDateTime = new Date();
    body ['date'] = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);

     if(body?.leaveType === "permission" ){
        console.log(body?.leaveType);

        if (!body?.permissionDate) {
                return appHelper.apiResponse(400, false, "Permission Date are required");
            }
        if((!body?.startTime || !body?.endTime)){
                return appHelper.apiResponse(400, false, "Permission Time are required");
            }

        let startTime24 = await time.convertTo24Hour(body.startTime);
        let endTime24 = await time.convertTo24Hour(body.endTime);
        let startTime = new Date(`${body.permissionDate}T${startTime24}Z`);
        let endTime = new Date(`${body.permissionDate}T${endTime24}Z`);

        let existingPermission = await leaveRequestDal.existpermission(body.userId, body.permissionDate);
        if (existingPermission.status){
            return appHelper.apiResponse(400, false, "You have already applied for permission in this day", existingPermission.message);
        }
        
        let permissionTime = (endTime.getTime() - startTime.getTime());
        let permissionHours = permissionTime / (1000 * 60 * 60);
        body["isPermission"] = true
        body["permissionTime"] = permissionHours;
        body["startTime"] = startTime;
        body["endTime"] = endTime;
     }

    if (body?.leaveType === "earlyPermission"){
        if(!body?.permissionDate){
                return appHelper.apiResponse(400, false, "Permission Date are required");
            }
        let startTime24 = await time.convertTo24Hour(body.startTime);
        let endTime24 = await time.convertTo24Hour(body.endTime);
        let startTime = new Date(`${body.permissionDate}T${startTime24}Z`);
        let endTime = new Date(`${body.permissionDate}T${endTime24}Z`);
        let permissionTime = (endTime.getTime() - startTime.getTime());
        let permissionHours = permissionTime / (1000 * 60 * 60);
        body["isEarlyPermission"] = true
        body["permissionTime"] = permissionHours;
        body["startTime"] = startTime;
        body["endTime"] = endTime;
       console.log(permissionTime, permissionHours ,"permissionTime", "permissionHours");

    }
    if (body?.fromDate && body?.toDate) {
    let fromDate = new Date(body.fromDate);
    let toDate = new Date(body.toDate);
    let diffInMs = toDate.getTime() - fromDate.getTime();
    let noOfDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1;
    body["noOfDays"] = noOfDays;
    }

    const  result = await leaveRequestDal.createLeave(body)
    if(result.status){
        let user = await userDal.fetchUserById(body.userId)
        if (body.leaveType === "Casual" || body.leaveType === "Sick") {
            console.log(user, "user");
           let emailPayload = {
                name : user.data.name,
                studentId  :user.data.studentId,
                leaveType : body.leaveType,
                fromDate : body.fromDate,
                toDate : body.toDate,
                noOfDays : body.noOfDays,
                date : new Date(body.date).toISOString().split("T")[0],
                discription : body.discription
            }
            let notificationPayload = {
                    userId:body.userId,
                    date:body.date,
                    message:`${user.data.name} applied for ${body.leaveType} leave request`,
                    notificationType:"admin"
            }
            let template = await leaveMailTemplate.leaveMailTemplate(emailPayload);
            await notificationDal.createNotification(notificationPayload)
            await mailHelpher.sendMail ("jerinalexalogroups@gmail.com","",`${user.data.name}for ${body.leaveType} leave`,template )
        }
        
        if (body.leaveType === "permission" || body.leaveType === "earlyPermission") {
            let emailPayload = {
                name : user.data.name,
                studentId  :user.data.studentId,
                leaveType : body.leaveType,
                permissionDate : new Date(body.permissionDate).toISOString().split("T")[0],
                startTime :body.startTime, 
                endTime :  body.endTime,
                permissionTime : body.permissionTime,
                date : new Date(body.date).toISOString().split("T")[0],
                discription : body.discription
            }
            let notificationPayload = {
                    userId:body.userId,
                    date:body.date,
                    message:`${user.data.name} applied for ${body.leaveType} leave request`,
                    notificationType:"admin"
            }
            let template = await leaveMailTemplate.permissionTemplate(emailPayload);
            await notificationDal.createNotification(notificationPayload)
            await mailHelpher.sendMail ("jerinalexalogroups@gmail.com","",`${user.data.name}for ${body.leaveType} leave`,template )
        }
    }
    if( result ){
          return appHelper.apiResponse ( 200 , true , "the leave request has been created" , result.data)
    }
        return appHelper.apiResponse ( 200 , true , "failed to create leave request" , {})        
    }catch ( err ){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
leaveRequestController.findById = async ( req , res ) =>{
    try {  
    const id = req?.params?.leaveId ? req?.params?.leaveId : null ;
    const  result = await leaveRequestDal.findById( id )
    if( result ){
          return appHelper.apiResponse ( 200 , true , "The details fetched successfully" , result.data)
    }
        return appHelper.apiResponse ( 200 , true , "failed to fetched the details" , {})        
    }catch ( err ){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
leaveRequestController.findAll  = async ( req , res ) =>{
    try {  
    const  result = await leaveRequestDal.findAll(req.query)
    if( result ){
          return appHelper.apiResponse ( 200 , true , "The details fetched successfully" , result.data)
    }
        return appHelper.apiResponse ( 200 , true , "failed to fetched the details" , {})        
    }catch ( err ){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}


leaveRequestController.fetchUserByIdAndUpdate = async ( req , res ) =>{
    try {  
    const id = req?.params?.leaveId ? req?.params?.leaveId : null ;
    let body = req?.body ? req.body : {};

    let leaveReqDetails = await leaveRequestDal.findById( id )

    let createAttendance ;
    if(body.status === "Approved"){
        if (leaveReqDetails.data.leaveType === "Casual" || leaveReqDetails.data.leaveType === "Sick") {
            let startDate = new Date(leaveReqDetails.data.fromDate);
            let endDate = new Date(leaveReqDetails.data.toDate);

            for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
                let createAttendance = {
                    userId: leaveReqDetails?.data?.userId,
                    leaveRequestId: id,
                    date: new Date(date), 
                    onLeave: true,
                };

                let alredyExist = await attendanceDal.findAttendanceByUserIdAndCurrentDate(
                    leaveReqDetails?.data?.userId,
                    date
                );

                console.log(alredyExist, "alredyExist");

                if (alredyExist?.status && alredyExist?.data) {
                    return appHelper.apiResponse(400, false, `Attendance already exists for ${date.toISOString().split("T")[0]}`);
                } else {
                    await attendanceDal.createDate(createAttendance);
                }
            }

        }

       if(leaveReqDetails.data.leaveType ==="permission"){
             createAttendance = {
                userId :leaveReqDetails?.data?.userId,
                leaveRequestId:id,
                date:leaveReqDetails.data.permissionDate,
                onPermission : true,
                permissionHours : leaveReqDetails.data.permissionTime
            }
            let alredyExist = await attendanceDal.findAttendanceByUserIdAndCurrentDate(leaveReqDetails?.data?.userId , leaveReqDetails.data.permissionDate);
            console.log(alredyExist,"alredyExist")
            if(!alredyExist.status){
                await attendanceDal.createDate(createAttendance)
            }
            let payload ={
                leaveRequestId : id,
                onPermission : true ,
                permissionHours : leaveReqDetails.data.permissionTime
            }
            let updateUser= await attendanceDal.updateById(alredyExist.data._id , payload)
            console.log(updateUser,"jino")
       }

      if (leaveReqDetails.data.leaveType ==="earlyPermission"){
            createAttendance = {
                userId :leaveReqDetails?.data?.userId,
                leaveRequestId:id,
                date:leaveReqDetails.data.permissionDate,
                onEarlyPermission : true,
                permissionHours : leaveReqDetails.data.permissionTime
            }
            let alredyExist = await attendanceDal.findAttendanceByUserIdAndCurrentDate(leaveReqDetails?.data?.userId , leaveReqDetails.data.permissionDate);
            if(!alredyExist.status){
                await attendanceDal.createDate(createAttendance)
            }
            let payload ={
                leaveRequestId : id,
                onEarlyPermission : true ,
                permissionHours : leaveReqDetails.data.permissionTime

            }
            await attendanceDal.updateById (alredyExist.data._id , payload)
      }

    }
    const  result = await leaveRequestDal.fetchUserByIdAndUpdate( id , req.body)
    if(result.status){
        let user = await userDal.fetchUserById(result.data.approverId)
        console.log(user,"user")
        let userDetails = await userDal.fetchUserById(result.data.userId)
        console.log(userDetails,"userDetails")
           if (body.status === "Approved") {
               let notification = {
                   userId  : result.data.userId ,
                   message :`Hi ${userDetails.data.name}, Your ${result.data.leaveType} leave has been Approved `,
                   notificationType:"user"
               }
               if (result.data.leaveType === "Casual" || result.data.leaveType === "Sick") {
                    let emailPayload ={
                    leaveType:result.data.leaveType,
                    name:userDetails.data.name,
                    approvedReason:result.data.approvedReason,
                    noOfDays:result.data.noOfDays,
                    startDate:new Date(result.data.fromDate).toISOString().split("T")[0],
                    endDate:new Date(result.data.toDate).toISOString().split("T")[0],
               }
               
               let template = await leaveMailTemplate.approvedMail( emailPayload )
               await notificationDal.createNotification(notification)
               await mailHelpher.sendMail(userDetails.data.email,"","Leave Request Approved",template )
            }
            if (result.data.leaveType === "permission" || result.data.leaveType === "earlyPermission") {
                let emailPayload ={
                    leaveType:result.data.leaveType,
                    name:userDetails.data.name,
                    approvedReason:result.data.approvedReason,
                    noOfDays:result.data.noOfDays,
                    startTime : result.data.startTime,
                    endTime : result.data.endTime,
                    permissionDate:new Date(result.data.permissionDate).toISOString().split("T")[0],
                    permissionTime:result.data.permissionTime,
               }
               
               let template = await leaveMailTemplate.permissionApprovedTemplate( emailPayload )
               await notificationDal.createNotification(notification)
               await mailHelpher.sendMail(userDetails.data.email,"","Leave Request Approved",template )
            }
           }
          if (body.status === "Rejected"){
               let payload = {
                    leaveType:result.data.leaveType,
                    name:userDetails.data.name,
                    rejectReason : result.data.rejectReason

                }
              let notification = {
                  userId  : result.data.userId ,
                  message :`Hi ${userDetails.data.name}, Your ${result.data.leaveType}  leave has been Rejected `,
                  notificationType:"user"
              }
              let template = await leaveMailTemplate.rejectMail(payload)
              await notificationDal.createNotification(notification)
              await mailHelpher.sendMail(userDetails.data.email,"","Leave Request Rejected",template )
          }
        
    }
    if( result ){
          return appHelper.apiResponse ( 200 , true , "The details updated successfully" , result.data)
    }
        return appHelper.apiResponse ( 200 , true , "failed to update the details" , {})        
    }catch ( err ){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

leaveRequestController.fetchUserByIdAndDelete = async ( req , res ) =>{
    try {  
    const id = req?.params?.leaveId ? req?.params?.leaveId : null ;
    const  result = await leaveRequestDal.fetchUserByIdAndDelete( id )
    if( result ){
          return appHelper.apiResponse ( 200 , true , "The details deleted successfully" , result.data)
    }
        return appHelper.apiResponse ( 200 , true , "failed to delete the details" , {})        
    }catch ( err ){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}


leaveRequestController.totalLeaveInPresentMonth = async(req,res)=>{
    try{
        let userId = req?.query?.userId ? req.query.userId : req?.body?.userId;
        let result = await leaveRequestDal.totalLeaveInPresentMonth(userId);
        if(result.status){
            return appHelper.apiResponse(200,true,"Leave Request fetched successfully", result.data);
        }
        return appHelper.apiResponse(200,false,"No Leave Request Found", result.data);
    }
    catch(error){
        return appHelper.apiResponse(500,false,error.message ? error.message : "Internal server error");
    }
}

leaveRequestController.absentByAdmin = async (req , res) =>{
    try {
        let body = req?.body ? req.body : null ;
        let date = new Date(body.date);
        let startOfDay = new Date(date.setHours(0,0,0,0));
        let endOfDay = new Date(date.setHours(23,59,59,999));
        let  existLeave = await leaveRequestModel.find({
            userId : req?.body?.userId,
            date : { $gte: startOfDay, $lte: endOfDay },
            status : "Approved"
        })
         console.log(existLeave,"existLeave")
        if(existLeave.length > 0){
            return appHelper.apiResponse ( 200 , false , "Leave already exists for this date" , {});
        }
        let payload = {
            userId : req?.body?.userId,
            date : req?.body?.date,
            fromDate : req?.body?.date,
            toDate : req?.body?.date,
            noOfDays : 1,
            leaveType : "other",
            status : "Approved",
            discription :req?.body?.discription,
            approverId: req?.body?.approverId,

        }
        
        let result = await leaveRequestDal.createLeave(payload);
    
        if(result){
            let checkAttendance  = await attendanceDal.findAttendanceByUserIdAndCurrentDate (body?.userId , body?.date);
            // console.log(checkAttendance,"jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj");
            if(checkAttendance.status){
                let updateAttendance = {
                    userId : req?.body?.userId,
                    inTime : null,
                    onLeave : true,
                    leaveRequestId : result.data._id,
                    inLateLogin:false,
                    
                   
                }
                let user = await userDal.fetchUserById(req?.body?.userId);
                // console.log(user,"2222222222222222222222222222222222222222222222222222222222");
                if(user.status){
                    let payload = {
                         checkInStatus : false
                    }
                    await userDal.fetchUserByIdAndUpdate(user.data._id,payload);
                }
                await attendanceDal.updateById(checkAttendance.data._id,updateAttendance);
            
            }else{
                let payload ={
                userId : req?.body?.userId,
                date : req?.body?.date,
                leaveRequestId : result.data._id,
                onLeave : true,
               
              }
              await attendanceDal.createDate(payload);
              
            }
            return appHelper.apiResponse ( 200 , true , "The leave is noted by admin" , result.data)
        }

    }catch(err){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

module.exports  = leaveRequestController














