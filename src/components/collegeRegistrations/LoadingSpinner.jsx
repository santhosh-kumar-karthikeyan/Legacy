import React from "react";
import { useTheme } from "../../contexts/ThemeContext";

const LoadingSpinner = () => {
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
