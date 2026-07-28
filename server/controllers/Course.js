import {Course} from "../models/course.js";
import {User} from "../models/user.js";
import { uploadImageToCloudinary } from "../utils/imageUploader.js";
import { convertSecondsToDuration } from "../utils/SecToDuration.js";



export const createCourse = async (req, res) =>{
    try {
        const {courseName, CourseDescription, whatyouWillLearn, price, tag} = req.body;

        const thumbnail = req.files.thumbnailImag;

        if(!courseName || !CourseDescription || !whatyouWillLearn || !price || !tag){
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            })
        }
        const userId = req.user.id;
        const instructorDetails = await User.findById(userId);
        console.log("Instructor Details: ", instructorDetails);

        if(!instructorDetails){
            return res.status(404).json({
                success: false,
                message: "Instructor Details not found",
            })
     
        }

        const tagDetails = await Tag.findById(tag);
        if(!tagDetails){
            return res.status(404).json({
                success: false,
                message: "Tag Details not found",
            });

        }
        const thumbnailImag = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME);

        const newCourse = await Course.create({
            courseName,
            CourseDescription,
            instructor: instructorDetails._id,
            whatyouWillLearn: whatyouWillLearn,
            price,
            tag: tagDetails._id,
            thumbnail:thumbnailImag.secure_url,

        })


        await User.findByIdAndUpdate(
            {_id: instructorDetails._id},
            {
                $push:{
                    Courses : mewCourse._id,
                }
            },
            {
                new:true
            },
        );

        return res.status(200).json({
            success: true,
            message:"Course Created Successfully",
            data: newCourse,
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

export const editCourse = async (req, res) => {
  try {
    const { courseId } = req.body
    const updates = req.body
    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({ error: "Course not found" })
    }

    // If Thumbnail Image is found, update it
    if (req.files) {
      console.log("thumbnail update")
      const thumbnail = req.files.thumbnailImage
      const thumbnailImage = await uploadImageToCloudinary(
        thumbnail,
        process.env.FOLDER_NAME
      )
      course.thumbnail = thumbnailImage.secure_url
    }

    // Update only the fields that are present in the request body
    for (const key in updates) {
      if (updates.hasOwnProperty(key)) {
        if (key === "tag" || key === "instructions") {
          course[key] = JSON.parse(updates[key])
        } else {
          course[key] = updates[key]
        }
      }
    }

    await course.save()

    const updatedCourse = await Course.findOne({
      _id: courseId,
    })
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec()

    res.json({
      success: true,
      message: "Course updated successfully",
      data: updatedCourse,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    })
  }
}


export const showAllCourses = async (req, res) =>{
    try {
        const allCourses = await Course.find({}, {courseName:true,
                                 price: true,
                                 thumbnail: true,
                                 instructor: true,
                                 ratingAndReviews: true,
                                 studentsEnrolled:true,
        }).populate("instructor")
        .exec(); 
        
        return res.status(200).json({
            success: true,
            message:"All courses data",
            data:allCourses,
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message: "Can not fetch course data",
            error: error.message, 
        })
        
    }
}


export const getCourseDetails = async(req, res) =>{
    try {
        const {courseId} = req.body;
        const courseDetails = await Course.find({_id:courseId}).populate({
            path:"instructor",
            populate:{
                path:"additionalDetails",
            },
        }).populate("category")
        .populate("ratingAndreviews")
        .populate({
            path:"courseContent",
            populate:{
                path:"subSection",
            },
        }).exec();

        if(!courseDetails){
            return res.status(400).json({
                success:false,
                message:`couldn't find the course with ${courseId}`
            });
        }
        return res.status(200).json({
            success:true,
            message:"Course details fetched successfully",
            data:courseDetails,
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Unable to fetch course Details",
            error:error.message,
        })
        
    }
}
export const deleteCourse = async(req, res) =>{
    try {
        const { courseId } = req.body;
        const course = await Course.findById(courseId);
        if(!course){
            return res.status(404).json({
                success:false,
                message:"Course not found",
            })
        }
        const studentsEnrolled = course.studentsEnrolled;
        for(const studentId of studentsEnrolled){
            await User.findByIdAndUpdate(studentId, {
                $pull: { courses : courseId},
            })
        }

        const courseSections = course.courseContent;
        for (const sectionId of courseSections){
            const section = await Section.findById(sectionId);
            if(section){
                const subSections = section.subSection
                for(const subSectionId of subSections){
                    await subSections.findByIdAndDelete(subSectionId)
                }
            }
            await Section.findByIdAndDelete(sectionId);

        }
        await Course.findByIdAndDelete(courseId);

        return res.status(200).json({
            success: true,
            message:"Course deleted Successfully",
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Server error",
            error: error.message,
        })
    }
}

export const getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body
    const userId = req.user.id
    const courseDetails = await Course.findOne({
      _id: courseId,
    })
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec()

    let courseProgressCount = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    })

    console.log("courseProgressCount : ", courseProgressCount)

    if (!courseDetails) {
      return res.status(400).json({
        success: false,
        message: `Could not find course with id: ${courseId}`,
      })
    }

    // if (courseDetails.status === "Draft") {
    //   return res.status(403).json({
    //     success: false,
    //     message: `Accessing a draft course is forbidden`,
    //   });
    // }

    let totalDurationInSeconds = 0
    courseDetails.courseContent.forEach((content) => {
      content.subSection.forEach((subSection) => {
        const timeDurationInSeconds = parseInt(subSection.timeDuration)
        totalDurationInSeconds += timeDurationInSeconds
      })
    })

    const totalDuration = convertSecondsToDuration(totalDurationInSeconds)

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration,
        completedVideos: courseProgressCount?.completedVideos
          ? courseProgressCount?.completedVideos
          : [],
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
export const getInstructorCourses = async (req, res) => {
  try {
    // Get the instructor ID from the authenticated user or request body
    const instructorId = req.user.id

    // Find all courses belonging to the instructor
    const instructorCourses = await Course.find({
      instructor: instructorId,
    }).sort({ createdAt: -1 })

    // Return the instructor's courses
    res.status(200).json({
      success: true,
      data: instructorCourses,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: "Failed to retrieve instructor courses",
      error: error.message,
    })
  }
}