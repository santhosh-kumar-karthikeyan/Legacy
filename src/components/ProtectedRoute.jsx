import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { Navigate, useLocation } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function ProtectedRoute({
  children,
  adminOnly = false,
  superAdminOnly = false,
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center relative overflow-hidden transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={`absolute inset-0 ${
              theme === "dark"
                ? "bg-gradient-to-br from-black via-gray-950 to-black"
                : "bg-gradient-to-br from-white via-gray-50 to-white"
            }`}></div>

          <div
            className={`absolute inset-0 opacity-20 ${
              theme === "dark"
                ? "bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)]"
                : "bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)]"
            } bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]`}></div>

          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 blur-3xl ${
              theme === "dark"
                ? "bg-gradient-to-br from-white/5 via-transparent to-transparent"
                : "bg-gradient-to-br from-blue-500/5 via-transparent to-transparent"
            }`}></div>
        </div>

        <div className="relative z-10">
          <div
            className={`w-8 h-8 border-2 border-t-transparent rounded-full animate-spin ${
              theme === "dark" ? "border-white" : "border-gray-900"
            }`}></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  if (adminOnly && user?.role !== "admin") {
    return (
      <div
        className={`min-h-screen flex items-center justify-center relative overflow-hidden transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={`absolute inset-0 ${
              theme === "dark"
                ? "bg-gradient-to-br from-black via-gray-950 to-black"
                : "bg-gradient-to-br from-white via-gray-50 to-white"
            }`}></div>

          <div
            className={`absolute inset-0 opacity-20 ${
              theme === "dark"
                ? "bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)]"
                : "bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)]"
            } bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]`}></div>

          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 blur-3xl ${
              theme === "dark"
                ? "bg-gradient-to-br from-red-500/10 via-transparent to-transparent"
                : "bg-gradient-to-br from-red-500/10 via-transparent to-transparent"
            }`}></div>
        </div>

        <div className="relative z-10 max-w-md mx-auto p-8">
          <div
            className={`p-8 rounded-2xl border backdrop-blur-md ${
              theme === "dark"
                ? "bg-white/[0.02] border-white/10 text-white"
                : "bg-white/80 border-gray-200 text-gray-900"
            }`}>
            <div className="text-center">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 ${
                  theme === "dark"
                    ? "bg-red-500/10 text-red-400"
                    : "bg-red-50 text-red-500"
                }`}>
                <ShieldAlert className="w-8 h-8" />
              </div>

              <h2
                className={`text-2xl font-bold mb-3 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Access Denied
              </h2>

              <p
                className={`text-sm mb-6 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                You don't have permission to access this page. Admin access is
                required.
              </p>

              <button
                onClick={() => window.history.back()}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] ${
                  theme === "dark"
                    ? "bg-white text-black hover:bg-gray-100"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}>
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (superAdminOnly && !user?.isSuperAdmin) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center relative overflow-hidden transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={`absolute inset-0 ${
              theme === "dark"
                ? "bg-gradient-to-br from-black via-gray-950 to-black"
                : "bg-gradient-to-br from-white via-gray-50 to-white"
            }`}></div>

          <div
            className={`absolute inset-0 opacity-20 ${
              theme === "dark"
                ? "bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)]"
                : "bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)]"
            } bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]`}></div>

          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 blur-3xl ${
              theme === "dark"
                ? "bg-gradient-to-br from-red-500/10 via-transparent to-transparent"
                : "bg-gradient-to-br from-red-500/10 via-transparent to-transparent"
            }`}></div>
        </div>

        <div className="relative z-10 max-w-md mx-auto p-8">
          <div
            className={`p-8 rounded-2xl border backdrop-blur-md ${
              theme === "dark"
                ? "bg-white/[0.02] border-white/10 text-white"
                : "bg-white/80 border-gray-200 text-gray-900"
            }`}>
            <div className="text-center">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 ${
                  theme === "dark"
                    ? "bg-red-500/10 text-red-400"
                    : "bg-red-50 text-red-500"
                }`}>
                <Crown className="w-8 h-8" />
              </div>

              <h2
                className={`text-2xl font-bold mb-3 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Access Denied
              </h2>

              <p
                className={`text-sm mb-6 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                You don't have permission to access this page. Super admin
                access is required.
              </p>

              <button
                onClick={() => window.history.back()}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] ${
                  theme === "dark"
                    ? "bg-white text-black hover:bg-gray-100"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}>
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
