import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authroutes.js";
import userRouter from "./routes/userRoutes.js";
import interviewRouter from "./routes/interviewroutes.js";
import feedbackRoutes from "./routes/feedbackroutes.js";
import contactRouter from "./routes/contactUs.js";
import pyqQuestionsRoutes from "./routes/pyqQuestionsRoutes.js";
import { globalLimiter } from "./middlewares/rateLimiter.js";

// Opt-in custom DNS override for environments where system DNS fails on Atlas SRV lookups
if (process.env.USE_CUSTOM_DNS === "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

// Ensure local uploads directory exists
const uploadsDir = path.resolve("uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const port = process.env.PORT || 4000;

// Trust first proxy (e.g., Render/Nginx) so rate-limiting uses real client IPs
app.set("trust proxy", 1);
app.disable("x-powered-by");

// CORS Configuration
const defaultOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://ai-interview-platform-main-frontend.onrender.com",
];
const envOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
  : [];
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        const err = new Error("Not allowed by CORS");
        err.statusCode = 403;
        callback(err);
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true,
  })
);

// Lightweight health check (excluded from rate limiting for uptime monitors)
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Global rate limiting for API routes
app.use("/api", globalLimiter);

// Request parsers with safe payload limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.send("API is working");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/feedback", feedbackRoutes);
app.use("/api", contactRouter);
app.use("/api/questions", pyqQuestionsRoutes);

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "Uploaded file is too large.",
    });
  }
  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message: err.message || "File upload error.",
    });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload.",
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error("Unhandled server error:", err.message);
  }
  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

let server;

// Start server only after MongoDB connection
const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(port, () => {
      console.log(`Server is running on PORT: ${port}`);
    });
  } catch (error) {
    console.error("Unable to start backend: MongoDB connection failed.");
    console.error(`${error.name}: ${error.message}`);
    process.exitCode = 1;
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  } else {
    await mongoose.connection.close();
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
