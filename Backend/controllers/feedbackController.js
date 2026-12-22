import mongoose from "mongoose";
import FeedbackModel from "../models/feedbackModel.js";
import InterviewModel from "../models/interviewFormModel.js";
import { analyzeTranscript } from "../utils/geminiai.js";

export const generateAndSaveFeedback = async (req, res) => {
  const { sessionId } = req.params;
  const { transcript } = req.body;
  const userId = req.user._id;

  if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
    return res
      .status(400)
      .json({ success: false, message: "A valid session ID is required." });
  }

  if (!Array.isArray(transcript) || transcript.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "A valid transcript is required." });
  }

  try {
    // Check interview ownership and existing feedback in parallel
    const [interview, existingFeedback] = await Promise.all([
      InterviewModel.findOne({ _id: sessionId, userId }).select("_id status").lean(),
      FeedbackModel.findOne({ interviewId: sessionId }).lean(),
    ]);

    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview session not found." });
    }

    if (existingFeedback) {
      return res.status(409).json({
        success: false,
        message: "Feedback for this session has already been generated.",
        feedback: existingFeedback,
      });
    }

    // Get validated analysis from Gemini
    const analysisResult = await analyzeTranscript(transcript);

    // Save feedback and update interview status in parallel
    const [newFeedback] = await Promise.all([
      FeedbackModel.create({
        interviewId: sessionId,
        userId,
        overallScore: analysisResult.overallScore,
        overallFeedback: analysisResult.overallFeedback,
        strengths: analysisResult.strengths,
        areasForImprovement: analysisResult.areasForImprovement,
        questionBreakdown: analysisResult.questionBreakdown,
      }),
      InterviewModel.updateOne(
        { _id: sessionId, userId },
        { $set: { status: "completed", isCompleted: true } }
      ),
    ]);

    return res.status(201).json({
      success: true,
      message: "Feedback generated successfully.",
      feedback: newFeedback,
    });
  } catch (error) {
    if (error.code === 11000) {
      const existing = await FeedbackModel.findOne({
        interviewId: sessionId,
        userId,
      }).lean();
      return res.status(409).json({
        success: false,
        message: "Feedback for this session has already been generated.",
        feedback: existing,
      });
    }
    console.error("Error in generateAndSaveFeedback:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get feedback by interview ID
export const getFeedback = async (req, res) => {
  try {
    const { interviewId } = req.params;
    const userId = req.user._id;

    if (!interviewId || !mongoose.Types.ObjectId.isValid(interviewId)) {
      return res
        .status(400)
        .json({ success: false, message: "A valid interview ID is required." });
    }

    const feedback = await FeedbackModel.findOne({ interviewId, userId }).lean();

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found for this session.",
      });
    }

    return res.status(200).json({ success: true, feedback });
  } catch (error) {
    console.error("Error fetching feedback:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Server error while fetching feedback." });
  }
};
