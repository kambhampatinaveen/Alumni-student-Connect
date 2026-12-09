import React from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#C9A46B', '#E2C899', '#4E9F76', '#D48C46', '#9E7843', '#827A6E'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/30 p-3 rounded-xl shadow-xl text-xs">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] mb-0.5">{data?.name}</p>
        <p className="text-[#B8AFA2]">
          Alumni: <span className="font-mono-data font-bold text-[#E2C899]">{data?.value}</span> (
          {data?.payload?.percentage ?? 0}%)
        </p>
      </div>
    );
  }
  return null;
};

export default function IndustryPieChart({ data = [] }) {
  const chartData = Array.isArray(data) ? data.filter((d) => (d.count || 0) > 0) : [];

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="mb-3">
        <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Alumni by Industry</h3>
        <p className="text-xs text-[#827A6E]">Employment sector distribution</p>
      </div>

      <div className="w-full h-64 flex items-center justify-center">
        {chartData.length === 0 ? (
          <p className="text-xs text-[#827A6E]">No industry placement data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="industry"
                cx="50%"
                cy="45%"
                innerRadius={50}
                outerRadius={78}
                paddingAngle={3}
                stroke="#151311"
                strokeWidth={2}
              >
                {chartData.map((entry, idx) => (
                  <Cell key={`ind-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#B8AFA2' }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
