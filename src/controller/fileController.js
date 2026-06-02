const fileDal = require ("../dal/fileDal")
const fileHelper = require ("../helper/fileHelper")
const fileController = new Object()
const appHelper = require ("../helper/helper")


fileController.uploadFile = async ( req ,res ) =>{
    try{
        
        const fileUpload  = await fileHelper.uploadDoc(req?.file)
         if (!fileUpload.status) {
             return appHelper.apiResponse(400, false, "Failed to upload file", {})
        }
        const payload ={
            imageURL  :  fileUpload?.data?.Location ? fileUpload.data.Location : "",
            name      :  req?.file?.originalname ? req.file.originalname :"",
            mimeType  :  req?.file?.mimeType ? req.file.mimeType :""
        }
        const result = await fileDal.uploadFile(payload)
        if(result) {
            return appHelper.apiResponse( 200 , true , "file Uploaded successfully" ,  result.data )
        }
            return appHelper.apiResponse( 200 , false , "file to upload the file" , {})
    }catch(error){
        return appHelper.apiResponse( 500 , false , error ? message : error ? message : " Internal server error ")
    }
}
    
module.exports = fileController