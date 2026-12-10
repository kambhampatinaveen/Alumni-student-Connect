import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AreaChart as AreaIcon, BarChart3, Calendar, RotateCcw } from 'lucide-react';

const SERIES = [
  { key: 'webinars', name: 'Webinars & Talks', color: '#38BDF8' },
  { key: 'workshops', name: 'Workshops', color: '#34D399' },
  { key: 'reunions', name: 'Reunions & Summits', color: '#F59E0B' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, p) => sum + (Number(p?.value) || 0), 0);
    return (
      <div className="bg-[#181512] border border-[#C9A46B]/35 p-3 rounded-xl shadow-2xl text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-4 border-b border-[#C9A46B]/16 pb-1">
          <span className="font-serif-editorial text-sm text-[#F5EFE6]">{label}</span>
          <span className="font-mono-data text-[11px] text-[#E2C899]">Total: {total}</span>
        </div>
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 font-medium" style={{ color: p.color }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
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

export default function EventAreaChart({ data = [] }) {
  const [chartType, setChartType] = useState('bar'); // 'bar' | 'area' (grouped bar is clearer for 4 quarters)
  const [hiddenSeries, setHiddenSeries] = useState([]);

  const chartData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    return data.map((d) => ({
      month: d.month || 'Period',
      webinars: Number(d.webinars) || 0,
      workshops: Number(d.workshops) || 0,
      reunions: Number(d.reunions) || 0,
    }));
  }, [data]);

  const totalTurnout = useMemo(
    () =>
      chartData.reduce(
        (sum, d) => sum + d.webinars + d.workshops + d.reunions,
        0
      ),
    [chartData]
  );

  const visibleSeries = SERIES.filter((s) => !hiddenSeries.includes(s.key));

  const toggleSeries = (key) => {
    setHiddenSeries((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= SERIES.length - 1) return prev; // keep at least 1 series visible
      return [...prev, key];
    });
  };

  const reset = () => {
    setHiddenSeries([]);
    setChartType('bar');
  };

  return (
    <div className="surface-card p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif-editorial text-xl text-[#F5EFE6]">Event Participation</h3>
            <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25">
              {totalTurnout} total
            </span>
          </div>
          <p className="text-xs text-[#827A6E]">Turnout by event category &amp; quarter</p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg bg-[#181512] p-0.5 border border-[#C9A46B]/22">
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-label="Grouped bar view"
              className={`p-1 rounded-md cursor-pointer ${
                chartType === 'bar' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-label="Area trend view"
              className={`p-1 rounded-md cursor-pointer ${
                chartType === 'area' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2]'
              }`}
            >
              <AreaIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {(hiddenSeries.length > 0 || chartType !== 'bar') && (
            <button
              type="button"
              onClick={reset}
              aria-label="Reset event chart"
              className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#181512] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Series Filter Legend */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {SERIES.map((s) => {
          const isHidden = hiddenSeries.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              aria-pressed={!isHidden}
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] border transition-opacity cursor-pointer ${
                isHidden
                  ? 'opacity-40 border-[#C9A46B]/12 bg-[#12100E] text-[#827A6E]'
                  : 'border-[#C9A46B]/25 bg-[#181512] text-[#F5EFE6]'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span>{s.name}</span>
            </button>
          );
        })}
      </div>

      <div className="w-full h-56 flex items-center justify-center">
        {chartData.length === 0 || totalTurnout === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-xs text-[#827A6E] py-6">
            <Calendar className="w-7 h-7 mb-2 opacity-45 text-[#C9A46B]" />
            <p className="text-[#B8AFA2] font-medium">No event participation recorded yet</p>
            <p className="text-[11px] mt-1">
              Turnout will appear here once members RSVP to campus events.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 14 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(201,164,107,0.12)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#B8AFA2"
                  fontSize={11}
                  tickLine={false}
                  label={{
                    value: 'Quarter',
                    position: 'insideBottom',
                    offset: -8,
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
                    value: 'Participants',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 18,
                    fill: '#827A6E',
                    fontSize: 10,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                {visibleSeries.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.name}
                    fill={s.color}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={24}
                  />
                ))}
              </BarChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 14 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(201,164,107,0.12)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#B8AFA2"
                  fontSize={11}
                  tickLine={false}
                  label={{
                    value: 'Quarter',
                    position: 'insideBottom',
                    offset: -8,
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
                    value: 'Participants',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 18,
                    fill: '#827A6E',
                    fontSize: 10,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                {visibleSeries.map((s) => (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.name}
                    stroke={s.color}
                    fill={s.color}
                    fillOpacity={0.2}
                    strokeWidth={2.2}
                    dot={{ r: 3.5, fill: s.color }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </AreaChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
