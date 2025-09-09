import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { CheckCircle, X, Mail, Loader2 } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { authAPI } from "../services/api";

export default function EmailVerification() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [status, setStatus] = useState("verifying"); // "verifying", "success", "error"
  const [message, setMessage] = useState("Verifying your email...");

  const hasVerified = useRef(false);
  useEffect(() => {
    const verifyEmail = async () => {
      if (hasVerified.current) return;
      if (!token) {
        setStatus("error");
        setMessage("Invalid verification link");
        return;
      }
      hasVerified.current = true;
      console.log("Verifying token: ", token);
      try {
        const response = await authAPI.verifyEmail(token);
        console.log("Verification response: ", response);
        if (response.success) {
          setStatus("success");
          setMessage(response.message);
        } else {
          setStatus("error");
          setMessage(response.message || "Verification failed");
          console.error("Verification failed: ", response);
        }
      } catch (error) {
        setStatus("error");
        setMessage("An error occurred during verification");
        console.error("Verification error: ", error);
      }
    };

    verifyEmail();
  }, [token]);

  const handleGoToLogin = () => {
    navigate("/auth/signin");
  };

  return (
    <main
      className={`min-h-screen flex flex-col justify-center items-center p-4 sm:p-5 transition-all duration-500 ${
        theme === "dark" ? "bg-black" : "bg-white"
      }`}>
      <section
        className={`relative z-10 p-8 sm:p-12 w-full max-w-md space-y-6 rounded-lg border transition-all duration-300 ${
          theme === "dark"
            ? "bg-gray-900 border-gray-700"
            : "bg-white border-gray-300"
        }`}>
        <header
          className={`flex justify-center items-center text-2xl sm:text-3xl font-semibold ${
            theme === "dark" ? "text-white" : "text-black"
          }`}>
          <Mail
            className={`w-8 h-8 mr-3 ${
              theme === "dark" ? "text-white" : "text-black"
            }`}
          />
          Email Verification
        </header>

        <div className="text-center space-y-4">
          {status === "verifying" && (
            <div className="flex flex-col items-center gap-4">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-600 text-white"
                    : "bg-gray-100 border-gray-300 text-black"
                }`}>
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <p
                className={
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }>
                {message}
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center gap-4">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-lg ${
                  theme === "dark"
                    ? "bg-gray-800 text-green-400"
                    : "bg-green-50 text-green-600"
                }`}>
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-green-400">{message}</p>
                <p className="text-sm text-gray-400">
                  You can now proceed to login
                </p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center gap-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 text-red-400">
                <X className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-red-400">{message}</p>
                <p className="text-sm text-gray-400">
                  Please check your verification link or try again
                </p>
              </div>
            </div>
          )}
        </div>

        {(status === "success" || status === "error") && (
          <div className="flex flex-col gap-3">
            <button
              onClick={handleGoToLogin}
              className={`w-full py-3 px-4 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}>
              Go to Login
            </button>

            {status === "error" && (
              <Link
                to="/auth/signup"
                className="text-center text-sm underline transition-colors duration-200 text-gray-400 hover:text-gray-200">
                Don't have an account? Sign up
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
