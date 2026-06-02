const performanceDal = require ("../dal/performanceDal")
const appHelper = require ("../helper/helper")
const excelExport = require ("../helper/excelGenerator")
const performanceController = new Object()

performanceController.createPerformance = async (req) => {
    try{
        let body = req?.body ? req.body : {}
        let result = await performanceDal.addPerformance(body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Mark created successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to create student Mark',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

performanceController.getPerformance = async (req) =>{
    try {
        let result = await performanceDal.getPerformance(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Mark get successfully", result.data)
        }
        return appHelper.apiResponse(200, false, 'Failed to get Mark',{})

    }catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}
performanceController.updatePerformance = async (req) => {
    try{
        let body = req?.body ? req.body : {}
          const id = req.params.id;   
        let result = await performanceDal.updatePerformance(id,body)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Mark updated successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to update student Mark',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

performanceController.deletePerformance = async (req) => {
    try{
        const id = req.params.id;
        let result = await performanceDal.deletePerformance(id)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Mark deleted successfully", result.data)
        }
        return appHelper.apiResponse(400, false, 'Failed to delete student Mark',{})
    } catch (err){
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}

performanceController.dashboardperformance = async(req,res) =>{
    try{
        let result = await performanceDal.dashboardperformance(req?.query)
        if (result.status) {
            return appHelper.apiResponse(200, true, "student Mark get successfully", result.data)
        }
        return appHelper.apiResponse(200, false, 'Failed to get Mark',{})
    }catch (err) {
        return appHelper.apiResponse(500, false, err?.message ? err.message : 'Internal Server Error')
    }
}


performanceController.excelExport = async ( req , res ) =>{
  try{
      const result = await performanceDal.excelExport (req?.query)
      console.log(result,"result")
      if( result.status){
        let excelData = await excelExport.performanceExcelExport(result.data)
        return appHelper.apiResponse ( 200 , true , "excel Generated successfully" , excelData )
      }
       return appHelper.apiResponse ( 200 , false , "Failed to fetch the data" )
  }catch(err){
     return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
  }
}

module.exports = performanceController