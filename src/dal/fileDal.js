const fileModel = require ("../model/fileModel")
const fileDal = new Object ()

fileDal.uploadFile = async ( data ) =>{
    try{
      const file = new fileModel(data)
      const result = await file.save()
      if( result ){
           return { status : true , data : result}
      }
           return { status : false , data : {} }
    }catch(err){
           return { status : false , data : err.message ? err.message : err}
    }
}

module.exports = fileDal 