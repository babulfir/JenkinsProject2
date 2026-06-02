const attendanceModel = require ("../model/attendanceModel")
const userModel = require ("../model/userModel")
const leaveRequestModel = require ("../model/leaveRequestModel")
const { Types } = require("mongoose");
const time = require("../helper/timeHelpher")
const  moment = require("moment");
const attendanceDal = new Object();

attendanceDal.createDate = async ( data )  =>{
  try {
    const payload = new attendanceModel( data )
    const result = await payload.save()
    if( result ){
      return { status : true , data : result }
    }
      return { status : false , data : {} }
  }catch (err){
      return { status : false , data: err.message ? err.message : err  }
  }
}

attendanceDal.existCheckIn = async ( userId , date ) =>{
  try {
      const  startDay = new Date(date + 'T00:00:00.000Z');
      const endDay = new Date(startDay);
      endDay.setUTCDate(endDay.getUTCDate() + 1); 
      const result = await attendanceModel.findOne({
              userId ,
              date: { $gte: startDay, $lt: endDay }
      })
    if  ( result ){
       return { status : true , data : result }
    }
       return { status : false , data : {}}
  }catch(err){
      return { status : false , data: err.message ? err.message : err  }
  }
}

attendanceDal.findById = async ( id ) =>{
  try {
     let result = await attendanceModel.findById(id).exec()
     if( result ){
        return { status: true, data: result }
     }
      return { status : false , data : {} }

  }catch ( err ){
     return { status : false , data: err.message ? err.message : err  }
  }
}
attendanceDal.findAllAttendance = async ( req ,res )=>{
  try {
    let page =  req?.page ? req .page : 0 ;
    let limit = req?.limit ? req.limit : 10 ;
    let skip = page * limit
    let query = [{ deleted: false }];
    if (req.role){
      query.push({ "userDetails.role" : req.role })
    }
    if (req.courseId){
       query.push({ "userDetails.courseId": new Types.ObjectId(req.courseId)})
    }
    if (req.batchId){
       query.push({ "userDetails.batchId": new Types.ObjectId(req.batchId)})
    }
    if ( req.userId ) {
      query.push({ userId: new Types.ObjectId(req.userId) })
    }
  
   if (req?.onLeave !== undefined) {
      let leaveValue = (req.onLeave === "true" || req.onLeave === true);
      query.push({ onLeave: leaveValue });
    }

    
    let now = new Date();
    let startDate, endDate;
    if (req?.month) {
      // previous month
      let firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      let lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

      startDate = firstDayPrevMonth;
      endDate = lastDayPrevMonth;
     } 
    else{
        // current month start → end of today
        let firstDayCurrMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        let endOfToday = new Date(now);
        endOfToday.setHours(23, 59, 59, 999);

        startDate = firstDayCurrMonth;
        endDate = endOfToday;
        }
    query.push({
        date: {
        $gte: startDate,
        $lte: endDate, },
    });
    
    if (req?.value) {
      query.push({
        "$or": [
          { "userDetails.name": { "$regex": req.value, "$options": "i" } },
          { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
          { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
        ]
      })
    }
     if (req?.date) {
      query.push({ 
        date: {
          $gte: new Date(new Date(req?.date).setHours(0, 0, 0, 0)),
          $lte: new Date(new Date(req?.date).setHours(23, 59, 59, 59)),
        },
      });
    }
    let totalCount = await attendanceModel.aggregate()
    .lookup({ from: 'users', localField: 'userId', foreignField: '_id', as: 'userDetails' })
    .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
    .lookup({ from: 'courses', localField: 'userDetails.courseId', foreignField: '_id', as: 'courseDetails' })
    .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
    .match({ $and: query })
    .exec()
    let result = await attendanceModel.aggregate()
   .lookup({ from: 'users', localField: 'userId', foreignField: '_id',pipeline: [{ $match: { deleted: false }}], as: 'userDetails' })
   .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
   .lookup({ from: 'courses', localField: 'userDetails.courseId', foreignField: '_id',pipeline: [{ $match: { deleted: false }}], as: 'courseDetails' })
   .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
   .lookup({ from: 'batches', localField: 'userDetails.batchId', foreignField: '_id', pipeline: [{ $match: { deleted: false }}],as: 'batchDetails' })
   .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true })
   .match({ $and: query })
   .project({
          _id: 1,
          userId: 1,
          date: 1,
          inTime: 1,
          outTime: 1,
          onLeave: 1,
          remarks: 1,
          status: 1,
          deleted: 1,
          inLateLogin: 1,
          onTime: 1,
          onPermission: 1,
          onEarlyPermission: 1,
          isLateLogin: 1,
          totalWorkHours: 1,
          permissionHours: 1,
          breakTime: 1,
          breakHours: 1,
          createdAt: 1,
          updatedAt: 1,
          "userDetails._id": 1,
          "userDetails.name": 1,
          "userDetails.email": 1,
          "userDetails.studentId": 1,
          "userDetails.mobileNo": 1,
          "userDetails.batchId": 1,
          "courseDetails._id": 1,
          "courseDetails.courseName": 1,
          "batchDetails._id": 1,
          "batchDetails.batchName": 1
   })
   .sort({createdAt:-1})
   .skip(parseInt(skip))
   .limit(parseInt(limit))
   .exec();
   let response = {
      totalCount :  totalCount.length ? totalCount .length : 0,
      fetchCount : result?.length ? result.length : 0,
      data: result
    }
   if (result.length) {
      return { status: true, data: response };
    }
     return { status: false , data: {}};
  }catch ( err ){
       return { status : false , data: err.message ? err.message : err  }
  }
}
attendanceDal.updateById = async ( id ,payload)=>{
    try{
    let result = await attendanceModel.findByIdAndUpdate ( id  , payload , { new : true}) .exec()
    if(result){
        return { status : true , data : result}
            }
        return { status : false , data : {}}
    }catch (err){
        return { status : false , data: err.message ? err.message : err  }
    }
}

