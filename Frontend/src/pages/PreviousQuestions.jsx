import { useCallback, useEffect, useState, useContext } from "react";
import { AppContext } from "../context/AppContext";

const INITIAL_FILTERS = {
  company: "",
  role: "",
  round: "",
};

export default function PreviousQuestions() {
  const { backendUrl } = useContext(AppContext);
  const [data, setData] = useState([]);
  const [showPopup, setShowPopup] = useState(true);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const fetchQuestions = useCallback(
    async (activeFilters, signal) => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (activeFilters.company) params.set("company", activeFilters.company);
      if (activeFilters.role) params.set("role", activeFilters.role);
      if (activeFilters.round) params.set("round", activeFilters.round);

      try {
        const query = params.toString();
        const url = `${backendUrl}/api/questions${query ? `?${query}` : ""}`;
        const res = await fetch(url, { signal });
        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load questions.");
        }

        setData(json.data || []);
        setSearched(true);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to fetch questions right now.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [backendUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchQuestions(INITIAL_FILTERS, controller.signal);
    return () => controller.abort();
  }, [fetchQuestions]);

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchQuestions(INITIAL_FILTERS);
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-[#020617] text-white">
      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
          <div className="relative w-full max-w-lg bg-white text-gray-800 rounded-xl shadow-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setShowPopup(false)}
              className="absolute top-3 right-4 text-gray-500 hover:text-black text-xl"
              aria-label="Close"
            >
              ✕
            </button>

            <h2 className="text-xl sm:text-2xl font-bold text-blue-600 mb-4">
              Important Information
            </h2>

            <p className="text-gray-700 text-sm sm:text-base">
              These questions are collected from students who attended
              <b> on-campus placement interviews</b>.
            </p>

            <p className="text-gray-700 mt-3 text-sm sm:text-base">
              More questions will be added as students share experiences.
            </p>

            <p className="text-gray-700 mt-3 text-sm sm:text-base">
              Use these questions to prepare before your interview rounds.
            </p>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPopup(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className="w-full lg:w-80 bg-[#0f172a] border-b lg:border-b-0 lg:border-r border-gray-800 p-6 lg:sticky lg:top-0 lg:h-screen">
        <h2 className="text-xl sm:text-2xl font-bold text-blue-500 mb-6">
          Filters
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
          <div>
            <label className="text-sm text-gray-400">Company</label>
            <select
              value={filters.company}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, company: e.target.value }))
              }
              className="w-full mt-1 bg-[#020617] border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="">Select Company</option>
              <option>HotWax Systems</option>
              <option>Hoonartek</option>
              <option>Systango</option>
              <option>Zimetrics Technologies</option>
              <option>GammaEdge Technologies</option>
              <option>Jaro Education</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-400">Role</label>
            <select
              value={filters.role}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, role: e.target.value }))
              }
              className="w-full mt-1 bg-[#020617] border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="">Select Role</option>
              <option>Tech</option>
              <option>Non-Tech</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-400">Round</label>
            <select
              value={filters.round}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, round: e.target.value }))
              }
              className="w-full mt-1 bg-[#020617] border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="">Select Round</option>
              <option>Coding</option>
              <option>Interview</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => fetchQuestions(filters)}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 transition py-2 rounded-lg font-medium shadow-md disabled:opacity-50"
            >
              {loading ? "Loading..." : "Search Questions"}
            </button>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex-1 lg:overflow-y-auto p-6 sm:p-8 lg:p-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-500 mb-8">
          Previous Asked Questions
        </h1>

        {error && (
          <div className="mb-6 bg-red-900/30 border border-red-500/40 text-red-300 rounded-lg p-4 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {loading && (
            <p className="text-gray-400 text-sm">Loading questions...</p>
          )}

          {!loading && searched && data.length === 0 && (
            <div className="flex justify-center items-center h-[300px]">
              <div className="text-center bg-[#111827] border border-gray-700 rounded-2xl px-8 py-10 shadow-xl max-w-md">
                <div className="flex justify-center mb-4">
                  <div className="w-14 h-14 flex items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30">
                    <span className="text-2xl">🔍</span>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-semibold text-white mb-2">
                  No Results Found
                </h2>

                <p className="text-gray-400 text-sm">
                  No questions found for selected filters.
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}

          {!loading &&
            data.map((item) => (
              <div
                key={item._id}
                className="bg-[#0f172a] border border-gray-800 rounded-xl p-5 sm:p-6 hover:border-blue-500 transition shadow-lg"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-2">
                  <h3 className="text-lg sm:text-xl font-semibold text-blue-400">
                    {item.company}
                  </h3>

                  <span className="text-xs bg-blue-600 px-3 py-1 rounded-full w-fit">
                    {item.round}
                  </span>
                </div>

                <p className="text-sm text-gray-400 mb-4">
                  Role: {item.role} • Asked: {item.timeRange} ago
                </p>

                <ul className="list-disc ml-5 space-y-2 text-gray-200 text-sm sm:text-base">
                  {item.questions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
