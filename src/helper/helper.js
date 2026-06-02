module.exports = {
    apiResponse : ( resStatusCode = 200 , resStatus = true  , resMessageKey = "" , resData = {})=>{
        return {
            code : resStatusCode ,
            status : resStatus ,
            message : resMessageKey ,
            data : resData
        }
    },
   


    randomString : async (length) =>{
        let result = '';
        let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let charactersLength = characters.length;
        for (let i = 0 ; i < length ; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength))
        }
        return result;
    },
    
    generateStudentId : ( length ) =>{
        let studentId = "alosodt" + " "
        for( let i = 0 ; i < length ; i++){
            studentId += Math.floor(Math.random() * 10)
        }
        return studentId
    },

     receiptId : ( length ) => {
       let receiptId = "#" + "" 
       for ( let i = 0 ; i < length ; i++){
        receiptId += Math.floor(Math.random() * 10)
       }
       return receiptId
     }
};



