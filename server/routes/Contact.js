import express from "express";
import {Router} from "express";
import {contactUsController} from "../controllers/ContactUs.js";

const router = express.Router();


router.post("/contact", contactUsController)
export default router