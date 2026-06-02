const jwt= require ("jsonwebtoken")
const userDal = require ("../dal/userDal")
const url = require ("url")
const tokenHelper = require ("../helper/tokenHelper")


const authMiddleware = async ( req, res , next ) =>{
            return next ()
            
  
    try {
        const pathname = url.parse(req.originalUrl).pathname ;
        
        if (pathname == '/api/user/login' && req.method === 'POST' ||
            pathname == '/api/aloEnroll/send' && req.method === 'POST' ||
            pathname == '/api/student/send' && req.method === 'POST' || 
            pathname =='/api/video' && req.method === 'GET' ||
            pathname =='/api/file/upload' && req.method === 'POST'   ||
            pathname =='/api/alumni' && req.method === 'GET' ||
            pathname =='/api/eventWebsite' && req.method === 'GET' ||
            pathname == '/api/littlestep-enquiry' && req.method === 'POST' ||
            pathname == '/api/littlestep-enquiry' && req.method === 'GET'
        )    
        {
            return next ()
        }
        if (!req?.headers?.userid  || (req.headers.userid == "")) {
            return res.status(401).send({ code : 401 , status : false , message : " Invalid Request" ,  data: 'Please provide valid userid' });
        }

        if (!req?.headers?.authorization || req?.headers?.authorization == ""){
            return res.status(401).send({ code: 401, status: false, message: 'Token missing', data: 'Token missing in headers' });
        }
        let userId = req?.headers?.userid;
        let authorization = req?.headers?.authorization

         const token = authorization && authorization.split(' ')[1];
         const tokenDecoded = await tokenHelper.verifyToken(token)
       
         if (!tokenDecoded) {
            return res.status(401).send({ status: false, message: 'Authentication error Token Decoding Failed', data: {} })
        }
        const tokenUserId = tokenDecoded.userId;
        if (!tokenUserId) {
            return res.status(401).send({ status: false, message: 'Authentication error Token Missing User Data', data: "User data missing" })
        }
         if (userId != tokenUserId) {
            return res.status(401).send({ status: false, message: 'Invalid user', data: "Invalid user access" })
        
        }
        let result = await userDal.fetchUserById (userId);
         if (!result.status) {
           return res.status(401).send({ status: false, message: 'Invalid user', data: "Invalid user access" })
        }
        next();
        }catch ( error ){
            return res.status(500).send({ status: false, message: 'Internal-Server-Error', data: `RequestMiddleWareError:${error.message}` })
    }
} 

module.exports = authMiddleware