attendanceDal.attendanceRate = async ( req ,res )=>{
  try {
    let studentQuery = [{ deleted: false , status : "active" ,role : "user"}];
    let attendanceQuery = [{ deleted: false , onLeave : false}];
    let leaveQuery = [ { deleted : false }]
    let orleave =[]

    if (req.courseId){
       studentQuery.push({ courseId: new Types.ObjectId(req.courseId)})
       attendanceQuery.push({ "userDetails.courseId": new Types.ObjectId(req.courseId)})
       leaveQuery.push({"userDetails.courseId": new Types.ObjectId(req.courseId)})
    }

    if (req.batchId){
       studentQuery.push({ batchId: new Types.ObjectId(req.batchId)})
       attendanceQuery.push({ "userDetails.batchId": new Types.ObjectId(req.batchId)})
       leaveQuery.push({"userDetails.batchId": new Types.ObjectId(req.batchId)})
    }
    if (req?.date) {
      attendanceQuery.push({ 
        date: {
        $gte: new Date(new Date(req?.date).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(req?.date).setHours(23, 59, 59, 999)), // use 999 instead of 59
       },
        inTime: { $ne: null } 
      });
       let startOfDay = new Date(new Date(req.date).setHours(0, 0, 0, 0));
       let endOfDay = new Date(new Date(req.date).setHours(23, 59, 59, 999));
       orleave.push({
           leaveType: { $in: ["Casual", "Sick", "other"] },
           fromDate: { $lte: endOfDay },
           toDate: { $gte: startOfDay }
       },{
         leaveType: { $in: ["permission", "earlyPermission"] },
         permissionDate: { $gte: startOfDay, $lt: endOfDay }
       }
      )
    }
 

      // Final query
        let finalQuery = { $and: leaveQuery };
        if (orleave.length > 0) {
        finalQuery.$and.push({ $or: orleave });
        }
        let useFinalQuery = {
           $and: [
           ...finalQuery.$and,
          { status: "Approved" } ,
          {leaveType: { $in: ["Casual", "Sick", "other"] }} // case-sensitive, check DB field
                    ]
           };
    let studentCount = await userModel.find({ $and: studentQuery ,role:"user" })
    .countDocuments()
    .exec();

    let result = await attendanceModel.aggregate()
    .lookup({ from: 'users', localField: 'userId', foreignField: '_id',pipeline: [{ $match: { deleted: false ,role : "user",status : "active"} }] ,as: 'userDetails' })
    .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: false })
    .match({ $and: attendanceQuery })
    .exec();

    let leaveRequestCount = await leaveRequestModel.aggregate()
    .lookup({ from: 'users', localField: 'userId', foreignField: '_id',pipeline: [{ $match: { deleted: false } }] , as: 'userDetails' })
    .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: false })
    .match( finalQuery )
    .exec();
     let leaveRequestApproved= await leaveRequestModel.aggregate()
    .lookup({ from: 'users', localField: 'userId', foreignField: '_id',pipeline: [{ $match: { deleted: false } }] , as: 'userDetails' })
    .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: false })
    .match( useFinalQuery )
    .exec();
    studentCount = studentCount || 0;
    const presentCount = result.length || 0;
    const leaveCount = leaveRequestCount.length || 0;
    const leaveApproved = leaveRequestApproved.length || 0
    

    const denominator = studentCount > 0 ? studentCount : 1; 
  const attendanceRate = Math.floor((presentCount / denominator) * 100);


    const response = {
      studentCount,
      fetchCount: presentCount,
      leaveRequestCount: leaveCount,
      leaveApproved: leaveApproved,
      attendanceRate: attendanceRate + "%"
    };
        return { status: true, message: "Attendance fetched successfully", data: response };
    }catch ( err ){
       return { status : false , data: err.message ? err.message : err  }
  }
}

