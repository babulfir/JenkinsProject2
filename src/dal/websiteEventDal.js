const websiteEventModel = require("../model/websiteEventModel");
const websiteEventDal = new Object();

websiteEventDal.createAloEvent = async (data) => {
    try {
        let aloEvent = new websiteEventModel(data);
        let result = await aloEvent.save();
       if (result) {
      return { status: true, data: result };
    }
    return { status: false, data: result }
    }
    catch (err){
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}

websiteEventDal.getAllAloEvent = async (req) => {
    try {
        let query = [{ deleted: false }];

        // let limit = req?.limit ? parseInt(req.limit) : 10;
        // let offset = req?.offset ? parseInt(req.offset) : 0;
        // let skip = limit * offset;
        // let sort = req?.sort ? req.sort : { createdAt: -1 };

        if (req?.aloEventId) {
            query.push({ _id: new Types.ObjectId(req.aloEventId) });
        }
        if (req?.value) {
            query.push({
            "$or": [
            { "eventName": { "$regex": req.value, "$options": "i" }},
            ]})
        }
        // total count
        let totalCount = await websiteEventModel.find({ $and: query }).countDocuments().exec();

        let result = await websiteEventModel.aggregate()
            .match({ $and: query })
            .sort({ eventDate: -1 }) 
            .exec();

        let response = {
            totalCount: totalCount,
            fetchCount: result.length,
            data: result,
        };

        if (result.length) {
            return { status: true, message: "AloEvent fetched successfully", data: response };
        }
        return { status: false, message: "No AloEvent Found", data: response };
    }
    catch (err) {
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
};

websiteEventDal.updateByAloEventId = async (id, payload) => {
    try {
        let result = await websiteEventModel.findOneAndUpdate({ _id: id }, payload, { new: true }).exec();
        console.log("resultDal", result)
        if (result) {
            return { status: true, message: "AloEvent Updated Successfully", data: result };
        }
        return { status: false, message: "AloEvent Not Updated", data: result };
    }
    catch (err) {
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}
websiteEventDal.deleteByAloEventId = async (id) => {
    try {
        let result = await websiteEventModel.findOneAndUpdate({ _id: id }, { deleted: true }, { new: true }).exec();
        if (result) {
            return { status: true, message: "AloEvent deleted successfully", data: result };
        }
        return { status: false, message: "No AloEvent Found", data: result };
    }
    catch (err) {
        return { status: false, message: err.message ? err.message : err, data: {} };
    }
}



module.exports = websiteEventDal