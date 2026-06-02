const tokenHelper = new Object()
const jwt = require ("jsonwebtoken")
const secretKey = " aloSchool"


tokenHelper.generateAccessToken = (userid,mobile,role) => {
       try{
         const expiresIn = role === "admin" ? "1h" : "10m";
          const accessToken = jwt.sign({ userId: userid, mobile: mobile, role: role }, secretKey, { expiresIn });
          return accessToken;
       }catch (err){
        console.error("JWT verify failed:", err.message); 
        return null
       }
  }

tokenHelper.verifyToken = (token) => {
    try {
      const decoded = jwt.verify(token, secretKey);
      return decoded;
    } catch (error) {
      console.error("JWT verify failed:", error.message); 
      return null
    }
  }

  module.exports = tokenHelper