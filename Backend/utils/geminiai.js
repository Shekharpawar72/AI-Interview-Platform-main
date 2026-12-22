import { GoogleGenerativeAI } from "@google/generative-ai";

let cachedModel = null;

const getModel = () => {
  if (cachedModel) return cachedModel;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  cachedModel = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });
  return cachedModel;
};

const clampScore = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
};

const parseJsonResponse = (text) => {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned);
};

export async function generateQuestions(payload) {
  const { jobRole, techStack, difficulty, duration, jobExperience, company } =
    payload;

  const mins = Number(duration);
  let numQuestions;
  if (mins === 30) numQuestions = 5;
  else if (mins === 45) numQuestions = 8;
  else numQuestions = 12;

  const prompt = `
    You are an expert interview question generator.
    Create ${numQuestions} ${difficulty} interview questions
    for the role of ${jobRole} at ${company}.
    Experience Level: ${jobExperience} years
    Tech Stack: ${techStack}.
    Each question should be clear and concise.

    Provide your response as a valid JSON array ONLY, like this example:
    [
      {"id":1,"text":"Explain how closures work in JavaScript.","expectedSeconds":60},
      {"id":2,"text":"Describe your experience with React hooks.","expectedSeconds":45}
    ]
  `.trim();

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = parseJsonResponse(text);

    if (!Array.isArray(parsed)) {
      throw new Error("AI response was not a JSON array.");
    }

    return parsed
      .filter((item) => item && typeof item.text === "string" && item.text.trim())
      .map((item, idx) => ({
        id: idx + 1,
        text: item.text.trim(),
        expectedSeconds: Math.max(15, Number(item.expectedSeconds) || 60),
      }));
  } catch (error) {
    console.error("Error generating questions from Gemini:", error.message);
    throw new Error("Could not parse questions from the AI response.");
  }
}

export async function analyzeTranscript(transcript) {
  const prompt = `
    You are an expert AI interview coach. Your task is to analyze an interview transcript and provide constructive feedback.

    The user was given the following questions and provided these answers:
    ${transcript
      .map(
        (item, index) =>
          `Question ${index + 1}: ${item.question}\nAnswer ${index + 1}: ${
            item.answer || "(No answer provided)"
          }`
      )
      .join("\n\n")}

    Please analyze the user's performance.

    You MUST provide your analysis in the specified JSON format ONLY. Do not include any text or markdown formatting before or after the JSON object.
    The 'questionBreakdown' array MUST contain an entry for every question provided.
    For every entry in the 'questionBreakdown' array, you MUST include a 'score'.
    If an answer is blank, nonsensical, or you cannot determine a score, you MUST assign a score of 0.

    {
      "overallScore": <A numerical score from 0 to 100 for overall performance>,
      "overallFeedback": "<A 2-3 sentence summary of the user's performance>",
      "strengths": ["<A key strength>", "<Another key strength>"],
      "areasForImprovement": ["<A specific area for improvement>", "<Another area>"],
      "questionBreakdown": [
        {
          "question": "<The first question>",
          "answer": "<The user's answer>",
          "feedback": "<Specific feedback for this answer>",
          "score": <A numerical integer score from 0 to 100 for this specific answer.>
        }
      ]
    }
  `.trim();

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const analysis = parseJsonResponse(text);

    const questionBreakdown = Array.isArray(analysis.questionBreakdown)
      ? analysis.questionBreakdown.map((item) => ({
          question: String(item?.question || "").trim() || "Question",
          answer: String(item?.answer ?? ""),
          feedback:
            String(item?.feedback || "").trim() || "No feedback provided.",
          score: clampScore(item?.score),
        }))
      : [];

    return {
      overallScore: clampScore(analysis.overallScore),
      overallFeedback:
        String(analysis.overallFeedback || "").trim() ||
        "Analysis completed.",
      strengths: Array.isArray(analysis.strengths)
        ? analysis.strengths.map((s) => String(s).trim()).filter(Boolean)
        : [],
      areasForImprovement: Array.isArray(analysis.areasForImprovement)
        ? analysis.areasForImprovement
            .map((a) => String(a).trim())
            .filter(Boolean)
        : [],
      questionBreakdown,
    };
  } catch (error) {
    console.error("Error parsing Gemini analysis response:", error.message);
    throw new Error("Could not parse the analysis from the AI response.");
  }
}
