// // import express from "express";
// // import cors from "cors";
// // import 'dotenv/config';
// // import cookieParser from "cookie-parser";
// // import connectDB from "./config/mongodb.js";
// // import authRouter from  './routes/authroutes.js';
// // import userRouter from "./routes/userRoutes.js";
// // import interviewRouter from "./routes/interviewroutes.js";
// // import feedbackRoutes from './routes/feedbackroutes.js'; 
// // import contactRouter from "./routes/contactUs.js";

// // const app = express();
// // const port = process.env.PORT || 4000;
// // connectDB();

// // const allowedOrigins = [
// //   'http://localhost:5173', // local dev
// //   'https://ai-interview-platform-frontend.onrender.com' // deployed frontend
// // ];

// // app.use(cors({
// //   origin: function (origin, callback) {
// //     if (!origin || allowedOrigins.includes(origin)) {
// //       callback(null, true);
// //     } else {
// //       callback(new Error('Not allowed by CORS'));
// //     }
// //   },
// //   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
// //   credentials: true,
// // }));

// // app.use(express.json());
// // app.use(express.urlencoded({ extended: true }));

// // app.use(cookieParser());

// // // API Endpoints
// // app.get('/' , (req , res)=> res.send("API is working"));
// // app.use('/api/auth' , authRouter)
// // app.use('/api/user' , userRouter)
// // app.use('/api/interview' , interviewRouter)
// // app.use('/api/feedback' , feedbackRoutes)
// // app.use('/api' , contactRouter)

// // app.listen(port , ()=> console.log(`Server is running on PORT: ${port}`));



// // import express from "express";
// // import cors from "cors";
// // import 'dotenv/config';
// // import cookieParser from "cookie-parser";
// // import connectDB from "./config/mongodb.js";
// // import authRouter from  './routes/authroutes.js';
// // import userRouter from "./routes/userRoutes.js";
// // import interviewRouter from "./routes/interviewroutes.js";
// // import feedbackRoutes from './routes/feedbackroutes.js'; 
// // import contactRouter from "./routes/contactUs.js";

// // const app = express();
// // const port = process.env.PORT || 4000;
// // connectDB();

// // const allowedOrigins = [
// //   'http://localhost:5173', // local dev
// //   // 'https://ai-interview-platform-frontend.onrender.com' // deployed frontend
// // ];

// // app.use(cors({
// //   origin: function (origin, callback) {
// //     if (!origin || allowedOrigins.includes(origin)) {
// //       callback(null, true);
// //     } else {
// //       callback(new Error('Not allowed by CORS'));
// //     }
// //   },
// //   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
// //   credentials: true,
// // }));

// // app.use(express.json());
// // app.use(express.urlencoded({ extended: true }));

// // app.use(cookieParser());

// // // API Endpoints
// // app.get('/' , (req , res)=> res.send("API is working"));
// // app.use('/api/auth' , authRouter)
// // app.use('/api/user' , userRouter)
// // app.use('/api/interview' , interviewRouter)
// // app.use('/api/feedback' , feedbackRoutes)
// // app.use('/api' , contactRouter)

// // app.listen(port , ()=> console.log(`Server is running on PORT: ${port}`));


// //// up[ to date code with pyq questions routes]

// // import express from "express";
// // import cors from "cors";
// // import 'dotenv/config';
// // import cookieParser from "cookie-parser";
// // import connectDB from "./config/mongodb.js";
// // import authRouter from  './routes/authroutes.js';
// // import userRouter from "./routes/userRoutes.js";
// // import interviewRouter from "./routes/interviewroutes.js";
// // import feedbackRoutes from './routes/feedbackroutes.js'; 
// // import contactRouter from "./routes/contactUs.js";
// // import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";

// // const app = express();
// // const port = process.env.PORT || 4000;
// // connectDB();

// // const allowedOrigins = [
// //   'http://localhost:5173', // local dev
// //   // 'https://ai-interview-platform-frontend.onrender.com' // deployed frontend
// // ];

// // app.use(cors({
// //   origin: function (origin, callback) {
// //     if (!origin || allowedOrigins.includes(origin)) {
// //       callback(null, true);
// //     } else {
// //       callback(new Error('Not allowed by CORS'));
// //     }
// //   },
// //   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
// //   credentials: true,
// // }));

