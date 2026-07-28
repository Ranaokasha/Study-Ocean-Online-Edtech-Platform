import {Section} from "../models/section.js";
import {Course} from "../models/course.js";

export const createSection = async (req, res) =>{
    try {
        const {sectionName, courseId} = req.body;

        if(!sectionName || !courseId) {
            return res.status(400).json({
                success: false,
                message: "missing Properties",
            })
        }
        const newSection = await Section.create({sectionName});
        const updateCourseDetails = await Course.findbyIdAndUpdate(
            courseId,
            {
                $push:{
                    courseContent:newSection._id,
                }
            },
            {new: true},
        );
        return res.status(200).json({
            success: true,
            message: "Section created successfully",
            updatedCourseDetails,
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Unable to create Section, Please try Again",
            error:error.message,
        });
        
    }
} 

export const updateSection = async(req, res) =>{
    try {
        const {sectionName, sectionId} = req.body;
        if(!sectionName || !sectionId){
            return res.status(400).json({
                success:false,
                message:"Missing Properties",
            })

const section = await Section.findbyIdAndUpdate(sectionId, {sectionName}, {new: true});
return res.status(200).json({
    success: true,
    message:"Section Updated Successfully",
})
        }
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Section Update Failed",
            error: error.message,
        })       
    }
}

export const deleteSection = async(req, res) =>{
        try {
            const {sectionId} = req.params;
            await Section.findByIdAndDelete(sectionId);
            return res.status(200).json({
                success:true,
                message:"Section Deleted Successfully",
            })
        } catch (error) {
            return res.status(500).json({
                success:false,
                message:"Section didn't deleted",
                error:error.message,
            })
            
        }
}