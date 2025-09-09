import { useFormik } from "formik";
import { useState } from "react";
import { Mail, X, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { authAPI } from "../services/api";

export default function ForgotPassword({ onClose, onSuccess }) {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validate: validate,
    onSubmit: handleForgotPassword,
  });

  function validate(values) {
    const errors = {};
    if (!values.email) errors.email = "Email is required";
    else if (!/^[^\s@]+@mepcoeng\.ac\.in$/.test(values.email))
      errors.email = "Please enter a valid institution email";
    return errors;
  }

  async function handleForgotPassword(values) {
    setIsLoading(true);
    setMessage("");

    try {
      const response = await authAPI.forgotPassword(values.email);
      if (response.success) {
        setMessage(response.message);
        setTimeout(() => {
          onSuccess && onSuccess();
          onClose && onClose();
        }, 3000);
      } else {
        setMessage(response.message || "Failed to send reset email");
      }
    } catch {
      setMessage("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className={`fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4 z-50 ${
        theme === "dark" ? "bg-black/50" : "bg-black/30"
      }`}>
      <div
        className={`rounded-lg p-8 w-full max-w-md border transition-all duration-300 ${
          theme === "dark"
            ? "bg-gray-900 border-gray-700"
            : "bg-white border-gray-300"
        }`}>
        <div className="flex justify-between items-center mb-6">
          <h2
            className={`text-2xl font-semibold flex items-center gap-3 ${
              theme === "dark" ? "text-white" : "text-black"
            }`}>
            <Mail
              className={`w-6 h-6 ${
                theme === "dark" ? "text-white" : "text-black"
              }`}
            />
            Reset Password
          </h2>
          <button
            onClick={onClose}
            className={`rounded-lg p-1 transition-all duration-200 ${
              theme === "dark"
                ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
            }`}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {message && (
          <div
            className={`p-4 rounded-lg mb-6 text-sm flex items-start gap-3 border ${
              message.includes("sent") || message.includes("success")
                ? theme === "dark"
                  ? "bg-gray-800 text-green-400 border-gray-600"
                  : "bg-green-50 text-green-700 border-green-300"
                : theme === "dark"
                ? "bg-gray-800 text-red-400 border-gray-600"
                : "bg-red-50 text-red-700 border-red-300"
            }`}>
            {message.includes("sent") || message.includes("success") ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            )}
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={formik.handleSubmit} className="space-y-6">
          <fieldset className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-200" : "text-gray-700"
              }`}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder="someone@mepcoeng.ac.in"
              className={`border rounded-lg p-3 text-sm transition-all duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-gray-500 focus:ring-gray-500"
                  : "bg-white border-gray-300 text-black placeholder-gray-500 focus:border-gray-400 focus:ring-gray-400"
              }`}
              onChange={formik.handleChange}
              value={formik.values.email}
              onBlur={formik.handleBlur}
              disabled={isLoading}
            />
            {formik.touched.email && formik.errors.email && (
              <small
                className={`text-xs font-medium flex items-center gap-1 ${
                  theme === "dark" ? "text-red-400" : "text-red-600"
                }`}>
                <AlertCircle className="w-3 h-3" />
                {String(formik.errors.email)}
              </small>
            )}
          </fieldset>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border ${
              theme === "dark"
                ? "bg-white text-black border-gray-300 hover:bg-gray-100"
                : "bg-black text-white border-gray-700 hover:bg-gray-900"
            }`}>
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </span>
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
