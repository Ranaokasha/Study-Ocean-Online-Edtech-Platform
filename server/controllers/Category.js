import {Category} from "../models/Category.js";


export const createCategory = async (req, res) =>{
    try {
          const {name, description} = req.body;
          if(!name || !description ){
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            })
          }

          const categoryDetails = await Category.create({
            name:name,
            description:description,
          });
          console.log(categoryDetails);
 
          return res.status(200).json({
            success: true,
            message: "Category Created Successfully",
          })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
        
    
    }


}

export const showAllCategories = async (req, res) =>{
    try {

        const allTags = await Category.find({}, { name: true, description: true});

        res.status(200).json({
            success: true,
            message: "All Categories returned successfully",
            allTags,
        })
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

export const categoryPageDetails = async(req, res) =>{
    try {
        const {categoryId} = req.body;
        const selectCategory = await Category.findById(categoryId).populate("courses").exec();
        if(!selectCategory){
            return res.status(404).json({
                success:false,
                message:"Data not found",
            });
        } 
        const differentCategories = await Category.find({
            _id:{$ne:categoryId},
        })
        .populate({ path:"courses",
            match: {status: "Published"},
        }).exec();

        return res.status(200).json({
            success:true,
            data:{
                selectCategory,
                differentCategories,
            },
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"unable to show categroyPageDetails",
            error:error.message,
        })
        
    }
}