// // app.use(express.json());
// // app.use(express.urlencoded({ extended: true }));

// // app.use(cookieParser());

// // // API Endpoints
// // app.get('/' , (req , res)=> res.send("API is working"));
// // app.use('/api/auth' , authRouter)
// // app.use('/api/user' , userRouter)
// // app.use('/api/interview' , interviewRouter)
// // app.use('/api/feedback' , feedbackRoutes)
// // app.use('/api' , contactRouter)
// // app.use('/api/questions' , pyqQuestionsRoutes)

// // app.listen(port , ()=> console.log(`Server is running on PORT: ${port}`));
// ///////////////////////////////////////////////////////////////////// this the code main code ////

// // import express from "express";
// // import cors from "cors";
// // import "dotenv/config";
// // import cookieParser from "cookie-parser";

// // import connectDB from "./config/mongodb.js";

// // import authRouter from "./routes/authroutes.js";
// // import userRouter from "./routes/userRoutes.js";
// // import interviewRouter from "./routes/interviewroutes.js";
// // import feedbackRoutes from "./routes/feedbackroutes.js";
// // import contactRouter from "./routes/contactUs.js";
// // import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";

// // const app = express();
// // const port = process.env.PORT || 4000;

// // // Database Connection
// // connectDB();

// // // Allowed Origins
// // const allowedOrigins = [
// //   "http://localhost:5173",
// //   "http://localhost:5174",
// //   "https://ai-interview-platform-main-frontend.onrender.com",
// // ];

// // // CORS Configuration
// // app.use(
// //   cors({
// //     origin: function (origin, callback) {
// //       if (!origin || allowedOrigins.includes(origin)) {
// //         callback(null, true);
// //       } else {
// //         callback(new Error("Not allowed by CORS"));
// //       }
// //     },
// //     methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
// //     credentials: true,
// //   })
// // );

// // // Middleware
// // app.use(express.json());
// // app.use(express.urlencoded({ extended: true }));
// // app.use(cookieParser());

// // // Test Route
// // app.get("/", (req, res) => {
// //   res.send("API is working");
// // });

// // // API Routes
// // app.use("/api/auth", authRouter);
// // app.use("/api/user", userRouter);
// // app.use("/api/interview", interviewRouter);
// // app.use("/api/feedback", feedbackRoutes);
// // app.use("/api", contactRouter);
// // app.use("/api/questions", pyqQuestionsRoutes);

// // Server Start
// // app.listen(port, () => {
// //   console.log(`Server is running on PORT: ${port}`);
// // });

// //////////////////////////////////////////////////////////////////////////////////


// // import express from "express";
// // import cors from "cors";
// // import "dotenv/config";
// // import cookieParser from "cookie-parser";

// // import connectDB from "./config/mongodb.js";

// // import authRouter from "./routes/authroutes.js";
// // import userRouter from "./routes/userRoutes.js";
// // import interviewRouter from "./routes/interviewroutes.js";
// // import feedbackRoutes from "./routes/feedbackroutes.js";
// // import contactRouter from "./routes/contactUs.js";
// // import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";
// // import { globalLimiter } from "./middlewares/rateLimiter.js";


// // const app = express();
// // const port = process.env.PORT || 4000;

// // app.use(globalLimiter); //  Apply global rate limiting to all routes




// // // Allowed Origins
// // const allowedOrigins = [
// //   "http://localhost:5173",
// //   "http://localhost:5174",
// // ];

// // // CORS Configuration
// // app.use(
// //   cors({
// //     origin: function (origin, callback) {
// //       if (!origin || allowedOrigins.includes(origin)) {
// //         callback(null, true);
// //       } else {
// //         callback(new Error("Not allowed by CORS"));
// //       }
// //     },
// //     methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
// //     credentials: true,
// //   })
// // );

// // // Middleware
// // app.use(express.json());
// // app.use(express.urlencoded({ extended: true }));
// // app.use(cookieParser());

// // // Test Route
// // app.get("/", (req, res) => {
// //   res.send("API is working");
// // });

