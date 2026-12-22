import { useState, useContext, useRef, useEffect } from "react";
import { AppContext } from "../../context/AppContext";

export default function UploadQuestionsForm() {
  const { backendUrl } = useContext(AppContext);
  const [formData, setFormData] = useState({
    company: "",
    role: "",
    round: "",
    timeRange: "",
  });
  const [questions, setQuestions] = useState([""]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", isError: false });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message, isError = false) => {
    setToast({ show: true, message, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(
      () => setToast({ show: false, message: "", isError: false }),
      2500
    );
  };

  const handleFieldChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleQuestionChange = (index, value) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? value : q)));
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, ""]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (uploading) return;

    const cleanedQuestions = questions.map((q) => q.trim()).filter(Boolean);
    if (
      !formData.company ||
      !formData.role ||
      !formData.round ||
      !formData.timeRange ||
      cleanedQuestions.length === 0
    ) {
      showToast("❌ Please fill out all fields and add at least one question", true);
      return;
    }

    setUploading(true);
    try {
      const response = await fetch(`${backendUrl}/api/questions/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          questions: cleanedQuestions,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Upload failed");
      }

      showToast("🚀 Questions uploaded successfully");
      setQuestions([""]);
      setFormData({ company: "", role: "", round: "", timeRange: "" });
    } catch (error) {
      showToast(`❌ ${error.message || "Upload failed"}`, true);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      {toast.show && (
        <div className="fixed top-6 right-6 z-50 animate-slide-in">
          <div
            className={`${
              toast.isError ? "bg-red-600" : "bg-green-600"
            } text-white px-5 py-3 rounded-lg shadow-lg`}
          >
            {toast.message}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center p-4">
        <form
          onSubmit={handleUpload}
          className="bg-white w-full max-w-2xl rounded-xl shadow-2xl shadow-blue-700 p-6 space-y-5 max-h-[85vh] overflow-hidden"
        >
          <h2 className="text-2xl font-semibold text-center text-blue-600">
            Upload Interview Questions
          </h2>

          <select
            name="company"
            value={formData.company}
            onChange={handleFieldChange}
            required
            className="w-full border p-2 rounded-lg"
          >
            <option value="">Select Company</option>
            <option>HotWax Systems</option>
            <option>Hoonartek</option>
            <option>Systango</option>
            <option>Zimetrics Technologies</option>
            <option>GammaEdge Technologies</option>
            <option>Jaro Education</option>
          </select>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              name="role"
              value={formData.role}
              onChange={handleFieldChange}
              required
              className="border p-2 rounded-lg"
            >
              <option value="">Role Type</option>
              <option>Tech</option>
              <option>Non-Tech</option>
            </select>

            <select
              name="round"
              value={formData.round}
              onChange={handleFieldChange}
              required
              className="border p-2 rounded-lg"
            >
              <option value="">Round</option>
              <option>Coding</option>
              <option>Interview</option>
            </select>
          </div>

          <select
            name="timeRange"
            value={formData.timeRange}
            onChange={handleFieldChange}
            required
            className="w-full border p-2 rounded-lg"
          >
            <option value="">Time Range</option>
            <option>15 Days</option>
            <option>1 Month</option>
            <option>3 Months</option>
            <option>6 Months</option>
          </select>

          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Questions</h3>
              <button
                type="button"
                onClick={addQuestion}
                className="text-blue-600 font-semibold"
              >
                + Add Question
              </button>
            </div>

            <div className="max-h-40 overflow-y-auto pr-2">
              {questions.map((q, index) => (
                <textarea
                  key={index}
                  value={q}
                  onChange={(e) => handleQuestionChange(index, e.target.value)}
                  placeholder={`Question ${index + 1}`}
                  className="w-full border p-2 rounded-lg mb-2"
                  rows="2"
                  required
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Questions"}
            </button>
          </div>
        </form>
      </div>

      <style>
        {`
          .animate-slide-in {
            animation: slideIn 0.4s ease-out;
          }
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </>
  );
}
