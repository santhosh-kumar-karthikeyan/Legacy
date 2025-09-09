import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";

export default function DeptBarChart({
  data = [],
  title = "Department Registrations",
  theme = "light",
  maxBars = 8,
}) {
  // data expected shape: [{ dept, male, female, unknown, total }, ...]
  const sorted = (data || [])
    .slice()
    .sort((a, b) => b.total - a.total)
    .slice(0, maxBars);

  // Prepare recharts data: ensure numbers
  const chartData = sorted.map((d) => ({
    name: d.dept || "Unknown",
    male: d.male || 0,
    female: d.female || 0,
  }));

  const maleColor = "#2563EB"; // blue-600
  const femaleColor = "#FB7185"; // rose-400

  if (!chartData || chartData.length === 0) {
    return (
      <div
        className={`w-full ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <h4 className="text-sm text-gray-500 mb-3">{title}</h4>
        <div
          className={`text-sm text-gray-400 ${
            theme === "dark" ? "text-gray-400" : "text-gray-500"
          }`}>
          No data
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
      <h4 className="text-sm text-gray-500 mb-3">{title}</h4>
      <div
        style={{ width: "100%", height: Math.max(260, 60 * chartData.length) }}>
        <ResponsiveContainer>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ left: 20, right: 20 }}
            barCategoryGap={12}>
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={160} />
            <Tooltip formatter={(v) => [v, "Registrations"]} />
            <Legend />
            <Bar dataKey="male" fill={maleColor} barSize={12}>
              <LabelList dataKey="male" position="right" formatter={(v) => v} />
            </Bar>
            <Bar dataKey="female" fill={femaleColor} barSize={12}>
              <LabelList
                dataKey="female"
                position="right"
                formatter={(v) => v}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
