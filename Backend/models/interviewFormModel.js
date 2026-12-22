import mongoose from "mongoose";
const { Schema } = mongoose;

const InterviewFormSchema = new mongoose.Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    jobExperience: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      required: true,
      min: 1,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },
    techStack: {
      type: String,
      required: true,
      trim: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    resumePath: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Compound index for fast dashboard history queries
InterviewFormSchema.index({ userId: 1, status: 1, createdAt: -1 });

const InterviewModel =
  mongoose.models.interviews ||
  mongoose.model("interviews", InterviewFormSchema);
export default InterviewModel;
