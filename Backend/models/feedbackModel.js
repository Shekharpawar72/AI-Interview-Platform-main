import mongoose from "mongoose";

const questionBreakdownSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    feedback: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const feedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "interviews",
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    overallFeedback: { type: String, required: true },
    strengths: [String],
    areasForImprovement: [String],
    questionBreakdown: [questionBreakdownSchema],
  },
  { timestamps: true }
);

// Compound index for ownership-checked lookups
feedbackSchema.index({ interviewId: 1, userId: 1 });

const FeedbackModel =
  mongoose.models.Feedback || mongoose.model("Feedback", feedbackSchema);

export default FeedbackModel;
