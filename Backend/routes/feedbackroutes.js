import express from "express";
import {
  generateAndSaveFeedback,
  getFeedback,
} from "../controllers/feedbackController.js";
import userAuth from "../middlewares/userAuth.js";
import { feedbackLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.post(
  "/:sessionId/analyze",
  userAuth,
  feedbackLimiter,
  generateAndSaveFeedback
);
router.get("/:interviewId", userAuth, getFeedback);

export default router;
