import { User } from "../models/user.js";
import { mailSender } from "../utils/mailsender.js";
import  bcrypt  from "bcrypt"

//reset passwordToken

export const resetPasswordToken = async( req, res) => {
try {
        const email = req.body.email;
    const user = await User.findOne({email: email});
    if(!user){
        return res.status(400).json({
            success:false,
            message:"Your email is not registered with us"
        });
    }
    const token = crypto.randomUUID();
    const updateDetails = await User.findOneAndUpdate({email: email}, {token:token, resetPasswordExpires: Date.now() + 5*60*1000}, {new:true});
    const url = `http://localhost:3000/update-password/${token}`
    await mailSender(email, "Password reset link",`Password reset link:${url}`
    );
    return res.status(200).json({
        success: true,
        message:"email sent Successfylly, please check your email",
    })

} catch (error) {
    return res.status(401).json(
        {
            success:false,
            message:"Something went wrong",
        }
    )
    
}
}



//reset password

export const resetPassword = async(req, res) =>{
try {
        const {password, confirmPassword, token} = req.body;
    if(password !== confirmPassword){
        return res.json({
            success: false,
            message:"Password is not matching",
        });
    
    }
    const userDetails = await user.findOne({token: token});
    if(!userDetails){
        return res.json({
            success:false,
            message:"Token is invalid",
        });
    }
    if( userDetails.resetPasswordExpires < Date.now()){
        return res.json({
            success: false,
            message: 'Token is expired, please regenerate your token',
        });

    }
    const hashedPassword = await bcrypt.hash(password, 10);

    await User.findOneaAndUpdate({token:token}, {password:hashedPassword},{new:true});
    return res.status(200).json({
        success:true,
        message:"Password reset successfully",
    });

} catch (error) {
    console.log(error)
    return res.status(401).json({
    success:false,
    message:"Something went wrong",
    })
    
    
}
} 