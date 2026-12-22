import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    college: {
      type: String,
      default: "IPS Academy",
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["Tech", "Non-Tech"],
      required: true,
    },
    round: {
      type: String,
      enum: ["Coding", "Interview"],
      required: true,
    },
    timeRange: {
      type: String,
      required: true,
      trim: true,
    },
    questions: {
      type: [String],
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

questionSchema.index({ company: 1, role: 1, round: 1, createdAt: -1 });

export default mongoose.models.pyqQuestions ||
  mongoose.model("pyqQuestions", questionSchema);
