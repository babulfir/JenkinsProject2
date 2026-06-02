const AWS = require ('aws-sdk')
require('aws-sdk/lib/maintenance_mode_message').suppress = true;
const fs = require ('fs')

let s3Data = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID ? process.env.AWS_ACCESS_KEY_ID : "",
  secretAccessKey: process.env.AWS_SECRET_KEY ? process.env.AWS_SECRET_KEY :  "",
  region: process.env.AWS_REGION ? process.env.AWS_REGION : "",
});

module.exports = {
    uploadDoc : async ( file ) =>{
        try{
            const fileContent = fs.readFileSync(file.path);
            const params = {
                  Bucket : process?.env?.AWS_BUCKET_NAME ? process.env.AWS_BUCKET_NAME :"",
                  ContentType : file.mimetype,
                  Key: file.originalname,
                  Body : fileContent,
                  gzip : true, 
            }
            // To uplaod file inte the s3 bucket
           try{
            let result = await s3Data.upload(params).promise();
            fs.unlinkSync(file.path);
            if ( result ) {
                 return { status : true , code : 200 , message :"File Uploaded Successfully" , data : result}
            }
                 return { status : false , code : 400 , message :"Failed to upload" , data : {}}
           }
           catch(err){
                console.log("error : ",err)
           }
        }   catch(err){
                 return { status : false , code : 500 , message :"Failed to upload" , data : err.message ? err.message : " Internal server error"}
        }
    }
}

