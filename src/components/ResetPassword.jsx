import { useFormik } from "formik";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Lock, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { authAPI } from "../services/api";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validate: validate,
    onSubmit: handleResetPassword,
  });

  function validate(values) {
    const errors = {};
    if (!values.password) errors.password = "Password is required";
    else if (values.password.length < 6)
      errors.password = "Password must be at least 6 characters";

    if (!values.confirmPassword)
      errors.confirmPassword = "Please confirm your password";
    else if (values.password !== values.confirmPassword)
      errors.confirmPassword = "Passwords do not match";

    return errors;
  }

  async function handleResetPassword(values) {
    setIsLoading(true);

    try {
      const response = await authAPI.resetPassword(token, values.password);
      if (response.success) {
        success("Password reset successful! Redirecting to login...");
        setTimeout(() => {
          navigate("/auth/signin");
        }, 2000);
      } else {
        error(response.message || "Failed to reset password");
      }
    } catch {
      error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      navigate("/auth/signin");
    }
  }, [token, navigate]);

  return (
    <main
      className={`min-h-screen flex items-center justify-center px-4 py-8 transition-all duration-500 ${
        theme === "dark" ? "bg-black" : "bg-white"
      }`}>
      {/* Enhanced gradient background with color theory */}
      <div
        className={`absolute inset-0 ${
          theme === "dark"
            ? "bg-gradient-to-br from-slate-900/80 via-blue-950/20 to-purple-950/30"
            : "bg-gradient-to-br from-white/40 via-blue-50/60 to-indigo-100/40"
        }`}></div>

      {/* Enhanced grid pattern with better visibility */}
      <div
        className={`absolute inset-0 bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_70%,transparent_110%)] ${
          theme === "dark"
            ? "bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] opacity-25"
            : "bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] opacity-30"
        }`}></div>

      {/* Enhanced glow effects with color theory */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 blur-3xl ${
          theme === "dark"
            ? "bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-transparent"
            : "bg-gradient-to-br from-blue-400/15 via-indigo-400/10 to-purple-400/5"
        }`}></div>

      {/* Additional accent glow */}
      <div
        className={`absolute bottom-0 right-0 w-72 h-72 blur-3xl ${
          theme === "dark"
            ? "bg-gradient-to-tl from-purple-500/8 via-indigo-500/4 to-transparent"
            : "bg-gradient-to-tl from-purple-300/12 via-pink-300/8 to-transparent"
        }`}></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Enhanced glass container with improved borders and shadows */}
        <div
          className={`rounded-lg p-8 space-y-6 border transition-all duration-300 ${
            theme === "dark"
              ? "bg-gray-900 border-gray-700"
              : "bg-white border-gray-300"
          }`}>
          {/* Header */}
          <div className="text-center">
            <h1
              className={`text-2xl sm:text-3xl font-semibold flex items-center justify-center ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              <Lock className="w-8 h-8 mr-3" />
              Reset Password
            </h1>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="password"
                className={`text-sm font-medium ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                New Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Enter new password"
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                  theme === "dark"
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-400 focus:border-white/30 focus:bg-white/10"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:bg-white"
                }`}
                onChange={formik.handleChange}
                value={formik.values.password}
                onBlur={formik.handleBlur}
                disabled={isLoading}
              />
              {formik.touched.password && formik.errors.password && (
                <p
                  className={`text-xs font-medium flex items-center gap-1 ${
                    theme === "dark" ? "text-red-400" : "text-red-600"
                  }`}>
                  <AlertCircle className="w-3 h-3" />
                  {String(formik.errors.password)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className={`text-sm font-medium ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Confirm new password"
                className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                  theme === "dark"
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-400 focus:border-white/30 focus:bg-white/10"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:bg-white"
                }`}
                onChange={formik.handleChange}
                value={formik.values.confirmPassword}
                onBlur={formik.handleBlur}
                disabled={isLoading}
              />
              {formik.touched.confirmPassword &&
                formik.errors.confirmPassword && (
                  <p
                    className={`text-xs font-medium flex items-center gap-1 ${
                      theme === "dark" ? "text-red-400" : "text-red-600"
                    }`}>
                    <AlertCircle className="w-3 h-3" />
                    {String(formik.errors.confirmPassword)}
                  </p>
                )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-6 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}>
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Resetting...
                </span>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
