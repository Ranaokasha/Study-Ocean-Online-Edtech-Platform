import express from "express";
import {Router} from "express";

import {
    createCourse,
    showAllCourses,
    getCourseDetails,
    editCourse,
    getInstructorCourses,
    deleteCourse,
    getFullCourseDetails,
} from "../controllers/Course.js";


import {
    showAllCategories,
    createCategory,
    categoryPageDetails,
} from "../controllers/Category.js";

import {
    createSection,
    updateSection,
    deleteSection,
} from "../controllers/Section.js";

import {
    createSubSection,
    updateSubSection,
    deleteSubSection,
} from "../controllers/SubSection.js";
import {
    createRating,
    getAverageRating,
    getAllRating,
} from "../controllers/RatingAndReviews.js";
import { auth, isInstructor, isStudent, isAdmin } from "../middlewares/auth.js";

import {
    updateCourseProgress
} from "../controllers/courseProgress.js";

const router =express.Router();

////**************************Course Routes********************* */
router.post("/createCourse", auth, isInstructor, createCourse);
router.get("/getAllCourses", auth, isInstructor, showAllCourses);
router.post("/getCourseDetails", auth, isInstructor, getCourseDetails);
router.post("/getFullCourseDetails", auth, getFullCourseDetails);
router.post("/editCourse", auth, isInstructor, editCourse);
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses);
router.delete("/deleteCourse", deleteCourse);
router.post("/updateCourseProgress", auth, isStudent, updateCourseProgress);


////**************************Course Progress Routes********************* */

router.post("/updateCourseProgress", auth, isStudent, updateCourseProgress);


////**************************Course Section Routes********************* */
router.post("addSection", auth, isInstructor, createSection);
router.post("/updateSection", auth, isInstructor, updateSection);
router.delete("/deleteSection", auth, isInstructor, deleteSection);
////**************************Course SubSection Routes********************* */

router.post("addSubSection", auth, isInstructor, createSubSection);
router.post("/updateSubSection", auth, isInstructor, updateSubSection);
router.delete("/deleteSubSection", auth, isInstructor, deleteSubSection);





//                                      Category routes (Only by Admin)
// ********************************************************************************************************
router.post("/createCategory", auth, isAdmin, createCategory)
router.get("/showAllCategories", showAllCategories)
router.post("/getCategoryPageDetails", categoryPageDetails)


//                                      Rating and Review
// ********************************************************************************************************
router.post("/createRating", auth, isStudent, createRating)
router.get("/getAverageRating", getAverageRating)
router.get("/getReviews", getAllRating)

export default router;