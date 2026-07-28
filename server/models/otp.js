import mongoose from "mongoose";
import {mailSender} from "../utils/mailsender.js";
import { otpTemplate } from "../mail/templates/emailVerificationTemplate.js";



const otpSchema = new mongoose.Schema({
    
   email:{
    type: String,
    required: true,
   },
   otp:{

    type: String,
    required: true,

   },
   createdAt:{
    type: Date,
    default: Date.now,
    expires: 5*60,
}
})

async function sendVerificationEmail(email, otp) {

    try {
        const mailResposnse = await mailSender(email, "Verification Email",
			otpTemplate(otp));
        
    } catch (error) {
        console.error(error);
        
    }
    
}


otpSchema.pre("save", async function (next) {
    await sendVerificationEmail(this.email, this.otp);
    next();
    
})

export const Otp = mongoose.model("Otp", otpSchema)