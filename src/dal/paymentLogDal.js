const paymentLogDal = new Object()
const paymentLogModel = require("../model/paymentLog")


paymentLogDal.addPaymentLog = async ( data ) => {
    try {
        let payload = new paymentLogModel(data);
        let result = await payload.save();
        if (result) {
            return { status: true, data: result };
        }
        return { status: false, data: result };
    } catch (err) {
        return { status: false, data: err.message ? err.message : err };
    }
}


module.exports = paymentLogDal