import React from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingUp } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/30 p-3 rounded-xl shadow-xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] border-b border-[#C9A46B]/16 pb-1 mb-1">
          {label} Summary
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

export default function EngagementLineChart({ data = [] }) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Engagement Trend</h3>
          <p className="text-xs text-[#827A6E]">Monthly active users &amp; activity volume</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#B8AFA2]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C9A46B]" /> Active
          </span>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#B8AFA2]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4E9F76]" /> Mentorship
          </span>
        </div>
      </div>

      <div className="w-full h-64 flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-[#827A6E] text-xs py-8">
            <TrendingUp className="w-8 h-8 mb-2 opacity-50" />
            <span>No engagement trend data available</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,107,0.12)" />
              <XAxis dataKey="month" stroke="#827A6E" fontSize={11} tickLine={false} />
              <YAxis stroke="#827A6E" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="activeUsers"
                name="Active Users"
                stroke="#C9A46B"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#C9A46B' }}
                activeDot={{ r: 6, stroke: '#E2C899', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="mentorshipSessions"
                name="Mentorship Sessions"
                stroke="#4E9F76"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#4E9F76' }}
                activeDot={{ r: 6, stroke: '#7FD1A6', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="eventAttendees"
                name="Event Attendees"
                stroke="#D48C46"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#D48C46' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
