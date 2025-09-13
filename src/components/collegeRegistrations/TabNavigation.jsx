import React from "react";
import { User, Users } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const TabNavigation = ({ activeTab, setActiveTab, soloCount, teamCount }) => {
  const { theme } = useTheme();

  return (
    <div className="flex mb-6">
      <button
        onClick={() => setActiveTab("solo")}
        className={`flex items-center gap-2 px-6 py-3 rounded-l-xl transition-all duration-200 ${
          activeTab === "solo"
            ? theme === "dark"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-blue-600 text-white shadow-lg"
            : theme === "dark"
            ? "bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
        }`}>
        <User className="w-4 h-4" />
        <span>Solo ({soloCount})</span>
      </button>
      <button
        onClick={() => setActiveTab("team")}
        className={`flex items-center gap-2 px-6 py-3 rounded-r-xl transition-all duration-200 ${
          activeTab === "team"
            ? theme === "dark"
              ? "bg-green-600 text-white shadow-lg"
              : "bg-green-600 text-white shadow-lg"
            : theme === "dark"
            ? "bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
        }`}>
        <Users className="w-4 h-4" />
        <span>Teams ({teamCount})</span>
      </button>
    </div>
  );
};

export default TabNavigation;
