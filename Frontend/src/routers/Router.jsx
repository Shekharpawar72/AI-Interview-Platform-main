import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Resumechecker from "../pages/Resumechecker";
import ContactUS from "../components/custom/ContactUs";

// Lazy-load secondary routes so the landing page loads only what it needs
const AuthContainer = lazy(() => import("../pages/AuthContainer"));
const EmailVerify = lazy(() => import("../pages/EmailVerify"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const ResumeScoreChecker = lazy(() =>
  import("../components/ResumeScoreChecker")
);
const AIInterviewForm = lazy(() => import("../components/AI-InterviewForm"));
const AIInterviewRules = lazy(() => import("../components/AI-InterviewRules"));
const InterviewPanel = lazy(() => import("../components/InterviewPanel"));
const Result = lazy(() => import("../components/result"));
const GetSuggestionsCard = lazy(() =>
  import("../components/GetSuggestionsCard")
);
const ResumeOptimizationTip = lazy(() =>
  import("../components/ResumeOptimizationTip")
);
const Dashboard = lazy(() => import("../components/custom/Dashboard"));
const TermsAndConditions = lazy(() =>
  import("../components/Termsandconditions")
);
const SupportDetail = lazy(() => import("../pages/SupportDetail"));
const SupportPage = lazy(() => import("../pages/Supportpage"));
const Disqualified = lazy(() => import("../components/Disqualified"));
const FeedbackForm = lazy(() => import("../components/FeedbackForm"));
const AdminAuth = lazy(() => import("../components/AdminPanel/AdminAuth"));
const PreviousQuestions = lazy(() => import("../pages/PreviousQuestions"));

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0b0f14] text-white">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-400">Loading...</p>
    </div>
  </div>
);

export default function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ai-interview-form" element={<AIInterviewForm />} />
        <Route path="/signup" element={<AuthContainer />} />
        <Route path="/signin" element={<AuthContainer />} />
        <Route path="/email-verify" element={<EmailVerify />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/rules" element={<AIInterviewRules />} />
        <Route path="/interview" element={<InterviewPanel />} />
        <Route path="/result" element={<Result />} />
        <Route path="/resume-score-checker" element={<ResumeScoreChecker />} />
        <Route path="/suggestions" element={<GetSuggestionsCard />} />
        <Route
          path="/resume-optimization-tips"
          element={<ResumeOptimizationTip />}
        />
        <Route path="/contact" element={<ContactUS />} />
        <Route path="/resume-checker" element={<Resumechecker />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/support/:category" element={<SupportDetail />} />
        <Route path="/disqualified" element={<Disqualified />} />
        <Route path="/feedback" element={<FeedbackForm />} />
        <Route path="/admin" element={<AdminAuth />} />
        <Route path="/previous-questions" element={<PreviousQuestions />} />
      </Routes>
    </Suspense>
  );
}
