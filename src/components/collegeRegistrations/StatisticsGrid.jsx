import React from "react";
import { Users, Trophy, Target, Calendar } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import StatisticsCard from "./StatisticsCard";

const StatisticsGrid = ({ stats }) => {
  const { theme } = useTheme();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Participants */}
      <StatisticsCard
        icon={Users}
        title="Total Participants"
        value={stats.total}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                Solo Players
              </span>
            </div>
            <span
              className={`font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              {stats.soloCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                Team Players
              </span>
            </div>
            <span
              className={`font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              {stats.teamCount}
            </span>
          </div>
        </div>
      </StatisticsCard>

      {/* Teams Statistics */}
      <StatisticsCard
        icon={Trophy}
        title="Total Teams"
        value={stats.totalTeams}
        gradient={
          theme === "dark"
            ? "bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-800/30 hover:border-green-700/50 shadow-lg shadow-green-900/20"
            : "bg-gradient-to-br from-green-50/80 to-green-100/60 border-green-200/50 hover:border-green-300/50 shadow-lg shadow-green-500/10"
        }
        iconColor={theme === "dark" ? "text-green-300" : "text-green-600"}>
        <div className="space-y-2">
          <div
            className={`w-full bg-gray-200 rounded-full h-2 ${
              theme === "dark" ? "bg-gray-700" : "bg-gray-200"
            }`}>
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{
                width: `${Math.min(
                  (stats.totalTeams / Math.max(stats.total, 1)) * 100,
                  100
                )}%`,
              }}></div>
          </div>
          <p
            className={`text-xs ${
              theme === "dark" ? "text-gray-400" : "text-gray-500"
            }`}>
            Team participation rate
          </p>
        </div>
      </StatisticsCard>

      {/* Gender Distribution */}
      <StatisticsCard
        icon={Target}
        title="Gender Distribution"
        value={`${
          stats.byGender.Male + stats.byGender.Female + stats.byGender.Other
        }`}
        gradient={
          theme === "dark"
            ? "bg-gradient-to-br from-purple-900/30 to-purple-800/20 border-purple-800/30 hover:border-purple-700/50 shadow-lg shadow-purple-900/20"
            : "bg-gradient-to-br from-purple-50/80 to-purple-100/60 border-purple-200/50 hover:border-purple-300/50 shadow-lg shadow-purple-500/10"
        }
        iconColor={theme === "dark" ? "text-purple-300" : "text-purple-600"}>
        <div className="space-y-2">
          {["Male", "Female", "Other"].map((gender) => (
            <div key={gender} className="flex items-center justify-between">
              <span
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                {gender}
              </span>
              <span
                className={`font-semibold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                {stats.byGender[gender] || 0}
              </span>
            </div>
          ))}
        </div>
      </StatisticsCard>

      {/* Level Distribution */}
      <StatisticsCard
        icon={Calendar}
        title="Academic Level"
        value={`${stats.byLevel.UG + stats.byLevel.PG + stats.byLevel.PhD}`}
        gradient={
          theme === "dark"
            ? "bg-gradient-to-br from-orange-900/30 to-orange-800/20 border-orange-800/30 hover:border-orange-700/50 shadow-lg shadow-orange-900/20"
            : "bg-gradient-to-br from-orange-50/80 to-orange-100/60 border-orange-200/50 hover:border-orange-300/50 shadow-lg shadow-orange-500/10"
        }
        iconColor={theme === "dark" ? "text-orange-300" : "text-orange-600"}>
        <div className="space-y-2">
          {["UG", "PG", "PhD"].map((level) => (
            <div key={level} className="flex items-center justify-between">
              <span
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                {level}
              </span>
              <span
                className={`font-semibold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                {stats.byLevel[level] || 0}
              </span>
            </div>
          ))}
        </div>
      </StatisticsCard>
    </div>
  );
};

export default StatisticsGrid;
