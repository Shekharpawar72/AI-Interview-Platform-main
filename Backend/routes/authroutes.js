// import { isAuthenticated, logout, resetPassword, sendResetOtp, sendVerifyOtp, signin, signup , verifyEmail } from "../controllers/authController.js";
// import express from 'express';
// import userAuth from "../middlewares/userAuth.js";

// const authRouter = express.Router();

// authRouter.post('/signup' , signup);
// authRouter.post('/signin' , signin);
// authRouter.post('/logout' , logout);
// authRouter.post('/send-verify-otp' , userAuth , sendVerifyOtp);
// authRouter.post('/verify-account' , userAuth , verifyEmail);
// authRouter.post('/is-auth' , userAuth , isAuthenticated);
// authRouter.post('/send-reset-otp' , sendResetOtp);
// authRouter.post('/reset-password' , resetPassword);


// export default authRouter;




/////////////////////////////////////////////////

//   ya code ha rate limiter ka use karne k liye or uske abde ka new code ha jo ki rate limiter ka use kar rha ha signup , signin , send-reset-otp , reset-password ke liye





import { isAuthenticated, logout, resetPassword, sendResetOtp, sendVerifyOtp, signin, signup, verifyEmail } from "../controllers/authController.js";
import express from 'express';
import userAuth from "../middlewares/userAuth.js";
import { authLimiter, passwordResetLimiter } from "../middlewares/rateLimiter.js";

const authRouter = express.Router();

authRouter.post('/signup', authLimiter, signup);
authRouter.post('/signin', authLimiter, signin);
authRouter.post('/logout', logout);
authRouter.post('/send-verify-otp', userAuth, sendVerifyOtp);
authRouter.post('/verify-account', authLimiter, verifyEmail);
authRouter.post('/is-auth', userAuth, isAuthenticated);
authRouter.post('/send-reset-otp', authLimiter, sendResetOtp);
authRouter.post('/reset-password', passwordResetLimiter, resetPassword);

export default authRouter;