import React from "react";
import { useTheme } from "../../contexts/ThemeContext";

const StatisticsCard = ({
  icon: Icon,
  title,
  value,
  subtitle,
  children,
  gradient,
  iconColor,
}) => {
  const { theme } = useTheme();

  return (
    <div
      className={`p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 flex flex-col ${
        gradient ||
        (theme === "dark"
          ? "bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-800/30 hover:border-blue-700/50 shadow-lg shadow-blue-900/20"
          : "bg-gradient-to-br from-blue-50/80 to-blue-100/60 border-blue-200/50 hover:border-blue-300/50 shadow-lg shadow-blue-500/10")
      }`}>
      <div className="space-y-4">
        {/* Header with Icon */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${
                theme === "dark" ? "bg-blue-800/40" : "bg-blue-100"
              }`}>
              <Icon
                className={`w-5 h-5 ${
                  iconColor ||
                  (theme === "dark" ? "text-blue-300" : "text-blue-600")
                }`}
              />
            </div>
            <div>
              <p
                className={`text-xs font-medium uppercase tracking-wide ${
                  theme === "dark" ? "text-blue-300" : "text-blue-600"
                }`}>
                {title}
              </p>
              <p
                className={`text-2xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                {value}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        {children}

        {/* Subtitle */}
        {subtitle && (
          <p
            className={`text-sm ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatisticsCard;
