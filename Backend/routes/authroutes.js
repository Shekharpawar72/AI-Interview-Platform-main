import express from "express";
import {
  isAuthenticated,
  logout,
  resetPassword,
  sendResetOtp,
  sendVerifyOtp,
  signin,
  signup,
  verifyEmail,
} from "../controllers/authController.js";
import userAuth from "../middlewares/userAuth.js";
import {
  authLimiter,
  passwordResetLimiter,
} from "../middlewares/rateLimiter.js";

const authRouter = express.Router();

authRouter.post("/signup", authLimiter, signup);
authRouter.post("/signin", authLimiter, signin);
authRouter.post("/logout", logout);
authRouter.post("/send-verify-otp", authLimiter, userAuth, sendVerifyOtp);
authRouter.post("/verify-account", authLimiter, verifyEmail);
authRouter.post("/is-auth", userAuth, isAuthenticated);
authRouter.post("/send-reset-otp", passwordResetLimiter, sendResetOtp);
authRouter.post("/reset-password", passwordResetLimiter, resetPassword);

export default authRouter;
