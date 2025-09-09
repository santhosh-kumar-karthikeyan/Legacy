import React from "react";

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  onClick,
  theme = "light",
  className,
}) {
  const isDark = theme === "dark";
  const bgClass = isDark
    ? "bg-neutral-900 border-neutral-800 text-white"
    : "bg-white border-gray-100 text-gray-900";
  const titleClass = isDark ? "text-gray-300" : "text-gray-500";
  const subtitleClass = isDark ? "text-gray-400" : "text-gray-500";

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`group cursor-pointer p-4 rounded-2xl shadow-sm transition transform hover:-translate-y-1 hover:shadow-lg border ${bgClass} ${
        className || ""
      }`}>
      <div className="flex items-start justify-between">
        <div>
          <div className={`text-xs font-medium ${titleClass} mb-1`}>
            {title}
          </div>
          <div className="flex items-baseline gap-3">
            <div className="text-2xl font-semibold">{value}</div>
            {subtitle && (
              <div className={`text-xs ${subtitleClass}`}>{subtitle}</div>
            )}
          </div>
        </div>
        <div className="text-blue-500 opacity-90 group-hover:opacity-100">
          {icon}
        </div>
      </div>
    </div>
  );
}
