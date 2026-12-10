import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LabelList,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, RotateCcw } from 'lucide-react';

const COLORS = [
  '#38BDF8', // Sky Blue
  '#34D399', // Emerald
  '#F59E0B', // Amber
  '#A78BFA', // Violet
  '#FB7185', // Rose
  '#2DD4BF', // Teal
  '#F97316', // Orange
  '#94A3B8', // Slate (Other)
];

const CustomTooltip = ({ active, payload, total }) => {
  if (active && payload && payload.length) {
    const item = payload[0]?.payload || {};
    const val = Number(item.count ?? payload[0]?.value ?? 0);
    const pct = item.percentage ?? (total > 0 ? Number(((val / total) * 100).toFixed(1)) : 0);
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/35 p-3 rounded-xl shadow-2xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6]">{item.industry || item.name}</p>
        <p className="text-[#B8AFA2]">
          Alumni:{' '}
          <span className="font-mono-data font-bold text-[#E2C899]">
            {val.toLocaleString()}
          </span>{' '}
          <span className="text-[#827A6E]">({pct}%)</span>
        </p>
        {item.groupedCount > 1 && (
          <p className="text-[11px] text-[#827A6E]">
            Aggregates {item.groupedCount} smaller sectors
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function IndustryPieChart({ data = [] }) {
  const [viewMode, setViewMode] = useState('donut'); // 'donut' | 'bar'
  const [showAll, setShowAll] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const sortedRaw = useMemo(() => {
    const items = Array.isArray(data)
      ? data.filter((d) => (Number(d.count) || 0) > 0)
      : [];
    return [...items].sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0));
  }, [data]);

  const totalAlumni = useMemo(
    () => sortedRaw.reduce((sum, d) => sum + (Number(d.count) || 0), 0),
    [sortedRaw]
  );

  // Per ui-ux-pro-max: keep donut <= 6 slices for clarity; group tail into "Other Sectors"
  const chartData = useMemo(() => {
    const mapped = sortedRaw.map((d) => ({
      industry: d.industry || 'Unspecified',
      count: Number(d.count) || 0,
      percentage:
        d.percentage ??
        (totalAlumni > 0 ? Number((((Number(d.count) || 0) / totalAlumni) * 100).toFixed(1)) : 0),
    }));

    if (showAll || mapped.length <= 6) {
      return mapped;
    }

    const top5 = mapped.slice(0, 5);
    const rest = mapped.slice(5);
    const otherCount = rest.reduce((sum, d) => sum + d.count, 0);
    const otherPct =
      totalAlumni > 0 ? Number(((otherCount / totalAlumni) * 100).toFixed(1)) : 0;

    return [
      ...top5,
      {
        industry: `Other (${rest.length})`,
        count: otherCount,
        percentage: otherPct,
        groupedCount: rest.length,
      },
    ];
  }, [sortedRaw, showAll, totalAlumni]);

  const activeSlice = useMemo(
    () => chartData.find((d) => d.industry === selectedIndustry) || null,
    [chartData, selectedIndustry]
  );

  const resetAll = () => {
    setSelectedIndustry(null);
    setShowAll(false);
    setViewMode('donut');
  };

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Alumni by Industry</h3>
          <p className="text-xs text-[#827A6E]">Employment sector breakdown (real records)</p>
        </div>

        <div className="flex items-center gap-1.5">
          {sortedRaw.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="px-2 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              {showAll ? 'Top 5' : `All (${sortedRaw.length})`}
            </button>
          )}

          <div className="inline-flex rounded-lg bg-[#181512] p-0.5 border border-[#C9A46B]/22">
            <button
              type="button"
              onClick={() => setViewMode('donut')}
              aria-label="Donut chart view"
              className={`p-1 rounded-md cursor-pointer ${
                viewMode === 'donut' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bar')}
              aria-label="Bar comparison view"
              className={`p-1 rounded-md cursor-pointer ${
                viewMode === 'bar' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
          </div>

          {(selectedIndustry || showAll || viewMode !== 'donut') && (
            <button
              type="button"
              onClick={resetAll}
              aria-label="Reset industry chart"
              className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex-1 min-h-[240px] flex items-center justify-center text-xs text-[#827A6E]">
          No industry placement data recorded yet
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-3">
          <div className="w-full h-52 relative">
            {viewMode === 'donut' ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="count"
                      nameKey="industry"
                      cx="50%"
                      cy="50%"
                      startAngle={90}
                      endAngle={-270}
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="#151311"
                      strokeWidth={2}
                      onClick={(entry) =>
                        setSelectedIndustry((prev) =>
                          prev === entry.industry ? null : entry.industry
                        )
                      }
                      style={{ cursor: 'pointer' }}
                    >
                      {chartData.map((entry, idx) => {
                        const isDimmed =
                          selectedIndustry && selectedIndustry !== entry.industry;
                        return (
                          <Cell
                            key={`ind-${entry.industry}`}
                            fill={COLORS[idx % COLORS.length]}
                            fillOpacity={isDimmed ? 0.3 : 1}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<CustomTooltip total={totalAlumni} />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center KPI Readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-mono-data text-xl font-bold text-[#F5EFE6] leading-none">
                    {activeSlice ? activeSlice.count : totalAlumni}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#827A6E] mt-1 max-w-[84px] truncate text-center">
                    {activeSlice ? `${activeSlice.percentage}%` : 'Total Alumni'}
                  </span>
                </div>
              </>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 42, left: 6, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(201,164,107,0.12)"
                    horizontal={false}
                  />
                  <XAxis type="number" stroke="#827A6E" fontSize={10} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="industry"
                    width={96}
                    stroke="#B8AFA2"
                    fontSize={10}
                    tickLine={false}
                    tickFormatter={(v) => (v.length > 13 ? `${v.slice(0, 12)}…` : v)}
                  />
                  <Tooltip content={<CustomTooltip total={totalAlumni} />} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16}>
                    {chartData.map((entry, idx) => (
                      <Cell key={`bar-${entry.industry}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                    <LabelList
                      dataKey="count"
                      position="right"
                      fill="#E2C899"
                      fontSize={10}
                      formatter={(v) => `${v}`}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Interactive Legend with Exact Counts & Percentages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-[#C9A46B]/12">
            {chartData.map((entry, idx) => {
              const color = COLORS[idx % COLORS.length];
              const isSelected = selectedIndustry === entry.industry;
              return (
                <button
                  key={entry.industry}
                  type="button"
                  onClick={() =>
                    setSelectedIndustry((prev) =>
                      prev === entry.industry ? null : entry.industry
                    )
                  }
                  className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg text-[11px] text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D1A16] border border-[#C9A46B]/40 text-[#F5EFE6]'
                      : 'hover:bg-[#191613] text-[#B8AFA2]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate">{entry.industry}</span>
                  </span>
                  <span className="font-mono-data text-[#E2C899] shrink-0">
                    {entry.count} ({entry.percentage}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
