import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function MiniPie({ values = [], colors = [] }) {
  // Expect values as [boys, girls]
  const boys = values[0] || 0;
  const girls = values[1] || 0;
  const data = [
    { name: "Boys", value: boys },
    { name: "Girls", value: girls },
  ];
  const palette = colors && colors.length ? colors : ["#2563EB", "#FB7185"];

  return (
    <div style={{ width: 260 }} className="flex items-center gap-4">
      <div style={{ width: 120, height: 120 }}>
        <PieChart width={120} height={120}>
          <Pie
            data={data}
            dataKey="value"
            innerRadius={36}
            outerRadius={52}
            paddingAngle={4}
            startAngle={90}
            endAngle={-270}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={palette[index % palette.length]}
              />
            ))}
          </Pie>
          <Tooltip formatter={(v) => [v, "Registrations"]} />
        </PieChart>
      </div>
      <div className="text-sm leading-snug max-w-[120px]">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-3 h-3"
            style={{ background: palette[0] }}
          />{" "}
          Boys: <strong className="ml-2">{boys}</strong>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span
            className="inline-block w-3 h-3"
            style={{ background: palette[1] }}
          />{" "}
          Girls: <strong className="ml-2">{girls}</strong>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Pie shows male vs female registrations only. Other/unknown genders
          excluded for clarity.
        </div>
      </div>
    </div>
  );
}
