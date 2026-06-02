const appHelper = require("../helper/helper");
const attendanceDal = require("../dal/attendanceDal");
const userDal = require("../dal/userDal");
const time = require("../helper/timeHelpher");
const leaveRequestDal = require("../dal/leaveRequestDal")
const excelExport = require ("../helper/excelGenerator")
const osConfiguration= require("../helper/osConfiguration");
const attendanceModel = require("../model/attendanceModel");
const userModel = require("../model/userModel");
const moment = require("moment-timezone");
const attendanceController = new Object();

attendanceController.createDate = async ( req ) =>{
  try{
    let body = req.body ? req. body : {} ;
    body ['onLeave'] = false ;

      function convertTo24Hour(timeStr) {
            if (!timeStr) return null;
            timeStr = timeStr.replace(".", ":");
            // Case 1: Already 24h format (HH:mm:ss)
            if (/^\d{2}:\d{2}:\d{2}$/.test(timeStr)) {
                return timeStr;
            }
            let [time, modifier] = timeStr.split(" ");
            let [hours, minutes] = time.split(":");
            hours = parseInt(hours, 10);

            if (modifier === "PM" && hours !== 12) {
                hours += 12;
            }
            if (modifier === "AM" && hours === 12) {
                hours = 0;
            }

            return `${hours.toString().padStart(2, "0")}:${minutes}:00`;
        }

        
    function compareLoginTime( classStartInChar ,inTimeChar){
      let todayDate = new Date(inTimeChar);
      let [h , m, s] = classStartInChar.split(':');

      let classStartIn = new Date(todayDate)
      classStartIn.setHours(Number(h),Number(m),Number(s),0);

      if(todayDate > classStartIn) return "lateLogin" ;
      if(todayDate < classStartIn) return "earlyLogin" ;
       return "onTime";
      }
     const userAgent = req.headers['user-agent'] || '';
        const platform = osConfiguration.detectOS(userAgent);
        if (!['Windows','MacOS',"Postman"].includes(platform)) {
            return appHelper.apiResponse(400, false,`Check In blocked. Your OS (${platform}) is not allowed.`);
        }
       const currentInTime = new Date();
        body['inTime'] = new Date(currentInTime.getTime() + (5 * 60 + 30) * 60000);
        body['date'] = new Date();

        let userDetails = await userDal.fetchUserById(body.userId);
        if (!userDetails.status) {
          return appHelper.apiResponse(400, false, "No User Found", {});
        }
        let classStartInChar = convertTo24Hour(userDetails.data.classStartIn);
        let inTimeStatus = compareLoginTime(classStartInChar, body.inTime);

        if (inTimeStatus === "lateLogin") body['inLateLogin'] = true;
        if (inTimeStatus === "earlyLogin") body['inEarlyLogin'] = true;
        if (inTimeStatus === "onTime") body['onTime'] = true;


    const currentIST = new Date();
    const todayDate = currentIST.toISOString().split('T')[0];

    const existingCheckIn = await attendanceDal.existCheckIn(body.userId, todayDate)
    if(existingCheckIn.status){
      return appHelper.apiResponse ( 400 , false , "Already Checked In" ,{})
    }
  

    const result = await attendanceDal.createDate(body)
  

    if ( result.status ){
            const payload = {
                checkInStatus : true 
            }

    const user = await userDal.fetchUserByIdAndUpdate(body.userId ,payload)
  
    if ( user ){
      return appHelper.apiResponse ( 200 , true , "checkIn created Successfully" , result.data )
      }
   }
     return appHelper.apiResponse ( 200 , false , "Failed to Add checkIn" ,{})
   }catch (err){
      return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.findAllAttendance  = async ( req , res ) =>{
  try{
      const result = await attendanceDal.findAllAttendance (req?.query)
      if( result ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
       return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" ,{})
  }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}
attendanceController.updateBreakById = async ( req , res ) =>{
    try {
      let  body = req?.body ? req.body : null ;
      let  id  = req?.params?.attendanceId || null ;

      if (!id) {
        return appHelper.apiResponse (400 , false , "provide valid id " ,{})
      }
      
      let attendance = await attendanceDal.findById(id)
      console.log(attendance,"jino")

      if(!attendance.status){
        return appHelper.apiResponse (400 , false , "provide valid id " ,{})
      }

      const currentDateTime = new Date();
      body['breakTime'] = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);
      attendance.data.breakTime.push(body.breakTime)
      if(attendance.data.breakTime.length === 1){
        let payload = {
             breakStatus : true
        }
         await userDal.fetchUserByIdAndUpdate(attendance.data.userId , payload)
      }

      if(attendance.data.breakTime.length === 2){
          let breakDiffMs =body.breakTime - attendance.data.breakTime[0]
          let totalMinutes = Math.floor(breakDiffMs / (1000 * 60));
          const hours = Math.floor(totalMinutes / 60);
          const minutes = totalMinutes % 60;
          
          const formatted = `${hours}h ${minutes}m`;
          attendance.data.breakHours = formatted;

          let payload = {
              breakStatus : false
         }
         await userDal.fetchUserByIdAndUpdate(attendance.data.userId , payload)
      }

      const result = await attendanceDal.updateById(id, attendance.data)
      if ( result.status ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
       return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" ,{})

    }catch (err){
      return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}
attendanceController.updateByIdAttendance = async ( req , res ) =>{
  try{
    let  body = req?.body ? req.body : null ;
    let  id  = req?.params?.attendanceId || null ;
    
    if (!body.userId) {
        return appHelper.apiResponse (400 , false , "provide valid user id " ,{})
    }
     if(body?.inTime || body?.outTime){
            const userAgent = req.headers['user-agent'] || '';
            const platform = osConfiguration.detectOS(userAgent);
            if (!['Windows','MacOS',"Postman"].includes(platform)) {
                return appHelper.apiResponse(400, false,` Your OS (${platform}) is not allowed.`);
            }
        }
    let checkOut = await attendanceDal.findById ( id )
    let totalWorkHours ;
    if (body?.outTime) {
      payload = { checkInStatus: false };
      const currentDateTime = new Date();
      body["outTime"] = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);
      if (body.outTime && checkOut.data.inTime) {
        const officeDiffMs = body.outTime - checkOut.data.inTime;
        let totalMinutes = Math.floor(officeDiffMs / (1000 * 60));
        if(checkOut.data.onPermission === true ){
               totalMinutes -= checkOut.data.permissionHours * 60;
        }
        console.log(totalMinutes ,"jino");
        console.log("BREAK HOURS VALUE:", checkOut.data.breakHours);
        const breakMinutes = await time.convertBreakHoursToMinutes(checkOut.data.breakHours);
       console.log("Break Minutes:", breakMinutes);
       
        totalMinutes -= breakMinutes;
         console.log(totalMinutes,"jino");

        if (totalMinutes < 0) totalMinutes = 0; 
          // split into hours & minutes
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        // formatted string like "1h 34m"
        const formatted = `${hours}h ${minutes}m`;
         body["totalWorkHours"] = formatted; 
      }
      await userDal.fetchUserByIdAndUpdate ( body.userId ,payload ,{ new : true})
    }
    if (body?.inTime){
      let payload ={
           checkInStatus : true
        }
    //  if(checkOut.data.inTime !== null) {
    //         return appHelper.apiResponse(400, false, "You are Already logged in");
    //    }
      await userDal.fetchUserByIdAndUpdate ( body.userId ,payload ,{ new : true})
      const currentDateTime = new Date();
      body["inTime"] = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);
       

      if (checkOut.data.onEarlyPermission === true && checkOut.data.leaveRequestId) {
      const leaveReq = await leaveRequestDal.findById(checkOut.data.leaveRequestId);
      if(leaveReq.data.startTime){
          const start = new Date(leaveReq.data.startTime);
          const actualIn = new Date(body.inTime);
           let diffMinutes = Math.floor((actualIn - start) / (1000 * 60));
           if (diffMinutes < 0) diffMinutes = 0;
          body["permissionHours"] = parseFloat((diffMinutes / 60).toFixed(2));

      }
 
}
    }
    let result = await attendanceDal.updateById( id ,body) 
    if ( result ) {
        return appHelper.apiResponse ( 200 , true , "the Attendance updated successfully ", result.data)
    }
         return appHelper.apiResponse ( 400 , true , "failed to update the Attendance", {})
  }catch (err) {
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    
  }
}
attendanceController.attendanceRate = async ( req , res ) =>{
  try {
      let result = await attendanceDal.attendanceRate(req?.query)
      if ( result?.status ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" , result.data || {})
  } catch (err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.getAllAttendanceByEmployeeId = async ( req , res ) =>{
  try {
      let result = await attendanceDal.getAllAttendanceByEmployeeId (req?.query)
      if ( result?.status ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" , result.data || {})
  } catch (err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.excelExport = async ( req , res ) =>{
  try{
      const result = await attendanceDal.excelExport (req?.query)
      if( result.status){
        let excelData = await excelExport.attendanceExcelExport(result.data)
        return appHelper.apiResponse ( 200 , true , "excel Generated successfully" , excelData )
      }
       return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" ,{})
  }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.attendanceReport = async ( req , res ) =>{
  try {
      let result = await attendanceDal.attendanceReport(req?.query)
      if ( result?.status ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
      return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" , result.data || {})
  } catch (err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}
attendanceController.findAllAttendanceByAdmin = async ( req , res ) =>{
  try{
      const result = await attendanceDal.findAllAttendanceByAdmin (req?.query)
      if( result ){
        return appHelper.apiResponse ( 200 , true , "details fetched successfully" , result.data )
      }
       return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" ,{})
  }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.automaticUpadteUser = async ( req , res ) =>{
   try {
       let notUpdateuser = await attendanceModel.find({
            outTime : null,
            deleted : false,
            onLeave: false,
       })
       console.log(notUpdateuser,"notUpdateuser")

       const currentDateTime = new Date();
       let newOutTime = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);

       for (let i = 0; i < notUpdateuser.length; i++) {
            let user = notUpdateuser[i];
            user.outTime = newOutTime;
            const officeDiffMs = newOutTime - user.inTime;
            console.log(officeDiffMs,"officeDiffMs")
            let totalMinutes = Math.floor(officeDiffMs / (1000 * 60));
            console.log(totalMinutes,"totalMinutes")
            if(user.onPermission === true ){
               totalMinutes -= user.permissionHours * 60;
             }
        const breakMinutes = await time.convertBreakHoursToMinutes(user.breakHours);
        console.log(breakMinutes,"breakMinutes")
          totalMinutes -= breakMinutes;
            if (totalMinutes < 0) totalMinutes = 0; 

        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        // formatted string like "1h 34m"
        const formatted = `${hours}h ${minutes}m`;
        console.log(formatted,"formatted")

        let result = await attendanceDal.updateById(user._id , { outTime : newOutTime , totalWorkHours : formatted },{ new: true });
         console.log(result,"result")

          await userModel.findByIdAndUpdate(user.userId ,       
                    { checkInStatus: false },{ new: true })
       }
       
       return appHelper.apiResponse ( 200 , true , "Attendance added successfully" ,{})

   }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

attendanceController.automaticBreak = async (req ,res) =>{
  try{

    let start = moment.tz("Asia/Kolkata").startOf("day").toDate();
    let end = moment.tz("Asia/Kolkata").endOf("day").toDate();

    let notUpdateuser = await attendanceModel.find({
           breakTime: { $size: 1 },
           deleted : false ,
           onLeave: false,
           date : { $gte: start, $lt: end }
           
       })
      // console.log(notUpdateuser,"notupdateUser")

       const currentDateTime = new Date();
       let newBreakTime = new Date(currentDateTime.getTime() + (5 * 60 + 30) * 60000);

       for (let i = 0; i < notUpdateuser.length; i++) {
          
            let user = notUpdateuser[i];
            let firstBreak = user.breakTime[0];
            let diffMs = newBreakTime - firstBreak;

            let totalMins = Math.floor(diffMs / (1000 * 60));
            let hrs = Math.floor(totalMins / 60);
            let mins = totalMins % 60;

            let breakHours = `${hrs}h ${mins}m`;

            let result = await attendanceModel.findByIdAndUpdate(user._id,{
                      $push: { breakTime: newBreakTime },
                      breakHours: breakHours },
                      { new: true });
                    console.log(result,"result")
        
        await userModel.findByIdAndUpdate( user.userId,       
                    { breakStatus: false },{ new: true });
        }
        return appHelper.apiResponse ( 200 , true , "Break added successfully" ,{})
  }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}
module.exports = attendanceController;
