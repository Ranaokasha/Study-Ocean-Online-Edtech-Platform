import mongoose from "mongoose";



const profileShema = new mongoose.Schema({
    gender:{
        type: String,  
    },
    dateOfBirth:{
        type: String,
    },
    about:{
        type: String,
    },
    contactNumber:{
        type: Number,
        trim:true
    }
})


export const Profile = mongoose.model("Profile", profileShema)