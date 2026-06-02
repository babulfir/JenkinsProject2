const leaveRequestModel = require ("../model/leaveRequestModel")
const leaveRequestDal =  new Object ()
const { Types } = require("mongoose");


leaveRequestDal.createLeave = async ( data )=>{
  try {
    let payload = new leaveRequestModel( data );
    let result = await payload.save()
    if ( result ){
       return { status : true ,  data : result }
    }
       return { status : false , data: {}}
  } catch ( err ){
     return { status: false, data: err.message ? err.message : err };
  }
}
leaveRequestDal.existpermission = async (userId, permissionDate) => {
  try {
    const startDay = new Date(permissionDate + 'T00:00:00.000Z');
    const endDay = new Date(startDay);
    endDay.setUTCDate(endDay.getUTCDate() + 1);

    const result = await leaveRequestModel.findOne({
      deleted: false,
      userId: new Types.ObjectId(userId),
      leaveType: "permission",
      status: "Approved",
      permissionDate: { $gte: startDay, $lt: endDay }
    });

    if (result) {
      return { status: true, message: "Permission already exists for this date", data: result };
    }

    return { status: false, data: {} };
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};


leaveRequestDal.findById = async ( id )=>{
  try {
    let result = await leaveRequestModel.findById({_id :id}).exec()
    if ( result ){
      return { status : true ,  data : result }
    }
       return { status : false , data: {}}
  }catch ( err ){
    return { status: false, data: err.message ? err.message : err };
  }
}

leaveRequestDal.findAll = async(req)=>{
    try{
        // let query =[{deleted:false}]
        let sort = req?.sort ? req?.sort : {createdAt: -1}
        let limit = req?.limit ? req?.limit :10 ;
        let offset = req?.offset ? req?.offset :0;
        let skip = limit * offset;
        let andConditions = [{ deleted: false }]; // always required
        let orConditions = [];

        // Employee filter
        if (req?.userId) {
        andConditions.push({ userId: new Types.ObjectId(req.userId) });
        }
        if(req?._id){
          andConditions.push({ _id: new Types.ObjectId(req._id) });
        }
        if(req.leaveType){
          andConditions.push({ leaveType: req.leaveType });
        }
        // Status filter
        if (req.status) {
        andConditions.push({ status: req.status });
        }
        if (req.courseId) {
         andConditions.push({ "userDetails.courseId": new Types.ObjectId(req.courseId) });
        }
        if (req.batchId) {
         andConditions.push({ "userDetails.batchId": new Types.ObjectId(req.batchId) });
        }
        if (req.value) {
          andConditions.push({
            "$or": [
              { "userDetails.name": { "$regex": req.value, "$options": "i" } },
              { "userDetails.email": { "$regex": req.value, "$options": "i" } },
              { "userDetails.mobileNo": { "$regex": req.value, "$options": "i" } },
              { "userDetails.studentId": { "$regex": req.value, "$options": "i" } }
            ]
          })
        }
          // // --- Default to current week if no date filters are provided ---
          // let fromDate = req.fromDate;
          // let toDate = req.toDate;
          // let singleDate = req.date;

          // if (!fromDate && !toDate && !singleDate) {
          //     const today = new Date();
          //     const firstDayOfWeek = new Date(today);
          //     const lastDayOfWeek = new Date(today);

          //     // Assuming week starts on Monday
          //     const day = today.getDay(); // Sunday=0, Monday=1
          //     const diffToMonday = (day === 0 ? -6 : 1) - day;

          //     firstDayOfWeek.setDate(today.getDate() + diffToMonday);
          //     firstDayOfWeek.setHours(0, 0, 0, 0);

          //     lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);
          //     lastDayOfWeek.setHours(23, 59, 59, 999);

          //     fromDate = firstDayOfWeek;
          //     toDate = lastDayOfWeek;
          // }
        if (req.date) {
          let startOfDay = new Date(new Date(req.date).setHours(0, 0, 0, 0));
          let endOfDay = new Date(new Date(req.date).setHours(23, 59, 59, 999));

            orConditions.push(
            {
              leaveType: { $in: ["Casual", "Sick", "other"] },
              fromDate: { $lte: endOfDay },
              toDate: { $gte: startOfDay }
            },
            {
              leaveType: { $in: ["permission", "earlyPermission"] },
              permissionDate: { $gte: startOfDay, $lt: endOfDay }
            }
          );
        }


        // Final query
        let finalQuery = { $and: andConditions };
        if (orConditions.length > 0) {
        finalQuery.$and.push({ $or: orConditions });
        }
        let totalCount = await leaveRequestModel.aggregate()
        .lookup({
            from: "users",
            localField: "userId",
            foreignField: "_id",
            pipeline: [
            { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
            ],
            as: "userDetails"
        })
        .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
        .match(finalQuery)
        .exec()
        let result = await leaveRequestModel.aggregate()
        .lookup({
            from: "users",
            localField: "userId",
            foreignField: "_id",
            pipeline: [
            { $match: { deleted: false }},
            { $project: { _id: 1, name: 1,email: 1, mobileNo: 1, status: 1, profileURL: 1 ,studentId:1,courseId:1,batchId:1} }
            ],
            as: "userDetails"
        })
        .unwind({ path: "$userDetails", preserveNullAndEmptyArrays: true })
        .lookup({
            from: "users",
            localField: "approverId",
            foreignField: "_id",
            pipeline: [
            { $match: { deleted: false} },
            { $project: { _id: 1, name: 1, email: 1, mobileNo: 1, status: 1 ,profileURL: 1 } }
            ],
            as: "approvedBy"
        })
        .unwind({ path: "$approvedBy", preserveNullAndEmptyArrays: true })
        .match(finalQuery)
        .sort({ createdAt: -1 })
        .skip(parseInt(skip))
        .limit(parseInt(limit))
        .project({
            _id: 1,
            userId: 1,
            studentId: 1,
            leaveType: 1,
            isEarlyPermission: 1,
            permissionTime: 1,
            permissionDate: 1,
            date: 1,
            startTime: 1,
            endTime: 1,
            fromDate: 1,
            toDate: 1,
            discription : 1,
            deleted: 1,
            noOfDays: 1,
            status: 1,
            approverId: 1,
            approvedReason: 1,
            createdAt: 1,
            updatedAt: 1,
            userDetails: 1,
            approvedBy: 1,
            isPermission : 1
        })
        .exec();
        let response = {
            totalCount : totalCount.length,
            fetchCount : result.length,
            result : result,
        }
        if(result){
            return { status: true, message: "Leave Request fetched successfully",data: response }
        }
        return { status: false,message: "No Leave Request Found", data: result }
    }
    catch(error){
        return { status: false, message: "Internal Server Error", data: error }
    }
}

leaveRequestDal.fetchUserByIdAndUpdate = async ( id  , data) =>{
  try{
     let result = await leaveRequestModel.findByIdAndUpdate ( {_id : id } , data , { new : true}) .exec()
     if(result){
       return { status : true , data : result}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}

leaveRequestDal.fetchUserByIdAndDelete = async ( id ) =>{
  try{
     const payload ={
            deleted : true 
     }
     let result = await leaveRequestModel.findByIdAndUpdate( {_id : id } ,  payload , { new : true}) .exec()
     if(result){
       return { status : true , data : result[0]}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}

leaveRequestDal.totalLeaveInPresentMonth = async (userId) => {
  try {
    const today = new Date();

    // Current month start & end
    const startOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Previous month start & end
    const startOfPrevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Current year start & end
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const endOfYear = new Date(today.getFullYear(), 11, 31);

    // Fetch approved leaves by type
    let leaveData = await leaveRequestModel.find({
      userId,
      deleted: false,
      status: "Approved"
    }).exec();

    let casualLeaveData = await leaveRequestModel.find({
      userId,
      deleted: false,
      status: "Approved",
      leaveType: "Casual"
    }).exec();

    let sickLeaveData = await leaveRequestModel.find({
      userId,
      deleted: false,
      status: "Approved",
      leaveType: "Sick"   
    }).exec();

    if (!leaveData || leaveData.length === 0) {
      return { status: false, message: "No Leave Request Found", data: {} };
    }

    // Helper: calculate overlapping days between two ranges
    const calculateOverlapDays = (rangeStart, rangeEnd, leaveStart, leaveEnd) => {
      let overlapStart = leaveStart > rangeStart ? leaveStart : rangeStart;
      let overlapEnd = leaveEnd < rangeEnd ? leaveEnd : rangeEnd;
      if (overlapStart > overlapEnd) return 0;
      return Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24)) + 1;
    };

    // Generic counter
    const countLeaves = (leaves, start, end) => {
      return leaves.reduce((sum, leave) => {
        let leaveStart = new Date(leave.fromDate);
        let leaveEnd = new Date(leave.toDate);
        return sum + calculateOverlapDays(start, end, leaveStart, leaveEnd);
      }, 0);
    };

    return {
      status: true,
      message: "Leave calculation successful",
      data: {
        total: {
          currentMonth: countLeaves(leaveData, startOfCurrentMonth, endOfCurrentMonth),
          prevMonth: countLeaves(leaveData, startOfPrevMonth, endOfPrevMonth),
          currentYear: countLeaves(leaveData, startOfYear, endOfYear)
        },
        casual: {
          currentMonth: countLeaves(casualLeaveData, startOfCurrentMonth, endOfCurrentMonth),
          prevMonth: countLeaves(casualLeaveData, startOfPrevMonth, endOfPrevMonth),
          currentYear: countLeaves(casualLeaveData, startOfYear, endOfYear)
        },
        sick: {
          currentMonth: countLeaves(sickLeaveData, startOfCurrentMonth, endOfCurrentMonth),
          prevMonth: countLeaves(sickLeaveData, startOfPrevMonth, endOfPrevMonth),
          currentYear: countLeaves(sickLeaveData, startOfYear, endOfYear)
        },
      }
    };

  } catch (err) {
    return { status: false, message: err.message, data: {} };
  }
};

leaveRequestDal.checkCasualLeaveInMonth = async (userId, fromDate) => {
    try {
        // Normalize startDate to first day of the month
        const startOfMonth = new Date(fromDate);
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        // End of that month
        const endOfMonth = new Date(startOfMonth);
        endOfMonth.setMonth(endOfMonth.getMonth() + 1);
        endOfMonth.setDate(0);
        endOfMonth.setHours(23, 59, 59, 999);

        // Check if casual leave already exists in this month
        const existingCasualLeave = await leaveRequestModel.findOne({
            userId: new Types.ObjectId(userId),
            leaveType: "Casual",
            fromDate: { $gte: startOfMonth, $lte: endOfMonth },
            status: "Approved",
            deleted: false
        });

        if (existingCasualLeave) {
            return { status: true, data: existingCasualLeave }; //  means leave exists
        }
        return { status: false, data: {} }; // means leave does NOT exist
    } catch (err) {
        return { status: false, message: err.message || err, data: {} };
    }
};

leaveRequestDal.checkLeave  = async (req,res)=>{
  try {
      
  }catch (err) {
    return { status: false, message: err.message || err, data: {} };
  }
}

module.exports = leaveRequestDal 


