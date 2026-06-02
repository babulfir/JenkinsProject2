const userModel = require("../model/userModel");
const { Types } = require("mongoose");
const  userDal = new Object()


userDal.registerUser = async (data)=>{
    try {
    let payload = new userModel(data);
    let result = await payload.save();
    if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result };

    }catch(err){
        return { status: false, data: err.message ? err.message : err };
    }
}

userDal.validateMobile = async (data) => {
    try {
        let query = [{ deleted: false }];
        if (data?.mobileNo) {
            query.push({ mobileNo: data?.mobileNo });
        }
        if (data?._id) {
            query.push({ _id: { $ne: data?._id } });
        }
        let result = await userModel.find({ $and: query }).exec();
        if (!result?.length) {
            return { status: false, data: {} };
        } else {
            return { status: true, data: result[0] };
        }
    } catch (err) {
        return { status: false, data: err.message ? err.message : err };
    }
};

userDal.validateEmail = async (data) => {
  try {
    let query = [{ deleted: false }];
    if (data?.email) {
      query.push({ email: data?.email });
    }
    if (data?.role) {
      query.push({ role: data?.role });
    }
    if (data?.name) {
      query.push({ name: data?.name });
    }
    if (data?._id) {
      query.push({ _id: { $ne: data?._id } });
    }
    if (data?.otp) {
      query.push({ otp: data?.otp });
    }
    let result = await userModel.find({ $and: query }).exec();
    if (!result?.length) {
      return { status: false, data: {} };
    } else {
      return { status: true, data: result[0] };
    }
  } catch (err) {
    return { status: false, data: err.message ? err.message : err };
  }
};

userDal.existingStudentId = async (studentId) =>{
  try {
      let result = await userModel.find({studentId}) 
      if ( result ){
          return { status : true , data : result }
      }
          return { status : false , data : {} }
  } catch (err){
       return { status : false , data : err.message ? err.message : err}
  }
}

