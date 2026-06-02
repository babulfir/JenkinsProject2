const batchController = new Object()
const appHelper = require ("../helper/helper")
const batchDal = require("../dal/batchDal"); 


batchController.createBatch = async ( req ,res ) =>{
    try{
        let body = req?.body ? req.body : {};
        const  result = await batchDal.createBatch(body);
        if ( result ){
            return appHelper.apiResponse (200 , true , "the batch created successfully" , result.data)
        }
            return appHelper.apiResponse (200 , false , "failed to  create batch " , {})
    }catch (err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

batchController.findBatch = async ( req ,res ) =>{
    try{
        const  result = await batchDal.findBatch(req?.query);
        if ( result ){
            return appHelper.apiResponse (200 , true , "All details fetched  successfully" , result.data)
        }
            return appHelper.apiResponse (200 , false , "failed to  fetch batch " , {})
    }catch (err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
batchController.updateBatch = async ( req ,res ) =>{
    try{
        let body = req?.body ? req.body : {};
        const batchId = req.params.id
        const  result = await batchDal.updateBatch(batchId,body);
        if ( result ){
            return appHelper.apiResponse (200 , true , "the batch updated successfully" , result.data)
        }
            return appHelper.apiResponse (200 , false , "failed to  update batch " , {})
    }catch (err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

batchController.filterBatch= async ( req ,res ) =>{
    try{
        const  result = await batchDal.filterBatch(req?.query);
        if ( result ){
            return appHelper.apiResponse (200 , true , "All details fetched  successfully" , result.data)
        }
            return appHelper.apiResponse (200 , false , "failed to  fetch batch " , {})
    }catch (err){
         return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}

module.exports = batchController