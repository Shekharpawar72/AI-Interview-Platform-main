import pyqQuestionsModel from "../models/pyqQuestionsModel.js";

const VALID_ROLES = new Set(["Tech", "Non-Tech"]);
const VALID_ROUNDS = new Set(["Coding", "Interview"]);

/* ================= ADMIN UPLOAD ================= */
export const uploadQuestions = async (req, res) => {
  try {
    const { company, role, round, timeRange, questions, college } = req.body;

    const cleanedQuestions = Array.isArray(questions)
      ? questions.map((q) => String(q).trim()).filter(Boolean)
      : [];

    if (
      !company?.trim() ||
      !VALID_ROLES.has(role) ||
      !VALID_ROUNDS.has(round) ||
      !timeRange?.trim() ||
      cleanedQuestions.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid company, role, round, time range, and questions.",
      });
    }

    const saved = await pyqQuestionsModel.create({
      college: college?.trim() || "IPS Academy",
      company: company.trim(),
      role,
      round,
      timeRange: timeRange.trim(),
      questions: cleanedQuestions,
    });

    return res.status(201).json({
      success: true,
      message: "Questions uploaded successfully",
      data: saved,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= STUDENT FETCH ================= */
export const getQuestions = async (req, res) => {
  try {
    const { company, role, round, limit } = req.query;

    const filter = {};
    if (company?.trim()) filter.company = company.trim();
    if (role?.trim()) filter.role = role.trim();
    if (round?.trim()) filter.round = round.trim();

    const parsedLimit = Math.min(Math.max(Number(limit) || 100, 1), 200);

    const questions = await pyqQuestionsModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(parsedLimit)
      .lean();

    return res.json({ success: true, data: questions });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
