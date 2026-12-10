import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  BarChart3,
  Box,
  Filter,
  RotateCcw,
  Table as TableIcon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const HIGH_CONTRAST_PALETTE = [
  { main: '#38BDF8', top: '#7DD3FC', side: '#0284C7' }, // Sky Blue
  { main: '#34D399', top: '#6EE7B7', side: '#059669' }, // Emerald
  { main: '#F59E0B', top: '#FCD34D', side: '#D97706' }, // Amber
  { main: '#A78BFA', top: '#C4B5FD', side: '#7C3AED' }, // Violet
  { main: '#FB7185', top: '#FDA4AF', side: '#E11D48' }, // Rose
  { main: '#2DD4BF', top: '#5EEAD4', side: '#0D9488' }, // Teal
  { main: '#F97316', top: '#FDBA74', side: '#C2410C' }, // Orange
  { main: '#E2C899', top: '#F5EFE6', side: '#A8824B' }, // Champagne
];

function shortLabel(text, max = 12) {
  const str = String(text || '');
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function niceMax(rawMax) {
  if (rawMax <= 0) return 4;
  if (rawMax <= 5) return 5;
  const pow = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const norm = rawMax / pow;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return step * pow;
}

export default function Telemetry3DPrism({
  data = [],
  title = 'Cohort Distribution',
  subtitle = 'Click any bar or legend item to filter',
  valueLabel = 'Records',
  selectedKey = null,
  onSelectBar = null,
  height = 310,
  className = '',
}) {
  const [viewMode, setViewMode] = useState('2d'); // '2d' | '3d' | 'table'
  const [sortDesc, setSortDesc] = useState(false);
  const [hideZeros, setHideZeros] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [internalSelectedKey, setInternalSelectedKey] = useState(null);

  const activeKey = selectedKey ?? internalSelectedKey;

  const cleanTitle = useMemo(
    () => String(title || '').replace(/^3D\s+/i, '').replace(/Three\.js\s*/gi, ''),
    [title]
  );
  const cleanSubtitle = useMemo(
    () =>
      String(subtitle || '')
        .replace(/Interactive Three\.js isometric volume telemetry/i, 'Real database cohort counts · Hover or click a bar to filter')
        .replace(/Three\.js\s*/gi, ''),
    [subtitle]
  );

  const rawNormalized = useMemo(() => {
    const items = Array.isArray(data) ? data : [];
    const total = items.reduce((sum, d) => sum + Math.max(0, Number(d.value) || 0), 0);
    return items.map((item, idx) => {
      const value = Math.max(0, Number(item.value) || 0);
      const pal = HIGH_CONTRAST_PALETTE[idx % HIGH_CONTRAST_PALETTE.length];
      return {
        key: item.key ?? item.label ?? String(idx),
        label: String(item.label ?? 'Item'),
        value,
        pct: total > 0 ? Number(((value / total) * 100).toFixed(1)) : 0,
        color: item.color || pal.main,
        topColor: pal.top,
        sideColor: pal.side,
      };
    });
  }, [data]);

  const totalValue = useMemo(
    () => rawNormalized.reduce((sum, item) => sum + item.value, 0),
    [rawNormalized]
  );

  const displayBars = useMemo(() => {
    let list = hideZeros ? rawNormalized.filter((d) => d.value > 0) : [...rawNormalized];
    if (list.length === 0 && rawNormalized.length > 0) list = [...rawNormalized];
    if (sortDesc) {
      list.sort((a, b) => b.value - a.value);
    }
    return list;
  }, [rawNormalized, hideZeros, sortDesc]);

  const maxVal = useMemo(() => niceMax(Math.max(0, ...displayBars.map((d) => d.value))), [displayBars]);

  const activeBar = useMemo(() => {
    const k = hoveredKey ?? activeKey;
    if (!k) return null;
    return displayBars.find((d) => String(d.key) === String(k)) || null;
  }, [hoveredKey, activeKey, displayBars]);

  const handleSelect = (bar) => {
    const next = String(activeKey) === String(bar.key) ? null : bar.key;
    setInternalSelectedKey(next);
    onSelectBar?.(bar);
  };

  const resetControls = () => {
    setSortDesc(false);
    setHideZeros(false);
    setZoom(1);
    setHoveredKey(null);
    setInternalSelectedKey(null);
  };

  // SVG Layout Metrics
  const svgW = 540;
  const svgH = Math.max(250, height - 38);
  const pad = { top: 28, right: 24, bottom: 52, left: 54 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t));

  const count = Math.max(1, displayBars.length);
  const slotW = plotW / count;
  const barW = Math.min(48, Math.max(20, slotW * 0.54));

  return (
    <div className={`surface-card overflow-hidden flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#C9A46B]/14 bg-[#191613]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#C9A46B] shrink-0" aria-hidden="true" />
            <h3 className="font-serif-editorial text-lg text-[#F5EFE6] truncate">{cleanTitle}</h3>
            <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25 shrink-0">
              Total: {totalValue.toLocaleString()}
            </span>
          </div>
          {cleanSubtitle && <p className="text-xs text-[#827A6E] mt-0.5 truncate">{cleanSubtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {viewMode !== 'table' && (
            <>
              <button
                type="button"
                onClick={() => setSortDesc((s) => !s)}
                aria-pressed={sortDesc}
                title="Sort by highest value"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                  sortDesc
                    ? 'bg-[#C9A46B] text-[#0D0C0B] border-[#C9A46B] font-semibold'
                    : 'border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6]'
                }`}
              >
                <ArrowDownUp className="w-3 h-3" />
                <span>Sort</span>
              </button>

              {rawNormalized.some((d) => d.value === 0) && rawNormalized.some((d) => d.value > 0) && (
                <button
                  type="button"
                  onClick={() => setHideZeros((h) => !h)}
                  aria-pressed={hideZeros}
                  title="Hide categories with 0 records"
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                    hideZeros
                      ? 'bg-[#38BDF8]/20 text-[#7DD3FC] border-[#38BDF8]/50'
                      : 'border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  <Filter className="w-3 h-3" />
                  <span>Non-Zero</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in chart"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out chart"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={resetControls}
                aria-label="Reset chart filters and zoom"
                title="Reset"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* View Mode Switcher: 2D Bar (default) | 3D Prism | Table */}
          <div className="inline-flex rounded-lg bg-[#141210] p-0.5 border border-[#C9A46B]/25">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                viewMode === '2d' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>2D</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                viewMode === '3d' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
              }`}
            >
              <Box className="w-3 h-3" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                viewMode === 'table' ? 'bg-[#C9A46B] text-[#0D0C0B]' : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
              }`}
            >
              <TableIcon className="w-3 h-3" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      {displayBars.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center p-8 bg-[#0E0D0B] text-center text-xs text-[#827A6E]"
          style={{ height }}
        >
          <BarChart3 className="w-8 h-8 mb-2 opacity-40 text-[#C9A46B]" />
          <p className="text-sm font-medium text-[#B8AFA2]">No data records available</p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="p-4 max-h-[340px] overflow-auto bg-[#12100E]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C9A46B]/16 text-[#827A6E]">
                <th className="py-2 px-3 uppercase tracking-wider">Category</th>
                <th className="py-2 px-3 uppercase tracking-wider text-right">{valueLabel}</th>
                <th className="py-2 px-3 uppercase tracking-wider text-right">Share</th>
                {onSelectBar && <th className="py-2 px-3 uppercase text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A46B]/10">
              {displayBars.map((item) => (
                <tr key={item.key} className="hover:bg-[#191613]">
                  <td className="py-2.5 px-3 font-medium text-[#F5EFE6] flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-data font-semibold text-[#E2C899]">
                    {item.value.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-data text-[#B8AFA2]">
                    {item.pct}%
                  </td>
                  {onSelectBar && (
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="text-[#38BDF8] font-semibold hover:underline cursor-pointer"
                      >
                        Filter
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative w-full bg-[#0E0D0B] overflow-hidden flex flex-col justify-between">
          {totalValue === 0 && (
            <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-[#191613] border border-[#C9A46B]/20 text-[11px] text-[#B8AFA2] flex items-center justify-between">
              <span>All categories currently have 0 matching records in the database.</span>
              <span className="font-mono-data text-[#E2C899]">0 total</span>
            </div>
          )}

          <div className="w-full overflow-x-auto" style={{ height: svgH }}>
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full"
              role="img"
              aria-label={`${cleanTitle} bar chart showing ${displayBars.length} categories totaling ${totalValue} ${valueLabel}`}
            >
              <g
                transform={`translate(${svgW / 2}, ${svgH / 2}) scale(${zoom}) translate(${-svgW / 2}, ${-svgH / 2})`}
                style={{ transition: 'transform 180ms ease-out' }}
              >
                {/* Y-Axis Title */}
                <text
                  x={15}
                  y={pad.top + plotH / 2}
                  transform={`rotate(-90 15 ${pad.top + plotH / 2})`}
                  textAnchor="middle"
                  fill="#827A6E"
                  fontSize="10"
                  fontWeight="600"
                  letterSpacing="0.8"
                >
                  {valueLabel.toUpperCase()}
                </text>

                {/* Horizontal Reference Gridlines & Y-Axis Ticks */}
                {yTicks.map((tick, idx) => {
                  const yPos = pad.top + plotH - (tick / maxVal) * plotH;
                  return (
                    <g key={`y-${idx}-${tick}`}>
                      <line
                        x1={pad.left}
                        y1={yPos}
                        x2={svgW - pad.right}
                        y2={yPos}
                        stroke={idx === 0 ? 'rgba(201,164,107,0.32)' : 'rgba(201,164,107,0.12)'}
                        strokeDasharray={idx === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={pad.left - 8}
                        y={yPos + 3.5}
                        textAnchor="end"
                        fill="#827A6E"
                        fontSize="10"
                        className="font-mono-data"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Bars (2D Clean or 3D Isometric Prism) */}
                {displayBars.map((bar, idx) => {
                  const cx = pad.left + slotW * idx + slotW / 2;
                  const bx = cx - barW / 2;
                  const ratio = maxVal > 0 ? bar.value / maxVal : 0;
                  const barH = bar.value === 0 ? 0 : Math.max(4, ratio * plotH);
                  const by = pad.top + plotH - barH;
                  const isSelected = activeKey && String(activeKey) === String(bar.key);
                  const isHovered = hoveredKey && String(hoveredKey) === String(bar.key);
                  const dimmed = (activeKey || hoveredKey) && !isSelected && !isHovered;

                  const depthX = 9;
                  const depthY = 6;

                  return (
                    <g
                      key={bar.key}
                      role="button"
                      tabIndex={0}
                      aria-label={`${bar.label}: ${bar.value} ${valueLabel} (${bar.pct}%)`}
                      onMouseEnter={() => setHoveredKey(bar.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onFocus={() => setHoveredKey(bar.key)}
                      onBlur={() => setHoveredKey(null)}
                      onClick={() => handleSelect(bar)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelect(bar);
                        }
                      }}
                      style={{
                        cursor: 'pointer',
                        opacity: dimmed ? 0.42 : 1,
                        transition: 'opacity 160ms ease',
                      }}
                    >
                      {/* Invisible full-slot hit target so 0-value bars are easy to hover/click */}
                      <rect
                        x={cx - slotW / 2}
                        y={pad.top}
                        width={slotW}
                        height={plotH + 34}
                        fill="transparent"
                      />

                      {barH === 0 ? (
                        /* Honest 0-baseline marker */
                        <rect
                          x={bx}
                          y={pad.top + plotH - 2}
                          width={barW}
                          height={2}
                          rx={1}
                          fill={bar.color}
                          opacity={0.55}
                        />
                      ) : viewMode === '3d' ? (
                        /* Fixed-Angle Isometric 3D Column (accurate height, zero spin) */
                        <g>
                          {/* Right 3D extruded face */}
                          <polygon
                            points={`${bx + barW},${by} ${bx + barW + depthX},${by - depthY} ${
                              bx + barW + depthX
                            },${pad.top + plotH - depthY} ${bx + barW},${pad.top + plotH}`}
                            fill={bar.sideColor}
                          />
                          {/* Top 3D extruded face */}
                          <polygon
                            points={`${bx},${by} ${bx + depthX},${by - depthY} ${
                              bx + barW + depthX
                            },${by - depthY} ${bx + barW},${by}`}
                            fill={bar.topColor}
                          />
                          {/* Front face */}
                          <rect
                            x={bx}
                            y={by}
                            width={barW}
                            height={barH}
                            fill={bar.color}
                            stroke={isSelected || isHovered ? '#F5EFE6' : 'none'}
                            strokeWidth={1.4}
                          />
                        </g>
                      ) : (
                        /* Crisp 2D Rounded Bar */
                        <rect
                          x={bx}
                          y={by}
                          width={barW}
                          height={barH}
                          rx={6}
                          fill={bar.color}
                          stroke={isSelected || isHovered ? '#F5EFE6' : 'none'}
                          strokeWidth={1.6}
                        />
                      )}

                      {/* Direct Value Label above Bar */}
                      <text
                        x={viewMode === '3d' && barH > 0 ? cx + depthX / 2 : cx}
                        y={(viewMode === '3d' && barH > 0 ? by - depthY : by) - 7}
                        textAnchor="middle"
                        fill="#F5EFE6"
                        fontSize="11"
                        fontWeight="700"
                        className="font-mono-data"
                      >
                        {bar.value}
                      </text>

                      {/* X-Axis Category Label */}
                      <text
                        x={cx}
                        y={pad.top + plotH + 16}
                        textAnchor="middle"
                        fill={isSelected || isHovered ? '#F5EFE6' : '#B8AFA2'}
                        fontSize="10.5"
                        fontWeight={isSelected ? '700' : '500'}
                      >
                        {shortLabel(bar.label, count > 5 ? 9 : 13)}
                      </text>

                      {/* Percentage Share Sub-label */}
                      <text
                        x={cx}
                        y={pad.top + plotH + 30}
                        textAnchor="middle"
                        fill="#827A6E"
                        fontSize="9.5"
                        className="font-mono-data"
                      >
                        {bar.pct}%
                      </text>
                    </g>
                  );
                })}

                {/* X-Axis Title */}
                <text
                  x={pad.left + plotW / 2}
                  y={svgH - 6}
                  textAnchor="middle"
                  fill="#827A6E"
                  fontSize="9.5"
                  fontWeight="600"
                  letterSpacing="0.8"
                >
                  CATEGORIES (CLICK BAR TO FILTER)
                </text>
              </g>
            </svg>
          </div>

          {/* Hover / Active Tooltip Bar */}
          {activeBar && (
            <div className="mx-4 mb-3 px-3.5 py-2 rounded-xl border border-[#C9A46B]/30 bg-[#151311] flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: activeBar.color }}
                />
                <span className="font-serif-editorial text-sm text-[#F5EFE6] truncate">
                  {activeBar.label}
                </span>
              </div>
              <div className="font-mono-data text-[#E2C899] font-semibold shrink-0">
                {activeBar.value.toLocaleString()} {valueLabel.toLowerCase()} ({activeBar.pct}%)
              </div>
            </div>
          )}

          {/* Compact High-Contrast Legend */}
          <div className="px-4 pb-3 pt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#C9A46B]/10 bg-[#12100E]">
            {displayBars.map((item) => {
              const isSelected = activeKey && String(activeKey) === String(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`inline-flex items-center gap-1.5 text-[11px] py-0.5 px-1.5 rounded transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#C9A46B]/20 text-[#F5EFE6] font-semibold'
                      : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}:</span>
                  <span className="font-mono-data text-[#E2C899]">{item.value}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
