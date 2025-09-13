import React from "react";
import { ArrowLeft, Building, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";

const RegistrationHeader = ({
  user,
  userRole,
  coordinators,
  onAddParticipant,
}) => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      className={`rounded-2xl p-6 mb-8 backdrop-blur-sm border ${
        theme === "dark"
          ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/20"
          : "bg-white/80 border-gray-200/50 shadow-2xl shadow-gray-900/10"
      }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate("/")}
            className={`p-3 rounded-xl transition-all duration-200 ${
              theme === "dark"
                ? "hover:bg-gray-800/80 text-gray-300 hover:text-white hover:scale-105"
                : "hover:bg-gray-100/80 text-gray-600 hover:text-gray-900 hover:scale-105"
            }`}>
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1
              className={`text-4xl font-bold bg-gradient-to-r ${
                theme === "dark"
                  ? "from-white via-gray-200 to-gray-300 text-transparent bg-clip-text"
                  : "from-gray-900 via-gray-700 to-gray-900 text-transparent bg-clip-text"
              }`}>
              College Registrations
              {userRole === "admin" && (
                <span className="text-2xl font-normal ml-3">
                  - Coordinator View
                </span>
              )}
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <Building
                className={`w-4 h-4 ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              />
              <p
                className={`text-lg font-medium ${
                  theme === "dark" ? "text-blue-300" : "text-blue-700"
                }`}>
                {user.college}
              </p>
              {userRole === "admin" && (
                <span
                  className={`ml-3 px-3 py-1 rounded-full text-xs font-medium ${
                    theme === "dark"
                      ? "bg-green-900/30 text-green-300"
                      : "bg-green-100 text-green-700"
                  }`}>
                  All Coordinators ({coordinators.length})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Add Participant Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={onAddParticipant}
            className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-105 ${
              theme === "dark"
                ? "bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-500 hover:to-green-500 text-white border-blue-500/50 shadow-lg shadow-blue-900/20"
                : "bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-500 hover:to-green-500 text-white border-blue-200 shadow-lg shadow-blue-500/10"
            }`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Participant
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegistrationHeader;
