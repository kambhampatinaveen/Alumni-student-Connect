import React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';

const COLORS = ['#C9A46B', '#E2C899', '#4E9F76', '#D48C46', '#9E7843', '#827A6E'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/30 p-3 rounded-xl shadow-xl text-xs">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] mb-0.5">{label}</p>
        <p className="text-[#B8AFA2]">
          Alumni: <span className="font-mono-data font-bold text-[#E2C899]">{payload[0]?.value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function DepartmentBarChart({ data = [] }) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Department Alumni</h3>
          <p className="text-xs text-[#827A6E]">Distribution across academic departments</p>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25">
          Department Sync
        </span>
      </div>

      <div className="w-full h-64 flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-[#827A6E] text-xs py-8">
            <BarChart3 className="w-8 h-8 mb-2 opacity-50" />
            <span>No department data available</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,107,0.12)" vertical={false} />
              <XAxis
                dataKey="department"
                stroke="#B8AFA2"
                fontSize={11}
                tickLine={false}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis stroke="#827A6E" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
