import fs from "node:fs";
import path from "node:path";
import express from "express";
import multer from "multer";
import userAuth from "../middlewares/userAuth.js";
import { aiLimiter } from "../middlewares/rateLimiter.js";
import {
  submitInterviewForm,
  getUserInterviews,
} from "../controllers/interviewController.js";

const interviewRouter = express.Router();

const uploadsDir = path.resolve("uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".txt"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_EXTENSIONS.has(ext) || ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error(
      "Unsupported file type. Only PDF, DOC, DOCX, or TXT files are allowed."
    );
    err.statusCode = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
});

// Authenticate & rate-limit BEFORE accepting file uploads to disk
interviewRouter.post(
  "/submitForm",
  userAuth,
  aiLimiter,
  upload.single("resume"),
  submitInterviewForm
);

// Interview history
interviewRouter.get("/my-interviews", userAuth, getUserInterviews);
interviewRouter.get("/history", userAuth, getUserInterviews);

export default interviewRouter;
