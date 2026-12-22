import express from "express";
import { contactUS } from "../controllers/contactUs.js";
import { contactLimiter } from "../middlewares/rateLimiter.js";

const contactRouter = express.Router();

contactRouter.post("/contact-us", contactLimiter, contactUS);

export default contactRouter;
