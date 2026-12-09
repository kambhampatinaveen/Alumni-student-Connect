import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#C9A46B', '#E2C899', '#4E9F76', '#D48C46', '#9E7843'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/30 p-3 rounded-xl shadow-xl text-xs">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] mb-0.5">
          {payload[0]?.payload?.domain}
        </p>
        <p className="text-[#B8AFA2]">
          Requests: <span className="font-mono-data font-bold text-[#E2C899]">{payload[0]?.value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function MentorshipDomainBarChart({ data = [] }) {
  const chartData = Array.isArray(data) ? data.filter((d) => (d.count || 0) > 0) : [];

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="mb-3">
        <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Mentorship Domains</h3>
        <p className="text-xs text-[#827A6E]">Top guidance specialization tracks</p>
      </div>

      <div className="w-full h-64 flex items-center justify-center">
        {chartData.length === 0 ? (
          <p className="text-xs text-[#827A6E]">No mentorship domain tracks logged yet</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 16, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,107,0.12)" horizontal={false} />
              <XAxis type="number" stroke="#827A6E" fontSize={11} tickLine={false} />
              <YAxis
                type="category"
                dataKey="domain"
                width={105}
                stroke="#B8AFA2"
                fontSize={11}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                {chartData.map((entry, idx) => (
                  <Cell key={`dom-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
