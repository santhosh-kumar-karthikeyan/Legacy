import React from "react";
import { Users } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const CoordinatorBanner = ({ user, userRole }) => {
  const { theme } = useTheme();

  if (userRole !== "admin") return null;

  return (
    <div
      className={`rounded-xl p-4 mb-6 border-l-4 ${
        theme === "dark"
          ? "bg-blue-900/20 border-blue-400 border-l-blue-400"
          : "bg-blue-50 border-blue-200 border-l-blue-500"
      }`}>
      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-lg ${
            theme === "dark" ? "bg-blue-800/40" : "bg-blue-100"
          }`}>
          <Users
            className={`w-5 h-5 ${
              theme === "dark" ? "text-blue-300" : "text-blue-600"
            }`}
          />
        </div>
        <div>
          <h3
            className={`font-semibold text-sm ${
              theme === "dark" ? "text-blue-200" : "text-blue-800"
            }`}>
            Coordinator View Active
          </h3>
          <p
            className={`text-sm mt-1 ${
              theme === "dark" ? "text-blue-300" : "text-blue-700"
            }`}>
            You're viewing registrations from all coordinators at {user.college}
            . Use the "Coordinator" filter to see specific registrations or
            filter by "My Registrations" to see only yours.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoordinatorBanner;
