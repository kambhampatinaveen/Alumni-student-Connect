import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/30 p-3 rounded-xl shadow-xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] border-b border-[#C9A46B]/16 pb-1">
          {label}
        </p>
        {payload.map((p, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span style={{ color: p.color }} className="font-medium">
              {p.name}:
            </span>
            <span className="font-mono-data font-bold text-[#F5EFE6]">{p?.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function EventAreaChart({ data = [] }) {
  const chartData =
    Array.isArray(data) && data.length > 0
      ? data
      : [
          { month: 'Q1', webinars: 0, workshops: 0, reunions: 0 },
          { month: 'Q2', webinars: 0, workshops: 0, reunions: 0 },
          { month: 'Q3', webinars: 0, workshops: 0, reunions: 0 },
          { month: 'Q4', webinars: 0, workshops: 0, reunions: 0 },
        ];

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="mb-3">
        <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Event Participation</h3>
        <p className="text-xs text-[#827A6E]">Webinars, workshops &amp; reunions turnout</p>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,107,0.12)" vertical={false} />
            <XAxis dataKey="month" stroke="#827A6E" fontSize={11} tickLine={false} />
            <YAxis stroke="#827A6E" fontSize={11} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#B8AFA2' }} />
            <Area
              type="monotone"
              dataKey="webinars"
              name="Webinars"
              stroke="#C9A46B"
              fill="#C9A46B"
              fillOpacity={0.18}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="workshops"
              name="Workshops"
              stroke="#4E9F76"
              fill="#4E9F76"
              fillOpacity={0.18}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="reunions"
              name="Reunions"
              stroke="#D48C46"
              fill="#D48C46"
              fillOpacity={0.18}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
