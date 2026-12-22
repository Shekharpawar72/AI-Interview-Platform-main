import fs from "node:fs/promises";
import InterviewModel from "../models/interviewFormModel.js";
import { generateQuestions } from "../utils/geminiai.js";

const VALID_DIFFICULTIES = new Set(["Easy", "Medium", "Hard"]);

export const submitInterviewForm = async (req, res) => {
  const {
    company,
    jobRole,
    jobExperience,
    duration,
    difficulty,
    techStack,
  } = req.body;
  const resume = req.file;
  const userId = req.user._id;

  const cleanupFile = async () => {
    if (resume?.path) {
      await fs.unlink(resume.path).catch(() => {});
    }
  };

  const parsedExperience = Number(jobExperience);
  const parsedDuration = Number(duration);

  if (
    !company?.trim() ||
    !jobRole?.trim() ||
    jobExperience === undefined ||
    !Number.isFinite(parsedExperience) ||
    parsedExperience < 0 ||
    !duration ||
    !Number.isFinite(parsedDuration) ||
    parsedDuration <= 0 ||
    !difficulty ||
    !VALID_DIFFICULTIES.has(difficulty) ||
    !techStack?.trim() ||
    !resume
  ) {
    await cleanupFile();
    return res
      .status(400)
      .json({ success: false, message: "Missing or invalid required fields" });
  }

  try {
    // Generate questions before saving so failed AI calls don't leave orphaned records
    const questions = await generateQuestions({
      company: company.trim(),
      jobRole: jobRole.trim(),
      jobExperience: parsedExperience,
      duration: parsedDuration,
      difficulty,
      techStack: techStack.trim(),
    });

    const interviewData = await InterviewModel.create({
      userId,
      company: company.trim(),
      jobRole: jobRole.trim(),
      jobExperience: parsedExperience,
      duration: parsedDuration,
      difficulty,
      techStack: techStack.trim(),
      resumePath: resume.path,
    });

    const introQues = {
      id: 1,
      text: "Tell me about yourself.",
      expectedSeconds: 90,
    };

    const finalQuestions = [introQues];
    if (Array.isArray(questions)) {
      questions.forEach((q, index) => {
        finalQuestions.push({
          ...q,
          id: index + 2,
        });
      });
    }

    return res.status(201).json({
      success: true,
      message: "Interview form submitted successfully",
      questions: finalQuestions,
      sessionId: interviewData._id,
    });
  } catch (error) {
    await cleanupFile();
    console.error("Error in submitInterviewForm:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get authenticated user's completed interviews
export const getUserInterviews = async (req, res) => {
  try {
    const userId = req.user._id;

    const interviews = await InterviewModel.find({
      userId,
      status: "completed",
    })
      .select("company jobRole jobExperience duration difficulty status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, interviews });
  } catch (error) {
    console.error("Error fetching user interviews:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch interviews." });
  }
};
