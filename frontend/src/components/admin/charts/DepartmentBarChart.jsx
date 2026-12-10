import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownUp, BarChart3, RotateCcw } from 'lucide-react';

const COLORS = ['#38BDF8', '#34D399', '#F59E0B', '#A78BFA', '#FB7185', '#2DD4BF', '#F97316'];

const CustomTooltip = ({ active, payload, total }) => {
  if (active && payload && payload.length) {
    const item = payload[0]?.payload || {};
    const val = Number(payload[0]?.value || 0);
    const pct = total > 0 ? Number(((val / total) * 100).toFixed(1)) : 0;
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/35 p-3 rounded-xl shadow-2xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6]">{item.department}</p>
        <p className="text-[#B8AFA2]">
          Alumni:{' '}
          <span className="font-mono-data font-bold text-[#E2C899]">{val.toLocaleString()}</span>{' '}
          <span className="text-[#827A6E]">({pct}%)</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function DepartmentBarChart({ data = [] }) {
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedDept, setSelectedDept] = useState(null);

  const normalized = useMemo(() => {
    const items = Array.isArray(data) ? data : [];
    const list = items.map((d) => ({
      department: d.department || 'Other',
      count: Number(d.count) || 0,
    }));
    if (sortDesc) list.sort((a, b) => b.count - a.count);
    return list;
  }, [data, sortDesc]);

  const total = useMemo(
    () => normalized.reduce((sum, d) => sum + d.count, 0),
    [normalized]
  );

  const hasData = normalized.length > 0;

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Department Alumni</h3>
            <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25">
              Total: {total.toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-[#827A6E]">Distribution across academic departments</p>
        </div>

        <div className="flex items-center gap-1.5">
          {hasData && (
            <button
              type="button"
              onClick={() => setSortDesc((s) => !s)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <ArrowDownUp className="w-3 h-3" />
              <span>{sortDesc ? 'Ranked' : 'Original'}</span>
            </button>
          )}
          {(selectedDept || !sortDesc) && (
            <button
              type="button"
              onClick={() => {
                setSelectedDept(null);
                setSortDesc(true);
              }}
              aria-label="Reset department chart"
              className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="w-full h-64 flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-[#827A6E] text-xs py-8">
            <BarChart3 className="w-8 h-8 mb-2 opacity-50" />
            <span>No department data available</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={normalized} margin={{ top: 20, right: 12, left: -12, bottom: 26 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(201,164,107,0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="department"
                stroke="#B8AFA2"
                fontSize={10.5}
                tickLine={false}
                interval={0}
                tickFormatter={(v) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)}
                label={{
                  value: 'Academic Department',
                  position: 'insideBottom',
                  offset: -16,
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
                  value: 'Alumni',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 18,
                  fill: '#827A6E',
                  fontSize: 10,
                }}
              />
              <Tooltip content={<CustomTooltip total={total} />} />
              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                onClick={(entry) =>
                  setSelectedDept((prev) =>
                    prev === entry.department ? null : entry.department
                  )
                }
                style={{ cursor: 'pointer' }}
              >
                {normalized.map((entry, index) => {
                  const dimmed = selectedDept && selectedDept !== entry.department;
                  return (
                    <Cell
                      key={`dept-${entry.department}`}
                      fill={COLORS[index % COLORS.length]}
                      fillOpacity={dimmed ? 0.3 : 1}
                    />
                  );
                })}
                <LabelList dataKey="count" position="top" fill="#F5EFE6" fontSize={11} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