userDal.fetchallUser = async ( req , res )=>{
  try{
      let query = [{ deleted : false ,role:"user"}]
      let sort = req?.query?.sort ? req.query.sort :"-createdAt"
      let limit = req.query.limit ? req.query.limit : 10
      let offset = req.query.offset ? req.query.offset : 0
      let skip = limit * offset
      if(req?.query.id){
        query.push({_id:new Types.ObjectId(req.query.id)})
      }
      if(req.query.role){
        query.push({role:req.query.role})
      }
      if(req.query.status){
        query.push({status:req.query.status})
      }
       if (req?.query?.batchName) {
            query.push({ "batchDetails.batchName": req.query.batchName });       
      }
      if(req.query.courseName){
        query.push({"courseDetails.courseName":req.query.courseName})
      }
      if (req?.query?.batchId) {
            query.push({ "batchDetails._id": new Types.ObjectId(req.query.batchId )});
      }
      if (req?.query?.courseId) {
            query.push({"courseDetails._id": new Types.ObjectId(req.query.courseId) });
      }
      if(req?.query?.inStatus){
        query.push({inStatus:req?.query?.inStatus})
      }
      if (req?.query?.studentId){
         query.push({studentId:req?.query?.studentId})
      }
      if (req?.query?.value) {
       query.push({
        "$or": [
          { "name": { "$regex": req.query.value, "$options": "i" } },
          { "email": { "$regex": req.query.value, "$options": "i" } },
          { "mobileNo": { "$regex": req.query.value, "$options": "i" } },
          { "studentId": { "$regex": req.query.value, "$options": "i" } },
          ]
        })
      }
      let totalCount = await userModel.aggregate()
      .lookup({from:'courses',localField:'courseId',foreignField:'_id', as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'batches',localField:'batchId',foreignField:'_id', as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .match ( { $and : query })
      .exec()
      let result = await userModel.aggregate()
      .lookup({from:'courses',localField:'courseId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'batches',localField:'batchId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'feebalances',localField:'_id',foreignField:'userId',pipeline: [{ $match: { deleted: false }}],as:'feebalance'})
      .match ( { $and : query })
      .sort (sort)
      .skip (parseInt (skip))
      .limit (parseInt (limit))
      .exec()

      let response = {
        totalCount : totalCount.length ? totalCount .length : 0,
        fetchCount : result . length ? result .length : 0,
        data : result
      }
    if ( result ) {
           return { status : true , code : 200 , message : " Data fetched successfully" , data: response}
    }
           return { status : false , code : 200 , message : " Failed to fetch the Data" , data: {}}
  }catch(err){
    return { status: false, data: err.message ? err.message : err };
  }
}

userDal.fetchUserById = async ( id ) =>{
  try{
     let result = await userModel.find({ _id:id}).exec()
     if(result){
       return { status : true , data : result[0]}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}

userDal.fetchUserByIdAndUpdate = async ( id  , data) =>{
  try{
     let result = await userModel.findByIdAndUpdate ( {_id : id } , data , { new : true}) .exec()
     if(result){
       return { status : true , data : result}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}

userDal.fetchUserByIdAndDelete = async ( id ) =>{
  try{
     const payload ={
            deleted : true 
     }
     let result = await userModel.findByIdAndUpdate( {_id : id } ,  payload , { new : true}) .exec()
     if(result){
       return { status : true , data : result}
     }
       return { status : false , data : {}}
  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}

userDal.countOfStudent = async ( req , res )=>{
  try {
    let query = [{ deleted: false, role: "user" }];
    let activeQuery = [{ deleted: false, status: "active", role: "user" }];

   let result = await userModel.aggregate()
  .match({ $and: query })
  .facet({
        userDetails: [
          {
            $project: {
              profileURL: 1,
              name: 1,
            }
          }
        ],
        counts: [
          {
            $group: {
              _id: null,
              totalStudents: { $sum: 1 },
              activeStudents: {
                $sum: {
                  $cond: [
                    { 
                      $and: [
                        { $eq: ["$status", "active"] },
                        { $eq: ["$inStatus", "ongoing"] }
                      ] 
                    },
                    1,
                    0
                  ]
                }
              }
            }
          }
        ]
      })
  .project({
    userDetails: 1,
    totalStudents: { $arrayElemAt: ["$counts.totalStudents", 0] },
    activeStudents: { $arrayElemAt: ["$counts.activeStudents", 0] }
  })
  .exec();


    if ( result ) {
      return { status : true , data : result}
    }
    return { status : false , data : {}}

  }catch (err){
    return { status: false, data: err.message ? err.message : err };
  }
}

userDal.excelgenerate = async ( req , res )=>{
  try{
      let query = [{ deleted : false , role : "user"}];
      let sort = req?.query?.sort ? req.query.sort :"-createdAt"
      if(req?.query.id){
        query.push({_id:new Types.ObjectId(req.query.id)})
      }
      if(req.query.role){
        query.push({role:req.query.role})
      }
      if(req.query.status){
        query.push({status:req.query.status})
      }
       if (req?.query?.batchName) {
            query.push({ "batchDetails.batchName": req.query.batchName });       
      }
      if(req.query.courseName){
        query.push({"courseDetails.courseName":req.query.courseName})
      }
      if (req?.query?.batchId) {
            query.push({ "batchDetails._id": new Types.ObjectId(req.query.batchId )});
      }
      if (req?.query?.courseId) {
            query.push({"courseDetails._id": new Types.ObjectId(req.query.courseId) });
      }
      if(req?.query?.inStatus){
        query.push({inStatus:req?.query?.inStatus})
      }
      if (req?.query?.studentId){
         query.push({studentId:req?.query?.studentId})
      }
      if (req?.query?.value) {
       query.push({
        "$or": [
          { "name": { "$regex": req.query.value, "$options": "i" } },
          { "email": { "$regex": req.query.value, "$options": "i" } },
          { "mobileNo": { "$regex": req.query.value, "$options": "i" } },
          { "studentId": { "$regex": req.query.value, "$options": "i" } },
          ]
        })
      }
      let totalCount = await userModel.aggregate()
      .lookup({from:'courses',localField:'courseId',foreignField:'_id', as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'batches',localField:'batchId',foreignField:'_id', as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .match ( { $and : query })
      .exec()
      let result = await userModel.aggregate()
      .lookup({from:'courses',localField:'courseId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'courseDetails'})
      .unwind({ path: '$courseDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'batches',localField:'batchId',foreignField:'_id',pipeline: [{ $match: { deleted: false }}],as:'batchDetails'})
      .unwind({ path: '$batchDetails', preserveNullAndEmptyArrays: true})
      .lookup({from:'feebalances',localField:'_id',foreignField:'userId',pipeline: [{ $match: { deleted: false }}],as:'feebalance'})
      .match ( { $and : query })
      .sort (sort)
      .exec()
      let response = {
        totalCount : totalCount.length ? totalCount .length : 0,
        fetchCount : result . length ? result .length : 0,
        data : result
      }

    if ( result ) {
      return { status : true , code : 200 , message : " Data fetched successfully" , data: response}
         }
     return { status : false , code : 200 , message : " Failed to fetch the Data" , data: {}}

  }catch(err){
     return { status: false, data: err.message ? err.message : err };
  }
}
userDal.fetchdata = async (req ,res ) =>{
  try {
    let query = { deleted : false , role : "user"}
    let user = await userModel.find(query)
    .select({
      email:1,
      password:1
    })
    .lean()
    console.log(user)
    if(user && user.length > 0){
      return { status : true , data : user}
    }
    return { status : false , data : {}}
  }catch(err){
    return { status: false, data: err.message ? err.message : err };
  }
}
module.exports = userDal