attendanceDal.getAllAttendanceByEmployeeId = async(req) => {
    try{
        let query = [{deleted:false}]
        let limit = req?.limit ? req?.limit :10 ;
        let offset = req?.offset ? req?.offset :0;
        let skip = limit * offset;

        if(req?.userId){
            query.push({userId : new Types.ObjectId(req.userId)})
        }
        let now = new Date();
        let startDate, endDate;

        if (req?.month) {
        // previous month
        let firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        let lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

        startDate = firstDayPrevMonth;
        endDate = lastDayPrevMonth;
        } else {
            // current month start → end of today
            let firstDayCurrMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            let endOfToday = new Date(now);
            endOfToday.setHours(23, 59, 59, 999);

            startDate = firstDayCurrMonth;
            endDate = endOfToday;
        }
        query.push({
            date: {
                $gte: startDate,
                $lte: endDate,
            },
        });
        let totalCount = await attendanceModel.find({ $and: query }).countDocuments().exec();
        let lateLoginCount = await attendanceModel.find({ $and: query, inLateLogin: true }).countDocuments().exec();
        let earlyLoginCount = await attendanceModel.find({ $and: query, isEarlyLogin: true }).countDocuments().exec();
        let totalPermissionTimePerMonth = await attendanceModel.aggregate()
        .match({$and:query})
        .lookup({
            from: "leaverequests",
            let: { 
                userId: "$userId", 
                date: "$date", 
                leaveRequestId: { $toObjectId: "$leaveRequestId" } // 👈 FIX
            },
            pipeline: [
                {
                $match: {
                    $expr: {
                    $and: [
                        { $eq: ["$userId", "$$userId"] },
                        { $eq: ["$deleted", false] },
                        { $eq: ["$status", "approved"] },
                        {
                        $or: [
                            { 
                            $and: [
                                { $lte: ["$fromDate", "$$date"] },
                                { $gte: ["$toDate", "$$date"] }
                            ]
                            },
                            { $eq: ["$permissionDate", "$$date"] },
                            { $eq: ["$_id", "$$leaveRequestId"] } // 👈 will now work
                        ]
                        }
                    ]
                    }
                }
                }
            ],
            as: "leaveRequestDetails"
        })
        .unwind({path:"$leaveRequestDetails",preserveNullAndEmptyArrays: true})
          .group({
         _id: "$userId",
          permissionTime: { $sum: "$permissionHours" }   // 👈 instead of leaveRequestDetails
         })
        .exec();
        let permissionTimePerMonth = totalPermissionTimePerMonth[0]?.permissionTime || 0;
        let finalValue = await time.formatHours(permissionTimePerMonth);
        let result = await attendanceModel.aggregate()
        .lookup({
            from: "users",
            localField: "userId",
            foreignField: "_id",
            pipeline:[{ $project: { _id: 1, name: 1, email: 1, mobileNo: 1 ,status:1,studentId:1,classStartIn : 1} }],
            as: "userDetails"
        })
        .unwind({path:"$userDetails",preserveNullAndEmptyArrays: true})
        .lookup({
            from: "leaverequests",
            let: { 
                userId: "$userId", 
                date: "$date", 
                leaveRequestId: { $toObjectId: "$leaveRequestId" } // 👈 FIX
            },
            pipeline: [
                {
                $match: {
                    $expr: {
                    $and: [
                        { $eq: ["$userId", "$$userId"] },
                        { $eq: ["$deleted", false] },
                        { $eq: ["$status", "approved"] },
                        {
                        $or: [
                            { 
                            $and: [
                                { $lte: ["$fromDate", "$$date"] },
                                { $gte: ["$toDate", "$$date"] }
                            ]
                            },
                            { $eq: ["$permissionDate", "$$date"] },
                            { $eq: ["$_id", "$$leaveRequestId"] } // 👈 will now work
                        ]
                        }
                    ]
                    }
                }
                }
            ],
            as: "leaveRequestDetails"
        })
        .unwind({path:"$leaveRequestDetails",preserveNullAndEmptyArrays: true})
      
        .addFields({
            lateLoginTime: {
                $cond: [
                { $ifNull: ["$inTime", false] },
                {
                    $let: {
                    vars: {
                        timeParts: { $split: ["$userDetails.classStartIn", " "] }, // ["10:00", "AM"]
                        hourMinute: {
                        $arrayElemAt: [{ $split: ["$userDetails.classStartIn", " "] }, 0] // "10:00"
                        },
                        period: {
                        $arrayElemAt: [{ $split: ["$userDetails.classStartIn", " "] }, 1] // "AM" / "PM"
                        }
                    },
                    in: {
                        $let: {
                        vars: {
                            shiftHour: {
                            $toInt: {
                                $arrayElemAt: [{ $split: ["$$hourMinute", ":"] }, 0] // "10"
                            }
                            },
                            shiftMinute: {
                            $toInt: {
                                $arrayElemAt: [{ $split: ["$$hourMinute", ":"] }, 1] // "00"
                            }
                            },
                            shiftPeriod: "$$period"
                        },
                        in: {
                            $let: {
                            vars: {
                                adjustedHour: {
                                $cond: [
                                    { $eq: ["$$shiftPeriod", "PM"] },
                                    {
                                    $cond: [
                                        { $ne: ["$$shiftHour", 12] },
                                        { $add: ["$$shiftHour", 12] },
                                        12
                                    ]
                                    },
                                    {
                                    $cond: [
                                        { $eq: ["$$shiftHour", 12] },
                                        0,
                                        "$$shiftHour"
                                    ]
                                    }
                                ]
                                },
                                adjustedMinute: "$$shiftMinute"
                            },
                            in: {
                                $let: {
                                vars: {
                                    defaultCheckTime: {
                                    $dateFromParts: {
                                        year: { $year: "$date" },
                                        month: { $month: "$date" },
                                        day: { $dayOfMonth: "$date" },
                                        hour: "$$adjustedHour",
                                        minute: "$$adjustedMinute"
                                    }
                                    }
                                },
                                in: {
                                    $cond: [
                                    { $gt: ["$inTime", "$$defaultCheckTime"] },
                                    {
                                        $round: [
                                        {
                                            $divide: [
                                            { $subtract: ["$inTime", "$$defaultCheckTime"] },
                                            1000 * 60 * 60
                                            ]
                                        },
                                        2
                                        ]
                                    },
                                    0
                                    ]
                                }
                                }
                            }
                            }
                        }
                        }
                    }
                    }
                },
                0
                ]
            }
            })

        .match({$and:query})
        .sort("-createdAt")
        .skip(parseInt(skip))
        .limit(parseInt(limit))
        .exec()
        // result = await Promise.all(
        //     result.map(async item => ({
        //         ...item,
        //         // fromatedLateLoginTime: await time.formatHours(item.lateLoginTime),
        //         // fromtedPermissionTime: await time.formatHours(
        //         // item.leaveRequestDetails?.permissionTime || 0
        //         ),
        //     }))
        // );
        let response = {
            lateLoginCount : lateLoginCount,
            totalPermissionTimePerMonth:finalValue,
            totalCount : totalCount,
            fetchCount : result.length,
            result : result,
        }
        if(result){
            return { status: true, message: "Attendance fetched successfully", data: response };
        }
        return { status: false, message: "No Attendance Found", data: result };
    }
    catch(err){
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}

attendanceDal.findAttendanceByUserIdAndCurrentDate = async(userId,date) => {
    try{
      
        let dateQuery = {
            date: {
                $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
                $lt: new Date(new Date(date).setHours(23, 59, 59, 999))
            }
        };
        let result = await attendanceModel.findOne({ userId : userId , ...dateQuery }).exec();
        if(result){
            return { status: true, message: "Attendance fetched successfully", data: result };
        }
        return { status: false, message: "No Attendance Found", data: result };
    }
    catch(err){
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}


attendanceDal.excelExport = async (req ,res) => {
     try {
    let query = [{ deleted: false }];
    if (req.role){
      query.push({ "userDetails.role" : req.role })
    }
    if (req.courseId){
       query.push({ "userDetails.courseId": new Types.ObjectId(req.courseId)})
    }
    if (req.batchId){
       query.push({ "userDetails.batchId": new Types.ObjectId(req.batchId)})
    }
    if ( req.userId ) {
      query.push({ userId: new Types.ObjectId(req.userId) })
    }
  
   if (req?.onLeave !== undefined) {
      let leaveValue = (req.onLeave === "true" || req.onLeave === true);
      query.push({ onLeave: leaveValue });
    }

    
    let now = new Date();
    let startDate, endDate;
    if (req?.month) {
      // previous month
      let firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      let lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

      startDate = firstDayPrevMonth;
      endDate = lastDayPrevMonth;
     } 
    else{
        // current month start → end of today
        let firstDayCurrMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        let endOfToday = new Date(now);
        endOfToday.setHours(23, 59, 59, 999);

        startDate = firstDayCurrMonth;
        endDate = endOfToday;
        }
    query.push({
        date: {
        $gte: startDate,
        $lte: endDate, },
    });
    
    if (req?.value) {
      query.push({
        "$or": [
          { "userDetails.name": { "$regex": req.value, "$options": "i" } },
          { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
          { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
        ]
      })
    }
     if (req?.date) {
      query.push({ 
        date: {
          $gte: new Date(new Date(req?.date).setHours(0, 0, 0, 0)),
          $lte: new Date(new Date(req?.date).setHours(23, 59, 59, 59)),
        },
      });
    }
    let totalCount = await attendanceModel.aggregate()
    .lookup({ from: 'users', localField: 'userId', foreignField: '_id', as: 'userDetails' })
    .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
    .lookup({ from: 'courses', localField: 'userDetails.courseId', foreignField: '_id', as: 'courseDetails' })
    .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
    .match({ $and: query })
    .exec()
    let result = await attendanceModel.aggregate()
   .lookup({ from: 'users', localField: 'userId', foreignField: '_id',pipeline: [{ $match: { deleted: false }}], as: 'userDetails' })
   .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
   .lookup({ from: 'courses', localField: 'userDetails.courseId', foreignField: '_id',pipeline: [{ $match: { deleted: false }}], as: 'courseDetails' })
   .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
   .lookup({ from: 'batches', localField: 'userDetails.batchId', foreignField: '_id', pipeline: [{ $match: { deleted: false }}],as: 'batchDetails' })
   .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true })
   .match({ $and: query })
   .project({
          _id: 1,
          userId: 1,
          date: 1,
          inTime: 1,
          outTime: 1,
          onLeave: 1,
          remarks: 1,
          status: 1,
          deleted: 1,
          inLateLogin: 1,
          onTime: 1,
          onPermission: 1,
          onEarlyPermission: 1,
          isLateLogin: 1,
          totalWorkHours: 1,
          permissionHours: 1,
          createdAt: 1,
          updatedAt: 1,
          "userDetails._id": 1,
          "userDetails.name": 1,
          "userDetails.email": 1,
          "userDetails.studentId": 1,
          "userDetails.mobileNo": 1,
          "userDetails.batchId": 1,
          "courseDetails._id": 1,
          "courseDetails.courseName": 1,
          "batchDetails._id": 1,
          "batchDetails.batchName": 1
   })
   .sort({createdAt:-1})
   .exec();
   let response = {
      totalCount :  totalCount.length ? totalCount .length : 0,
      fetchCount : result?.length ? result.length : 0,
      data: result
    }
   if (result.length) {
      return { status: true, data: response };
    }
     return { status: false , data: {}};
  }
  catch(err){
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}
attendanceDal.attendanceReport = async ( req, res)=>{
  try {
    let query = [{deleted : false},{ onLeave: false }]; 
  
    if(req.userId){
      query.push({userId:new Types.ObjectId(req.userId)})
    }

    let totalDays = 0 
    if (req?.fromDate && req?.toDate) {
        let from = new Date(new Date(req.fromDate).setHours(0, 0, 0, 0));
        let to = new Date(new Date(req.toDate).setHours(0, 0, 0, 0)); 
     query.push({
          date: { $gte: from, $lte: to }   
      });
      totalDays = await time.getWorkingDays (from, to);
       console.log(totalDays, "totalDays");
    }

    let result = await attendanceModel.find({$and : query})
      .populate({
        path: "userId",
        model: "User",   
        select: "name email mobileNo"
      }).exec();
      const presentDays = result.length;
      const attendanceRate =
      totalDays > 0 ? Math.floor((presentDays / totalDays) * 100) : 0;

      console.log(presentDays, totalDays, attendanceRate);

    let response = {
      presentDays,
      totalDays,
      attendanceRate: attendanceRate + "%",
    };

    // Always return success
    return { status: true, data: response };
  }catch(err){
    return { status: false, message: err.message ? err.message : err, data: {} };
  }
}

attendanceDal.findAllAttendanceByAdmin = async (req, res) => {
  try {

    let page = req?.page ? req.page : 0;
    let limit = req?.limit ? req.limit : 10;
    let skip = page * limit;

    let query = [{ deleted: false }];
    let userQuery = [{ deleted: false }, { role: "user" },{status : "active"}];

    if (req.role) {
      query.push({ "userDetails.role": req.role });
      userQuery.push({ role: req.role });
    }

    if (req.courseId) {
      query.push({ "userDetails.courseId": new Types.ObjectId(req.courseId) });
      userQuery.push({ courseId: new Types.ObjectId(req.courseId) });
    }
    if (req.batchId) {
      query.push({ "userDetails.batchId": new Types.ObjectId(req.batchId) });
      userQuery.push({ batchId: new Types.ObjectId(req.batchId) });
    }
    if (req.userId) {
      query.push({ userId: new Types.ObjectId(req.userId) });
      userQuery.push({ _id: new Types.ObjectId(req.userId) });
    }
    if (req.onLeave === "true" || req.onLeave === "false") {
      query.push({ onLeave: req.onLeave === "true" });
    }
    if (req?.value) {
      query.push({
        "$or": [
          { "userDetails.name": { "$regex": req.value, "$options": "i" } },
          { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
          { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
        ]
      });

      userQuery.push({
        "$or": [
          { "name": { "$regex": req.value, "$options": "i" } },
          { "mobileNo": { "$regex": req.value, "$options": "i" } },
          { "studentId": { "$regex": req.value, "$options": "i" } }
        ]
      });
    }

 if (req?.date) {
      query.push({ 
        date: {
          $gte: new Date(new Date(req?.date).setHours(0, 0, 0, 0)),
          $lte: new Date(new Date(req?.date).setHours(23, 59, 59, 59)),
        },
      });

      userQuery.push({
        date: {
          $gte: new Date(new Date(req?.date).setHours(0, 0, 0, 0)),
          $lte: new Date(new Date(req?.date).setHours(23, 59, 59, 59)),
        },
      });

    }
    console.log({ query });
    console.log({ userQuery });
    if (req.onLeave === "noLeave") {
        
      let filteredUserQuery = userQuery.filter(q => !q.date);
    let userMatch = { $and: filteredUserQuery };

      let usersWithoutAttendance = await userModel.aggregate()
        .lookup({ from: 'courses', localField: 'courseId', foreignField: '_id', as: 'courseDetails' })
        .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
        .lookup({ from: 'batches', localField: 'batchId', foreignField: '_id',
          pipeline: [{ $match: { deleted: false } }],
          as: 'batchDetails'
        })
        .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true })
        .match(userMatch)
        .exec();
        console.log({ usersWithoutAttendance })

      let targetDate = req.date ? new Date(req.date) : new Date();

      const startOfDay = moment(targetDate).tz("Asia/Kolkata").startOf("day").toDate();
      const endOfDay = moment(targetDate).tz("Asia/Kolkata").endOf("day").toDate();

      let noAttendanceList = [];

      for (let user of usersWithoutAttendance) {

        let attendanceExists = await attendanceModel.findOne({
          userId: user._id,
          deleted: false,
          date: { $gte: startOfDay, $lte: endOfDay }
        });

        if (!attendanceExists) { noAttendanceList.push(user)}
      }

      return {
        status: true,
        data: {
          totalCount: noAttendanceList.length,
          fetchCount: noAttendanceList.length,
          data: noAttendanceList
        }
      };
    }
    let totalCount = [];
    let result = [];

    if (req.onLeave === "true" || req.onLeave === "false") {

      totalCount = await attendanceModel.aggregate()
        .lookup({ from: 'users', localField: 'userId', foreignField: '_id', as: 'userDetails' })
        .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
        .lookup({ from: 'courses', localField: 'userDetails.courseId', foreignField: '_id', as: 'courseDetails' })
        .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
        .match({ $and: query })
        .exec();

      result = await attendanceModel.aggregate()
        .lookup({
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          pipeline: [{ $match: { deleted: false } }],
          as: 'userDetails'
        })
        .unwind({ path: '$userDetails', preserveNullAndEmptyArrays: true })
        .lookup({
          from: 'courses',
          localField: 'userDetails.courseId',
          foreignField: '_id',
          pipeline: [{ $match: { deleted: false } }],
          as: 'courseDetails'
        })
        .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true })
        .lookup({
          from: 'batches',
          localField: 'userDetails.batchId',
          foreignField: '_id',
          pipeline: [{ $match: { deleted: false } }],
          as: 'batchDetails'
        })
        .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true })
        .match({ $and: query })
        .project({
          _id: 1,
          userId: 1,
          date: 1,
          inTime: 1,
          outTime: 1,
          onLeave: 1,
          remarks: 1,
          status: 1,
          deleted: 1,
          inLateLogin: 1,
          onTime: 1,
          onPermission: 1,
          onEarlyPermission: 1,
          isLateLogin: 1,
          totalWorkHours: 1,
          permissionHours: 1,
          breakTime: 1,
          breakHours: 1,
          createdAt: 1,
          updatedAt: 1,
          "userDetails._id": 1,
          "userDetails.name": 1,
          "userDetails.email": 1,
          "userDetails.studentId": 1,
          "userDetails.mobileNo": 1,
          "userDetails.batchId": 1,
          "courseDetails._id": 1,
          "courseDetails.courseName": 1,
          "batchDetails._id": 1,
          "batchDetails.batchName": 1
        })
        .sort({ createdAt: -1 })
        .skip(parseInt(skip))
        .limit(parseInt(limit))
        .exec();
    }

    return { status: true,
      data: { totalCount: totalCount.length, fetchCount: result.length, data: result }
    };

  } catch (err) {
    return {status: false,data: err.message ? err.message : err };
  }
};

module.exports = attendanceDal;