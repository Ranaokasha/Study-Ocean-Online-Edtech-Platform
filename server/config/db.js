import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();



const db = async ()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URL);


        
            console.log("Database connected successfully")
        

    }
    catch(err){
        console.log(err);

    }
}


export default db;