// // // API Routes
// // app.use("/api/auth", authRouter);
// // app.use("/api/user", userRouter);
// // app.use("/api/interview", interviewRouter);
// // app.use("/api/feedback", feedbackRoutes);
// // app.use("/api", contactRouter);
// // app.use("/api/questions", pyqQuestionsRoutes);

// // // Start accepting requests only after MongoDB is connected.
// // const startServer = async () => {
// //   try {
// //     await connectDB();
// //     app.listen(port, () => {
// //       console.log(`Server is running on PORT: ${port}`);
// //     });
// //   } catch (error) {
// //     console.error("Unable to start backend: MongoDB connection failed.");
// //     console.error(`${error.name}: ${error.message}`);
// //     process.exitCode = 1;
// //   }
// // };

// // startServer();



// import dns from "node:dns";

// // MongoDB Atlas DNS resolution fix
// dns.setServers(["8.8.8.8", "8.8.4.4"]);

// import express from "express";
// import cors from "cors";
// import "dotenv/config";
// import cookieParser from "cookie-parser";

// import connectDB from "./config/mongodb.js";

// import authRouter from "./routes/authroutes.js";
// import userRouter from "./routes/userRoutes.js";
// import interviewRouter from "./routes/interviewroutes.js";
// import feedbackRoutes from "./routes/feedbackroutes.js";
// import contactRouter from "./routes/contactUs.js";
// import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";

// import { globalLimiter } from "./middlewares/rateLimiter.js";

// const app = express();
// const port = process.env.PORT || 4000;

// <<<<<<< HEAD
// // Global rate limiting
// app.use(globalLimiter);

// // Allowed frontend origins
// const allowedOrigins = [
//   "http://localhost:5173",
//   "http://localhost:5174",
// ];

// // CORS Configuration
// =======
// connectDB();

// >>>>>>> 3133090641c2911c6caf5de516e4f45b5758b80b
// app.use(
//   cors({
//     origin: [
//       "http://localhost:5173",
//       "http://localhost:5174",
//       "https://ai-interview-platform-main-frontend.onrender.com",
//     ],
//     credentials: true,
//   })
// );

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// app.get("/", (req, res) => {
//   res.send("API is working");
// });

// app.use("/api/auth", authRouter);
// app.use("/api/user", userRouter);
// app.use("/api/interview", interviewRouter);
// app.use("/api/feedback", feedbackRoutes);
// app.use("/api", contactRouter);
// app.use("/api/questions", pyqQuestionsRoutes);

// <<<<<<< HEAD
// // Start server only after MongoDB connection
// const startServer = async () => {
//   try {
//     await connectDB();

//     app.listen(port, () => {
//       console.log(`Server is running on PORT: ${port}`);
//     });
//   } catch (error) {
//     console.error(
//       "Unable to start backend: MongoDB connection failed."
//     );

//     console.error(`${error.name}: ${error.message}`);

//     process.exitCode = 1;
//   }
// };

// startServer();
// =======
// app.listen(port, () => {
//   console.log(`Server is running on PORT: ${port}`);
// });







// >>>>>>> 3133090641c2911c6caf5de516e4f45b5758b80b




import dns from "node:dns";

// MongoDB Atlas DNS resolution fix
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";

import connectDB from "./config/mongodb.js";

import authRouter from "./routes/authroutes.js";
import userRouter from "./routes/userRoutes.js";
import interviewRouter from "./routes/interviewroutes.js";
import feedbackRoutes from "./routes/feedbackroutes.js";
import contactRouter from "./routes/contactUs.js";
import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";

import { globalLimiter } from "./middlewares/rateLimiter.js";

const app = express();
const port = process.env.PORT || 4000;

// Global rate limiting
app.use(globalLimiter);

// CORS Configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://ai-interview-platform-main-frontend.onrender.com",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("API is working");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/feedback", feedbackRoutes);
app.use("/api", contactRouter);
app.use("/api/questions", pyqQuestionsRoutes);

// Start server only after MongoDB connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(`Server is running on PORT: ${port}`);
    });
  } catch (error) {
    console.error("Unable to start backend: MongoDB connection failed.");
    console.error(`${error.name}: ${error.message}`);

    process.exitCode = 1;
  }
};

startServer();
