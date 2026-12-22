// import express from "express";
// import userAuth from "../middlewares/userAuth.js";
// import { submitInterviewForm , getUserInterviews } from "../controllers/interviewController.js";
// import multer from "multer";

// const interviewRouter = express.Router();

// // 1. Configure multer to save uploaded files
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     // Ensure you have an 'uploads' directory in your backend root
//     cb(null, 'uploads/'); 
//   },
//   filename: function (req, file, cb) {
//     cb(null, Date.now() + '-' + file.originalname);
//   }
// });

// const upload = multer({ storage: storage });

// // 2. Apply the 'upload.single('resume')' middleware first to parse the form data.
// // The 'userAuth' middleware runs after the body has been populated.
// interviewRouter.post("/submitForm", upload.single('resume'), userAuth, submitInterviewForm);

// interviewRouter.get("/my-interviews", userAuth, getUserInterviews);

// export default interviewRouter;




/////////////////////////////
            //  after adding rate limiter and ai question generation and answer submission routes



import express from "express";
import userAuth from "../middlewares/userAuth.js";
import { submitInterviewForm, getUserInterviews } from "../controllers/interviewController.js";
import multer from "multer";

const interviewRouter = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); 
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Form submission with file upload (resume)
interviewRouter.post("/submitForm", upload.single('resume'), userAuth, submitInterviewForm);

// Interview history — lighter operations
interviewRouter.get("/my-interviews", userAuth, getUserInterviews);
interviewRouter.get("/history", userAuth, getUserInterviews);

export default interviewRouter;


