const  subjectDal = new Object();
const subjectModel = require ("../model/subjectModel")
const { Types } = require("mongoose");

subjectDal.addSubject = async ( data ) =>{
    try {
        let payload = new subjectModel(data);
        let result = await payload.save();
        if (result) {
            return { status: true, data: result };
        }
        return { status: false, data: result }

    }catch (error) {
        return { status: false, data: error.message ? error.message : error }
    }
}

subjectDal.getSubject = async (req) => {
    try {
        let query = [{ deleted: false }]
        if(req?.courseId){
            query.push({courseId:new Types.ObjectId(req?.courseId)})
        }
        if(req?.batchId){
            query.push({batchId:new Types.ObjectId(req?.batchId)})
        }
        if(req?.exam){
            query.push({exam:req?.exam})
        }
        let result = await subjectModel
        .aggregate()
        .lookup({
            from : "courses",
            localField : "courseId",
            foreignField : "_id",
            pipeline : [
                { $match : { deleted : false } },
                { $project : { _id : 1 , courseName : 1 } }
            ],
            as : "courseData"
            })
            .unwind({ path: "$courseData", preserveNullAndEmptyArrays: true })
            .lookup({
            from : "batches",
            localField : "batchId",
            foreignField : "_id",
            pipeline : [
                { $match : { deleted : false } },
                { $project : { _id : 1 , batchName : 1 } }
            ],
            as : "batchData"
            })
        .unwind({ path: "$batchData", preserveNullAndEmptyArrays: true })
        .match({ $and: query })
        .exec();
        if (result) {
            return { status: true, data: result };
        }
        return { status: false, data: {} }

    } catch (error) {
        return { status: false, data: error.message ? error.message : error }
    }
}


subjectDal.updateSubject = async (id, data) => {
    try {
        let result = await subjectModel.findByIdAndUpdate(id, data, { new: true }).exec();
        if (result) {
            return { status: true, data: result };
        }
        return { status: false, data: result }
    } catch (error) {
        return { status: false, data: error.message ? error.message : error }
    }
}


module.exports = subjectDal