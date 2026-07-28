import jwt from "jsonwebtoken";
import dotenv from "dotenv";



export const auth = async ( req, res, next) =>{
   try {
     const token = req.cookies.token || req.body.token ||req.header("Authorisation").replace("Bearer ", "");
    if(!token) {
        return res.status(401).json({
            success:false,
            message: "Token is missing",
        });
    }
    const decode = await jwt.verify(token, process.env.JWT_SECRET);
    console.log(decode)
    req.user = decode;
    next();
   } catch (error) {
    console.log(error)
    return res.status(401).json({
        success:false,
        message:"!token is invalid or something went wrong",
    });
    
   }
}


//isStudent

export const isStudent = async(req, res, next)=>{
     try{
        if(req.user.accountType !== "Student"){
            return res.status(401).json({
                success: false,
                message: "this is a protected route for Student only",
            });

        }
        next();
     }
     catch(error){
        return res.status(401).json({
            success: false,
            message: "User role can't be verified, please try again",
        });

     }
}

//isAdmin
export const isAdmin = async(req, res, next)=>{
     try{
        if(req.user.accountType !== "Admin"){
            return res.status(401).json({
                success: false,
                message: "this is a protected route for Admin only",
            });

        }
        next();
     }
     catch(error){
        return res.status(401).json({
            success: false,
            message: "User role can't be verified, please try again",
        });

     }
}

//isInstructor
export const isInstructor = async(req, res, next)=>{
     try{
        if(req.user.accountType !== "Instructor"){
            return res.status(401).json({
                success: false,
                message: "this is a protected route for Instructor only",
            });

        }
        next();
     }
     catch(error){
        return res.status(401).json({
            success: false,
            message: "User role can't be verified, please try again",
        });

     }
}
