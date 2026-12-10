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
import { ArrowDownUp, BookOpen, RotateCcw } from 'lucide-react';

const COLORS = [
  '#38BDF8', // Sky Blue
  '#34D399', // Emerald
  '#F59E0B', // Amber
  '#A78BFA', // Violet
  '#FB7185', // Rose
  '#2DD4BF', // Teal
  '#F97316', // Orange
];

const CustomTooltip = ({ active, payload, total }) => {
  if (active && payload && payload.length) {
    const item = payload[0]?.payload || {};
    const val = Number(payload[0]?.value || 0);
    const pct = total > 0 ? Number(((val / total) * 100).toFixed(1)) : 0;
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/35 p-3 rounded-xl shadow-2xl text-xs space-y-1">
        <p className="font-serif-editorial text-sm text-[#F5EFE6]">{item.domain}</p>
        <p className="text-[#B8AFA2]">
          Mentorship Requests:{' '}
          <span className="font-mono-data font-bold text-[#E2C899]">{val}</span>{' '}
          <span className="text-[#827A6E]">({pct}%)</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function MentorshipDomainBarChart({ data = [] }) {
  const [sortAlpha, setSortAlpha] = useState(false);
  const [limitTop, setLimitTop] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState(null);

  const rawData = useMemo(() => {
    const items = Array.isArray(data)
      ? data.filter((d) => (Number(d.count) || 0) > 0)
      : [];
    return items.map((d) => ({
      domain: d.domain || 'General',
      count: Number(d.count) || 0,
    }));
  }, [data]);

  const totalRequests = useMemo(
    () => rawData.reduce((sum, d) => sum + d.count, 0),
    [rawData]
  );

  const chartData = useMemo(() => {
    const sorted = [...rawData].sort((a, b) =>
      sortAlpha ? a.domain.localeCompare(b.domain) : b.count - a.count
    );
    const sliced = limitTop && sorted.length > 6 ? sorted.slice(0, 6) : sorted;
    return sliced.map((d) => ({
      ...d,
      pct: totalRequests > 0 ? Math.round((d.count / totalRequests) * 100) : 0,
      labelStr: `${d.count} (${totalRequests > 0 ? Math.round((d.count / totalRequests) * 100) : 0}%)`,
    }));
  }, [rawData, sortAlpha, limitTop, totalRequests]);

  const reset = () => {
    setSortAlpha(false);
    setLimitTop(true);
    setSelectedDomain(null);
  };

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Mentorship Domains</h3>
            <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25">
              {totalRequests} req
            </span>
          </div>
          <p className="text-xs text-[#827A6E]">Top guidance specialization tracks</p>
        </div>

        <div className="flex items-center gap-1.5">
          {rawData.length > 1 && (
            <button
              type="button"
              onClick={() => setSortAlpha((s) => !s)}
              title="Toggle sort order"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <ArrowDownUp className="w-3 h-3" />
              <span>{sortAlpha ? 'A–Z' : 'Rank'}</span>
            </button>
          )}

          {rawData.length > 6 && (
            <button
              type="button"
              onClick={() => setLimitTop((l) => !l)}
              className="px-2 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              {limitTop ? `All (${rawData.length})` : 'Top 6'}
            </button>
          )}

          {(sortAlpha || !limitTop || selectedDomain) && (
            <button
              type="button"
              onClick={reset}
              aria-label="Reset mentorship chart"
              className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="w-full flex-1 min-h-[245px] flex items-center justify-center">
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-xs text-[#827A6E] py-6">
            <BookOpen className="w-7 h-7 mb-2 opacity-45 text-[#C9A46B]" />
            <p className="text-[#B8AFA2] font-medium">No mentorship domain tracks logged yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(240, chartData.length * 40)}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 6, right: 64, left: 6, bottom: 18 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(201,164,107,0.12)"
                horizontal={false}
              />
              <XAxis
                type="number"
                stroke="#827A6E"
                fontSize={10}
                tickLine={false}
                allowDecimals={false}
                label={{
                  value: 'Mentorship Requests',
                  position: 'insideBottom',
                  offset: -10,
                  fill: '#827A6E',
                  fontSize: 10,
                }}
              />
              <YAxis
                type="category"
                dataKey="domain"
                width={122}
                stroke="#B8AFA2"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => (v.length > 17 ? `${v.slice(0, 16)}…` : v)}
              />
              <Tooltip content={<CustomTooltip total={totalRequests} />} />
              <Bar
                dataKey="count"
                radius={[0, 6, 6, 0]}
                barSize={18}
                onClick={(entry) =>
                  setSelectedDomain((prev) => (prev === entry.domain ? null : entry.domain))
                }
                style={{ cursor: 'pointer' }}
              >
                {chartData.map((entry, idx) => {
                  const dimmed = selectedDomain && selectedDomain !== entry.domain;
                  return (
                    <Cell
                      key={`dom-${entry.domain}`}
                      fill={COLORS[idx % COLORS.length]}
                      fillOpacity={dimmed ? 0.3 : 1}
                    />
                  );
                })}
                <LabelList
                  dataKey="labelStr"
                  position="right"
                  fill="#E2C899"
                  fontSize={10.5}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
