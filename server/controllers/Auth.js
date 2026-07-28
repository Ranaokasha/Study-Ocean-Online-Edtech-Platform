import { User } from  "../models/user.js";
import  {Otp}  from "../models/otp.js";
import otpgenerator from "otp-generator";
import {Profile} from "../models/profile.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { mailSender } from "../utils/mailsender.js";
import { passwordUpdated } from "../mail/templates/passwordUpdate.js";


  export const sendOtp = async (req, res) =>{
    try {
        const {email} = req.body;
        const checkUserPresent = await User.findOne({email});
        if (checkUserPresent) {
            return res.status(401).json({
                success: false,
                message: ' User already registered',
            })
        }




        let otp = otpgenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        });
        console.log(otp);

        let result = await Otp.findOne({otp:otp});

        while(result){
            otp = otpgenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        });
        result = await Otp.findOne({otp:otp});

        }

        const otpPayload = {email, otp};

        const otpBody = await Otp.create(otpPayload);
        res.status(200).json({
            success: true,
            message:"OTP sent Successfully",
            otp,
        })
    } catch (error) {
        console.log(error);
        
    }
  } 



  export const signup = async (req, res) =>{
  try {
       const {firstName, lastName, email, password, confirmPassword, accountType, contactNumber, otp

    } = req.body;
    if (!firstName, !lastName || !email || !password || !confirmPassword || !otp){
        return res.status(403).json({
                success: false,
                message: " All fields are required",
        })
    }

    if(password !== confirmPassword){
        return res.status(400).json({
            success: false,
            message:"password and ConfirmPassword Value does not match, please try again",
        })

    }

    const existingUser = await User.findOne({email});
    if (existingUser){
        return res.status(400).json({
            success:false,
            message:"User is already exist",
        })
    }

    const recentOtp = await Otp.find({email}).sort({createdAt: -1}).limit(1);
    if(recentOtp.length == 0){
        return res.status(400).json({
            success:false,
            message: " OTP not found",
             
        })
    } else if (otp !== recentOtp[0].otp){
        return res.status(400).json({
            success: false,
            message:"Invalid OTP",
        })
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const profileDetails = await Profile.create({
        gender:null,
        dateOfBirth: null,
        about: null,
        contactNumber:null,
    })


    const user = await User.create({
        firstName,
        lastName,
        email,
        password:hashedPassword,
        accountType,
        contactNumber,
        additionalDetails:profileDetails._id,
        image: "",
    })
    return res.status(200).json({
        success: true,
        message: "User is registered Successfully",
        user,
    })
  } catch (error) {
    console.log(error)
  }
  }



  //login


  export const login = async(req, res)=>{
    try {
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(403).json({
                success:false,
                message:"All fieds are required",
            })
        }


    const user = await User.findOne({email}).populate("additionalDetails");
    if(!user){
        return res.status(401).json({
            success:false,
            message: " User is not registered please signup first",
        })
    }

    if(await bcrypt.compare(password, user.password)){
        const payload = {
            email: user.email,
            id: user._id,
            accountType: user.accountType,
        }
    
        const token = jwt.sign(payload, process.env.JWT_SECRET,{
            expiresIn: "2h",
        })
        user.token = token;
        user.password= undefined;
        const options = {
            expires: new Date(Date.now()+ 3*24*60*60*1000),
            httpOnly: true
        }
    res.cookie("token", token, options).status(200).json({
        success: true,
        token,
        user,
        message: " Loged in successfully",
    })}else{
        return res.status(401).json({
            success: false,
            message: "password is incorrect",
        })
    }

    } catch (error) {
        console.log(error)
        
    }
  }


 export const changePassword = async (req, res) => {
  try {
    // Get user data from req.user
    const userDetails = await User.findById(req.user.id)

    // Get old password, new password, and confirm new password from req.body
    const { oldPassword, newPassword } = req.body

    // Validate old password
    const isPasswordMatch = await bcrypt.compare(
      oldPassword,
      userDetails.password
    )
    if (!isPasswordMatch) {
      // If old password does not match, return a 401 (Unauthorized) error
      return res.status(401).json({ 
        success: false, 
        message: "The password is incorrect" })
    }

    // Update password
    const encryptedPassword = await bcrypt.hash(newPassword, 10)
    const updatedUserDetails = await User.findByIdAndUpdate(
      req.user.id,
      { password: encryptedPassword },
      { new: true }
    )

    // Send notification email
    try {
      const emailResponse = await mailSender(
        updatedUserDetails.email,
        "Password for your account has been updated",
        passwordUpdated(
          updatedUserDetails.email,
          `Password updated successfully for ${updatedUserDetails.firstName} ${updatedUserDetails.lastName}`
        )
      )
    } catch (error) {
      // If there's an error sending the email, log the error and return a 500 (Internal Server Error) error
      console.error("Error occurred while sending email:", error)
      return res.status(500).json({
        success: false,
        message: "Error occurred while sending email",
        error: error.message,
      })
    }

    // Return success response
    return res
      .status(200)
      .json({ success: true, message: "Password updated successfully" })
  } catch (error) {
    // If there's an error updating the password, log the error and return a 500 (Internal Server Error) error
    console.error("Error occurred while updating password:", error)
    return res.status(500).json({
      success: false,
      message: "Error occurred while updating password",
      error: error.message,
    })
  }
}