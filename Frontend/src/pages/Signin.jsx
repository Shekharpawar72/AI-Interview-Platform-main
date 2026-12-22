import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { AppContext } from "../context/AppContext";

function Signin({ onToggle }) {
  const { backendUrl, setIsLoggedIn, setUser, setAuthToken } =
    useContext(AppContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password.trim()) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const response = await fetch(`${backendUrl}/api/auth/signin`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        if (data.token) setAuthToken(data.token);
        alert("Login successful!");
        setIsLoggedIn(true);
        setUser(data.user);
        navigate("/");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      alert("Please enter your email address.");
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(`${backendUrl}/api/auth/send-reset-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await response.json();

      if (data.success) {
        alert("A password reset OTP has been sent to your email.");
        setIsForgotModalOpen(false);
        navigate("/reset-password", { state: { email: forgotEmail.trim() } });
      } else {
        alert(
          data.message || "Failed to send OTP. Please check the email address."
        );
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center opacity-75 text-white relative">
        <div className="absolute inset-0 opacity-30" />

        <div className="relative shadow-[0_0_25px_rgba(59,130,246,0.9)] border border-white/10 bg-gradient-to-r from-[#0b0f14] via-[#0b0f14] to-[#0a0e14] w-[90%] max-w-md rounded-2xl p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex space-x-2 bg-[#2a2a2a] rounded-full p-1">
              <button
                type="button"
                onClick={onToggle}
                className="px-4 py-1 text-sm font-semibold text-white"
              >
                Sign up
              </button>
              <button
                type="button"
                className="px-4 py-1 text-sm font-semibold bg-white text-black rounded-full"
              >
                Sign in
              </button>
            </div>
          </div>

          <h2 className="text-xl font-semibold mb-4">
            Welcome <span className="text-blue-500">Back</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] p-3 rounded-md outline-none placeholder:text-gray-400"
              />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] p-3 pr-10 rounded-md outline-none placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            <div className="text-right mt-4">
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(true)}
                className="text-sm text-gray-400 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-white text-black font-semibold py-3 rounded-md hover:bg-gray-200 transition disabled:opacity-50"
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="text-xs text-white mt-6 text-center">
            By signing in, you agree to our{" "}
            <Link to="/terms" className="underline">
              Terms & Service
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-[#1E1E1E] p-8 rounded-2xl w-[90%] max-w-md shadow-[0_0_25px_rgba(59,130,246,0.9)]">
            <h3 className="text-xl font-semibold mb-4">Reset Password</h3>
            <p className="text-gray-400 mb-6">
              Enter your email address and we will send you an OTP to reset your
              password.
            </p>
            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full bg-[#2a2a2a] p-3 rounded-md outline-none placeholder:text-gray-400 mb-4"
              />
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="w-full bg-[#2a2a2a] text-white font-semibold py-3 rounded-md hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-black font-semibold py-3 rounded-md hover:bg-gray-200 transition disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Signin;
