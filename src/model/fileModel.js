const mongoose = require ('mongoose')

const fileSchema =  new mongoose.Schema ({
     imageURL : { type : String , default : null  },
     name :{ type : String , default : null },
     mimeType : { type : String , default : null} ,
     deleted : { type : Boolean , default : false  }
} , { timestamps: true })

module.exports = mongoose.model (" file " , fileSchema)

