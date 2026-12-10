import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw, TrendingUp } from 'lucide-react';

const SERIES = [
  { key: 'activeUsers', name: 'Active Users', color: '#38BDF8', dash: undefined },
  { key: 'mentorships', name: 'Mentorships', color: '#34D399', dash: '6 3' },
  { key: 'events', name: 'Events', color: '#F59E0B', dash: '2 3' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/35 p-3 rounded-xl shadow-2xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6] border-b border-[#C9A46B]/16 pb-1 mb-1">
          {label} Summary
        </p>
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-4">
            <span style={{ color: p.color }} className="font-medium">
              {p.name}:
            </span>
            <span className="font-mono-data font-bold text-[#F5EFE6]">{p?.value ?? 0}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function EngagementLineChart({ data = [] }) {
  const [hidden, setHidden] = useState([]);
  const [recentOnly, setRecentOnly] = useState(false);

  const normalized = useMemo(() => {
    if (!Array.isArray(data)) return [];
    const mapped = data.map((d) => ({
      month: d.month || '',
      activeUsers: Number(d.activeUsers ?? 0),
      mentorships: Number(d.mentorships ?? d.mentorshipSessions ?? 0),
      events: Number(d.events ?? d.eventAttendees ?? 0),
    }));
    return recentOnly && mapped.length > 3 ? mapped.slice(-3) : mapped;
  }, [data, recentOnly]);

  const hasData = normalized.length > 0;
  const visibleSeries = SERIES.filter((s) => !hidden.includes(s.key));

  const toggleSeries = (key) => {
    setHidden((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= SERIES.length - 1) return prev;
      return [...prev, key];
    });
  };

  const reset = () => {
    setHidden([]);
    setRecentOnly(false);
  };

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Engagement Trend</h3>
          <p className="text-xs text-[#827A6E]">Monthly active users, mentorships &amp; events</p>
        </div>

        <div className="flex items-center gap-1.5">
          {Array.isArray(data) && data.length > 3 && (
            <button
              type="button"
              onClick={() => setRecentOnly((r) => !r)}
              className="px-2 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              {recentOnly ? 'All Months' : 'Last 3M'}
            </button>
          )}
          {(hidden.length > 0 || recentOnly) && (
            <button
              type="button"
              onClick={reset}
              aria-label="Reset engagement chart"
              className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Distinct Color + Line Style Filter Legend */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {SERIES.map((s) => {
          const isHidden = hidden.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              aria-pressed={!isHidden}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition-opacity cursor-pointer ${
                isHidden
                  ? 'opacity-40 border-[#C9A46B]/12 bg-[#12100E] text-[#827A6E]'
                  : 'border-[#C9A46B]/25 bg-[#181512] text-[#F5EFE6]'
              }`}
            >
              <span
                className="w-4 h-0.5 inline-block"
                style={{
                  borderTop: `2px ${s.dash ? (s.dash === '2 3' ? 'dotted' : 'dashed') : 'solid'} ${
                    s.color
                  }`,
                }}
              />
              <span>{s.name}</span>
            </button>
          );
        })}
      </div>

      <div className="w-full h-60 flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-[#827A6E] text-xs py-8">
            <TrendingUp className="w-8 h-8 mb-2 opacity-50" />
            <span>No engagement trend data available</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={normalized} margin={{ top: 10, right: 12, left: -12, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,107,0.12)" />
              <XAxis
                dataKey="month"
                stroke="#B8AFA2"
                fontSize={11}
                tickLine={false}
                label={{
                  value: 'Month',
                  position: 'insideBottom',
                  offset: -10,
                  fill: '#827A6E',
                  fontSize: 10,
                }}
              />
              <YAxis
                stroke="#827A6E"
                fontSize={11}
                tickLine={false}
                allowDecimals={false}
                label={{
                  value: 'Count',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 18,
                  fill: '#827A6E',
                  fontSize: 10,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              {visibleSeries.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2.4}
                  strokeDasharray={s.dash}
                  dot={{ r: 3.5, fill: s.color }}
                  activeDot={{ r: 6, stroke: '#F5EFE6', strokeWidth: 1.5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
