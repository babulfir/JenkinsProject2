const paymentLogDal = require("../dal/paymentLogDal")
const appHelper = require("../helper/helper")   
const paymentLogController = new Object()


paymentLogController.addPayment = async ( req , res )=>{
    try {
        let result = await paymentLogDal.addPaymentLog( req.body )
        if ( result ) {
            return appHelper.apiResponse ( 200 , true , "Payment added successfully" , result.data )
        }
        return appHelper.apiResponse ( 200 , false , "Failed to add payment" , result.data )
    }catch(error){
        return appHelper.apiResponse ( 500 , false , err.message ? err.message : "Internal server error")
    }
}
module.exports = paymentLogController