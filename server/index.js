import express from "express";
import db from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import {cloudinaryConnect} from "./config/cloudinary.js";
import fileUpload from "express-fileupload";
import dotenv from "dotenv";
import userRoutes from "./routes/user.js";
import profileRoutes from "./routes/Profile.js";
import courseRoutes from "./routes/Course.js";
import contactUsRoute from "./routes/Contact.js";



const PORT = process.env.PORT || 4000;
dotenv.config();
const app = express();


db();

app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
        origin:"http://localhost:3000",
        credentials: true,
    })
)

app.use(
	fileUpload({
		useTempFiles:true,
		tempFileDir:"/tmp",
	})
)
//cloudinary connection
cloudinaryConnect();



app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/reach", contactUsRoute);





app.listen(PORT,()=>{
    console.log("Your Study Gaba running successfully");
})