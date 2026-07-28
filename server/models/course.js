import mongoose from "mongoose";



const courseSchema = new mongoose.Schema({
    
   courseName:{
    type: String,
   },
   courseDescription:{
    type: String,
   },
   instructor:{
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User"
   },
   whatyouwillLearn:{
    type:String
   },
   courseContent:[
    {
        type: mongoose.Schema.Types.ObjectId,
        ref:"Section"
    }
   ],
   ratingAndReviews:[{

    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref : "RatingAndReview"

   }],
   price:{
    type: String,

   },
   thumbnail:{
    type: String,
   },
   tag:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tag"
   },
   studentEnrolled:[
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
   ]
})


export const Course = mongoose.model("Course", courseSchema)