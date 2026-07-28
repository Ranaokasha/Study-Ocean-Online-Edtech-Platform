import mongoose from "mongoose";



const ratingandreviewSchema = new mongoose.Schema({
    
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    rating:{
        type: String,
        required: true,
    },
    review: {
        type: String,
        required: true
    }
})


export const RatingAndReview = mongoose.model("RatingAndReview", ratingandreviewSchema)