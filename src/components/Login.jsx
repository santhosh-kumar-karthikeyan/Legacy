import { useFormik } from "formik";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import ForgotPassword from "./ForgotPassword";
import { Mail, Lock, AlertCircle } from "lucide-react";
import LiveLoginFestivalBackground from "./LiveLoginFestivalBackground";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { success, error } = useToast();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const location = useLocation();
  const unverified = location.state?.notVerified;

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validate: validate,
    onSubmit: authenticate,
  });

  function validate(values) {
    const errors = {};
    if (!values.email) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      errors.email = "Please enter a valid email address";
    if (!values.password) errors.password = "Password is required";
    else if (values.password.length <= 3)
      errors.password = "Password cannot be less than 4 characters.";
    return errors;
  }

  async function authenticate(values) {
    setIsLoading(true);

    const result = await login(values);
    if (result.success) {
      success("Login successful! Redirecting...");
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } else {
      error(result.message);
    }
    setIsLoading(false);
  }

  if (showForgotPassword) {
    return <ForgotPassword onBack={() => setShowForgotPassword(false)} />;
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center">
      <LiveLoginFestivalBackground
        theme={"dark"}            // or from your ThemeContext
        intensity={1}
        spotlight={{ xPct: 50, yPct: 40, radius: 420 }}
        accent="#66e3ff"         // optional: your brand accent for the mandala
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border
                      backdrop-blur-md p-6
                      bg-white/70 dark:bg-neutral-900/70
                      border-gray-200/50 dark:border-neutral-800/60">
      
      <div className="w-full max-w-md">
        {/* Modern glass-morphism container */}
        <div
          className={`rounded-2xl p-8 space-y-8 border backdrop-blur-sm transition-all duration-300 ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/50"
              : "bg-white/90 border-gray-200/50 shadow-2xl shadow-gray-900/10"
          }`}>
          
          {/* Minimalist header */}
          <div className="text-center space-y-6">
            <div className="space-y-3">
              <h1
                className={`text-2xl font-bold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Welcome Back
              </h1>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                Sign in to your Legacy 2025 account
              </p>
            </div>
          </div>

          {/* Verification Notice */}
          {unverified && (
            <div
              className={`p-4 rounded-xl border-l-4 ${
                theme === "dark"
                  ? "bg-yellow-900/20 border-yellow-500 text-yellow-200"
                  : "bg-yellow-50 border-yellow-400 text-yellow-800"
              }`}>
              <div className="flex items-center">
                <AlertCircle className="w-4 h-4 mr-3" />
                <p className="text-sm font-medium">
                  Please verify your email before signing in
                </p>
              </div>
            </div>
          )}

          {/* Sleek form design */}
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                    theme === "dark" ? "text-gray-500" : "text-gray-400"
                  }`}
                  strokeWidth={1.5}
                />
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="your.email@gmail.com"
                  className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                  }`}
                  onChange={formik.handleChange}
                  value={formik.values.email}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                />
              </div>
              {formik.touched.email && formik.errors.email && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {formik.errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Password
              </label>
              <div className="relative">
                <Lock
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                    theme === "dark" ? "text-gray-500" : "text-gray-400"
                  }`}
                  strokeWidth={1.5}
                />
                <input
                  type="password"
                  name="password"
                  id="password"
                  placeholder="Enter your password"
                  className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                  }`}
                  onChange={formik.handleChange}
                  value={formik.values.password}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                />
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {formik.errors.password}
                </p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className={`text-xs font-medium hover:underline transition-colors ${
                  theme === "dark" ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-gray-900"
                }`}>
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-xl font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-gray-900 disabled:bg-gray-700 disabled:text-gray-400"
                  : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white disabled:bg-gray-400 disabled:text-gray-200"
              }`}>
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="text-center pt-4">
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
              Don't have an account?{" "}
              <Link
                to="/auth/signup"
                className={`font-medium hover:underline transition-colors ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
