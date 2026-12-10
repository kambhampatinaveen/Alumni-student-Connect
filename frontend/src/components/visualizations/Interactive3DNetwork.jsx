import React, { useMemo, useRef, useState } from 'react';
import {
  Compass,
  Filter,
  GitBranch,
  RotateCcw,
  Table as TableIcon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

/**
 * Distinct, WCAG-accessible high-contrast palette on dark obsidian (#0E0D0B / #151311).
 * Paired with distinct geometric glyphs so color is never the sole indicator.
 */
const CATEGORY_META = {
  hub: {
    label: 'Command Hub',
    color: '#E2C899',
    bg: 'rgba(226, 200, 153, 0.16)',
    border: 'rgba(226, 200, 153, 0.65)',
    shape: 'diamond',
  },
  department: {
    label: 'Department',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.55)',
    shape: 'square',
  },
  alumni: {
    label: 'Alumni Fellow',
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.55)',
    shape: 'circle',
  },
  student: {
    label: 'Scholar',
    color: '#FB923C',
    bg: 'rgba(251, 146, 60, 0.14)',
    border: 'rgba(251, 146, 60, 0.55)',
    shape: 'triangle',
  },
  company: {
    label: 'Company / Referral',
    color: '#A78BFA',
    bg: 'rgba(167, 139, 250, 0.14)',
    border: 'rgba(167, 139, 250, 0.55)',
    shape: 'hex',
  },
  event: {
    label: 'Campus Event',
    color: '#F472B6',
    bg: 'rgba(244, 114, 182, 0.14)',
    border: 'rgba(244, 114, 182, 0.55)',
    shape: 'star',
  },
  referral: {
    label: 'Referral',
    color: '#2DD4BF',
    bg: 'rgba(45, 212, 191, 0.14)',
    border: 'rgba(45, 212, 191, 0.55)',
    shape: 'hex',
  },
  mentorship: {
    label: 'Mentorship',
    color: '#FACC15',
    bg: 'rgba(250, 204, 21, 0.14)',
    border: 'rgba(250, 204, 21, 0.55)',
    shape: 'circle',
  },
};

function getCategoryMeta(type) {
  return (
    CATEGORY_META[String(type || '').toLowerCase()] || {
      label: type || 'Entity',
      color: '#C9A46B',
      bg: 'rgba(201, 164, 107, 0.14)',
      border: 'rgba(201, 164, 107, 0.5)',
      shape: 'circle',
    }
  );
}

function truncateText(str, maxLen = 20) {
  const s = String(str || '');
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

function renderShapeGlyph(shape, cx, cy, color) {
  switch (shape) {
    case 'diamond':
      return (
        <polygon
          points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
          fill={color}
        />
      );
    case 'square':
      return <rect x={cx - 5} y={cy - 5} width={10} height={10} rx={2} fill={color} />;
    case 'triangle':
      return (
        <polygon
          points={`${cx},${cy - 5.5} ${cx + 5.5},${cy + 4.5} ${cx - 5.5},${cy + 4.5}`}
          fill={color}
        />
      );
    case 'hex':
      return (
        <polygon
          points={`${cx - 5.5},${cy} ${cx - 2.8},${cy - 5} ${cx + 2.8},${cy - 5} ${cx + 5.5},${cy} ${cx + 2.8},${cy + 5} ${cx - 2.8},${cy + 5}`}
          fill={color}
        />
      );
    case 'star':
      return (
        <polygon
          points={`${cx},${cy - 6} ${cx + 1.8},${cy - 1.8} ${cx + 6},${cy - 1.5} ${cx + 2.8},${cy + 1.5} ${cx + 3.8},${cy + 5.8} ${cx},${cy + 3.4} ${cx - 3.8},${cy + 5.8} ${cx - 2.8},${cy + 1.5} ${cx - 6},${cy - 1.5} ${cx - 1.8},${cy - 1.8}`}
          fill={color}
        />
      );
    default:
      return <circle cx={cx} cy={cy} r={5} fill={color} />;
  }
}

/**
 * Computes a deterministic, non-overlapping 2D grouped network layout.
 * - Multi-tier graphs (Hub -> Intermediate Groups -> Leaves) render as a crisp 3-column flow.
 * - Hub-and-spoke graphs render with the hub centered and peripheral nodes grouped cleanly
 *   into non-overlapping left/right cluster columns.
 */
function computeGroupedLayout(nodes = [], edges = [], baseHeight = 360) {
  if (!nodes.length) {
    return { width: 820, height: baseHeight, layoutNodes: [], layoutEdges: [], mode: 'empty' };
  }

  const nodeById = new Map(nodes.map((n) => [String(n.id), n]));
  const centerNode = nodes.find((n) => n.isCenter) || nodes[0];
  const centerId = String(centerNode.id);

  // Build adjacency and parent-child hierarchy from center
  const neighbors = new Map();
  nodes.forEach((n) => neighbors.set(String(n.id), new Set()));
  edges.forEach((e) => {
    const s = String(e.source);
    const t = String(e.target);
    if (nodeById.has(s) && nodeById.has(t) && s !== t) {
      neighbors.get(s).add(t);
      neighbors.get(t).add(s);
    }
  });

  // BFS depth from center node
  const depth = new Map([[centerId, 0]]);
  const parentOf = new Map();
  const queue = [centerId];
  while (queue.length > 0) {
    const curr = queue.shift();
    const d = depth.get(curr);
    for (const nxt of neighbors.get(curr) || []) {
      if (!depth.has(nxt)) {
        depth.set(nxt, d + 1);
        parentOf.set(nxt, curr);
        queue.push(nxt);
      }
    }
  }

  // Assign depth 1 to any disconnected nodes
  nodes.forEach((n) => {
    const id = String(n.id);
    if (!depth.has(id)) {
      depth.set(id, 1);
      parentOf.set(id, centerId);
    }
  });

  const maxDepth = Math.max(...Array.from(depth.values()));
  const tier1 = nodes.filter((n) => depth.get(String(n.id)) === 1);
  const tier2Plus = nodes.filter((n) => depth.get(String(n.id)) >= 2);

  const NODE_W = 196;
  const NODE_H = 44;
  const ROW_GAP = 14;
  const STEP_Y = NODE_H + ROW_GAP;

  // Multi-tier 3-column grouped hierarchy (e.g., Institution Hub -> Departments -> Alumni & Scholars)
  if (maxDepth >= 2 && tier2Plus.length > 0) {
    const W = 900;
    // Order tier2 leaves directly beneath/grouped by their tier1 parent so edges never cross
    const orderedLeaves = [];
    const childrenByParent = new Map();
    tier1.forEach((t1) => childrenByParent.set(String(t1.id), []));
    tier2Plus.forEach((leaf) => {
      const pid = parentOf.get(String(leaf.id));
      if (childrenByParent.has(pid)) {
        childrenByParent.get(pid).push(leaf);
      } else {
        orderedLeaves.push(leaf);
      }
    });

    const groupedTier2 = [];
    tier1.forEach((t1) => {
      const kids = childrenByParent.get(String(t1.id)) || [];
      kids.forEach((k) => groupedTier2.push(k));
    });
    orderedLeaves.forEach((l) => groupedTier2.push(l));

    const maxRows = Math.max(tier1.length, groupedTier2.length, 1);
    const H = Math.max(baseHeight, maxRows * STEP_Y + 92);

    const col0X = 115;
    const col1X = 435;
    const col2X = 765;

    const layoutMap = new Map();

    // Center hub
    layoutMap.set(centerId, {
      ...centerNode,
      x: col0X,
      y: H / 2,
      w: 190,
      h: 56,
      degree: neighbors.get(centerId)?.size || 0,
      tier: 0,
    });

    // Tier 2 leaves positioned evenly on right column
    const t2StartY = (H - groupedTier2.length * STEP_Y + ROW_GAP) / 2 + NODE_H / 2;
    groupedTier2.forEach((n, idx) => {
      const id = String(n.id);
      layoutMap.set(id, {
        ...n,
        x: col2X,
        y: t2StartY + idx * STEP_Y,
        w: NODE_W,
        h: NODE_H,
        degree: neighbors.get(id)?.size || 0,
        tier: 2,
      });
    });

    // Tier 1 groups: align near centroid of their children if they have any, while enforcing minimum gap
    const t1StartY = (H - tier1.length * STEP_Y + ROW_GAP) / 2 + NODE_H / 2;
    const rawTier1Y = tier1.map((n, idx) => {
      const kids = childrenByParent.get(String(n.id)) || [];
      if (kids.length > 0) {
        const avgY =
          kids.reduce((acc, k) => acc + (layoutMap.get(String(k.id))?.y || H / 2), 0) / kids.length;
        return { n, y: avgY, fallbackIdx: idx };
      }
      return { n, y: t1StartY + idx * STEP_Y, fallbackIdx: idx };
    });

    // Sort by desired Y and push apart to guarantee zero overlap
    rawTier1Y.sort((a, b) => a.y - b.y);
    for (let i = 1; i < rawTier1Y.length; i += 1) {
      if (rawTier1Y[i].y - rawTier1Y[i - 1].y < STEP_Y) {
        rawTier1Y[i].y = rawTier1Y[i - 1].y + STEP_Y;
      }
    }
    // Re-center vertically if pushed
    const minT1 = rawTier1Y[0]?.y ?? H / 2;
    const maxT1 = rawTier1Y[rawTier1Y.length - 1]?.y ?? H / 2;
    const shift = H / 2 - (minT1 + maxT1) / 2;

    rawTier1Y.forEach(({ n, y }) => {
      const id = String(n.id);
      const kids = childrenByParent.get(id) || [];
      layoutMap.set(id, {
        ...n,
        x: col1X,
        y: Math.max(46, Math.min(H - 46, y + shift)),
        w: 184,
        h: NODE_H,
        degree: neighbors.get(id)?.size || 0,
        childCount: kids.length,
        tier: 1,
      });
    });

    const layoutNodes = Array.from(layoutMap.values());
    const layoutEdges = edges
      .map((e, i) => {
        const a = layoutMap.get(String(e.source));
        const b = layoutMap.get(String(e.target));
        if (!a || !b) return null;
        return { id: `${e.source}-${e.target}-${i}`, source: a, target: b };
      })
      .filter(Boolean);

    return {
      width: W,
      height: H,
      layoutNodes,
      layoutEdges,
      mode: 'hierarchy',
      colHeaders: [
        { x: col0X, label: 'Root Hub' },
        { x: col1X, label: 'Primary Groups' },
        { x: col2X, label: 'Connected Members' },
      ],
    };
  }

  // Single-hub grouped cluster (Left & Right wings sorted by node type so categories stay together)
  const W = 880;
  const peripherals = nodes.filter((n) => String(n.id) !== centerId);
  const typeGroups = new Map();
  peripherals.forEach((n) => {
    const t = String(n.type || 'other').toLowerCase();
    if (!typeGroups.has(t)) typeGroups.set(t, []);
    typeGroups.get(t).push(n);
  });

  const leftList = [];
  const rightList = [];
  const groupEntries = Array.from(typeGroups.entries());

  if (groupEntries.length === 1) {
    // Split evenly into left & right wings for clean symmetry
    const all = groupEntries[0][1];
    all.forEach((item, idx) => {
      if (idx % 2 === 0) leftList.push(item);
      else rightList.push(item);
    });
  } else {
    // Balance distinct category groups across left and right wings
    groupEntries.forEach(([, list]) => {
      if (leftList.length <= rightList.length) leftList.push(...list);
      else rightList.push(...list);
    });
  }

  const maxSide = Math.max(leftList.length, rightList.length, 1);
  const H = Math.max(baseHeight, maxSide * STEP_Y + 90);
  const layoutMap = new Map();

  const centerX = W / 2;
  const centerY = H / 2;
  layoutMap.set(centerId, {
    ...centerNode,
    x: centerX,
    y: centerY,
    w: 204,
    h: 58,
    degree: neighbors.get(centerId)?.size || 0,
    tier: 0,
  });

  const placeWing = (list, xPos, side) => {
    const startY = (H - list.length * STEP_Y + ROW_GAP) / 2 + NODE_H / 2;
    list.forEach((n, idx) => {
      const id = String(n.id);
      layoutMap.set(id, {
        ...n,
        x: xPos,
        y: startY + idx * STEP_Y,
        w: NODE_W,
        h: NODE_H,
        degree: neighbors.get(id)?.size || 0,
        side,
        tier: 1,
      });
    });
  };

  placeWing(leftList, 130, 'left');
  placeWing(rightList, W - 130, 'right');

  const layoutNodes = Array.from(layoutMap.values());
  const layoutEdges = edges
    .map((e, i) => {
      const a = layoutMap.get(String(e.source));
      const b = layoutMap.get(String(e.target));
      if (!a || !b) return null;
      return { id: `${e.source}-${e.target}-${i}`, source: a, target: b };
    })
    .filter(Boolean);

  return {
    width: W,
    height: H,
    layoutNodes,
    layoutEdges,
    mode: 'cluster',
    colHeaders: [],
  };
}

export default function Interactive3DNetwork({
  nodes = [],
  edges = [],
  title = 'Grouped Network Overview',
  subtitle = 'Click any node to inspect details or filter related records',
  height = 400,
  selectedNodeId = null,
  onSelectNode = null,
  showTableToggle = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const panDragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [internalSelectedId, setInternalSelectedId] = useState(null);
  const [viewMode, setViewMode] = useState('graph');
  const [tableSearch, setTableSearch] = useState('');

  const activeSelectedId = selectedNodeId ?? internalSelectedId;

  const cleanTitle = useMemo(
    () => String(title || '').replace(/^3D\s+/i, '').replace(/Three\.js\s*/gi, ''),
    [title]
  );
  const cleanSubtitle = useMemo(
    () =>
      String(subtitle || '')
        .replace(/Three\.js\s*/gi, '')
        .replace(/\bin 3D\b/gi, 'visually'),
    [subtitle]
  );

  // Category counts for legend and filtering
  const categorySummary = useMemo(() => {
    const counts = new Map();
    nodes.forEach((n) => {
      const t = String(n.type || 'other').toLowerCase();
      counts.set(t, (counts.get(t) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([type, count]) => ({
      type,
      count,
      ...getCategoryMeta(type),
    }));
  }, [nodes]);

  const layout = useMemo(
    () => computeGroupedLayout(nodes, edges, Math.max(320, height)),
    [nodes, edges, height]
  );

  // Connected neighbor lookup for focus path highlighting
  const connectedToActive = useMemo(() => {
    const focusId = hoveredNodeId ?? activeSelectedId;
    if (!focusId) return null;
    const set = new Set([String(focusId)]);
    layout.layoutEdges.forEach((e) => {
      if (String(e.source.id) === String(focusId)) set.add(String(e.target.id));
      if (String(e.target.id) === String(focusId)) set.add(String(e.source.id));
    });
    return set;
  }, [hoveredNodeId, activeSelectedId, layout.layoutEdges]);

  const activeNode = useMemo(() => {
    const id = hoveredNodeId ?? activeSelectedId;
    if (!id) return null;
    return layout.layoutNodes.find((n) => String(n.id) === String(id)) || null;
  }, [hoveredNodeId, activeSelectedId, layout.layoutNodes]);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveCategory('all');
    setHoveredNodeId(null);
    setInternalSelectedId(null);
  };

  const handleKeyDown = (e) => {
    if (viewMode !== 'graph') return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))));
    } else if (e.key === '0') {
      e.preventDefault();
      resetView();
    }
  };

  const handleWheel = (e) => {
    if (viewMode !== 'graph') return;
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.max(0.75, Math.min(1.8, Number((z + delta).toFixed(2)))));
    }
  };

  const startPan = (e) => {
    if (e.target.closest('[data-node-interactive="true"]')) return;
    panDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const movePan = (e) => {
    if (!panDragRef.current.active) return;
    const dx = e.clientX - panDragRef.current.startX;
    const dy = e.clientY - panDragRef.current.startY;
    setPan({ x: panDragRef.current.origX + dx, y: panDragRef.current.origY + dy });
  };

  const endPan = () => {
    panDragRef.current.active = false;
  };

  const filteredTableNodes = useMemo(() => {
    return nodes.filter((n) => {
      const catOk =
        activeCategory === 'all' || String(n.type || '').toLowerCase() === activeCategory;
      const q = tableSearch.trim().toLowerCase();
      const searchOk =
        !q ||
        String(n.label || '').toLowerCase().includes(q) ||
        String(n.badge || '').toLowerCase().includes(q) ||
        String(n.meta || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [nodes, activeCategory, tableSearch]);

  return (
    <div className={`surface-card overflow-hidden ${className}`}>
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#C9A46B]/14 bg-[#191613]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#C9A46B] shrink-0" aria-hidden="true" />
            <h3 className="font-serif-editorial text-lg text-[#F5EFE6] truncate">
              {cleanTitle}
            </h3>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono-data font-semibold bg-[#C9A46B]/12 text-[#E2C899] border border-[#C9A46B]/25">
              {nodes.length} nodes · {edges.length} links
            </span>
          </div>
          {cleanSubtitle && (
            <p className="text-xs text-[#827A6E] mt-0.5 truncate">{cleanSubtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {viewMode === 'graph' && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in network"
                title="Zoom in (+)"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <span className="px-1.5 font-mono-data text-[11px] text-[#B8AFA2] select-none">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out network"
                title="Zoom out (-)"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={resetView}
                aria-label="Reset network view and filters"
                title="Reset view (0)"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[11px] font-medium text-[#B8AFA2] hover:text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </>
          )}

          {showTableToggle && (
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'graph' ? 'table' : 'graph'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#C9A46B]/30 bg-[#141210] text-[#E2C899] hover:border-[#C9A46B] cursor-pointer"
            >
              {viewMode === 'graph' ? (
                <>
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Index</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5" />
                  <span>Network</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Category Legend & Filter Bar */}
      {categorySummary.length > 1 && (
        <div className="px-5 py-2.5 border-b border-[#C9A46B]/10 bg-[#141210] flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#827A6E] mr-1">
            <Filter className="w-3 h-3 text-[#C9A46B]" aria-hidden="true" />
            Filter:
          </span>
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            aria-pressed={activeCategory === 'all'}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#C9A46B] text-[#0D0C0B] border-[#C9A46B] font-semibold'
                : 'bg-[#191613] text-[#B8AFA2] border-[#C9A46B]/18 hover:text-[#F5EFE6]'
            }`}
          >
            All ({nodes.length})
          </button>
          {categorySummary.map((cat) => {
            const isActive = activeCategory === cat.type;
            return (
              <button
                key={cat.type}
                type="button"
                onClick={() => setActiveCategory((prev) => (prev === cat.type ? 'all' : cat.type))}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                  isActive
                    ? 'text-[#F5EFE6]'
                    : 'bg-[#191613] text-[#B8AFA2] border-[#C9A46B]/15 hover:border-[#C9A46B]/35 hover:text-[#F5EFE6]'
                }`}
                style={
                  isActive
                    ? { backgroundColor: cat.bg, borderColor: cat.color, color: '#F5EFE6' }
                    : undefined
                }
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                  aria-hidden="true"
                />
                <span>
                  {cat.label} ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content */}
      {nodes.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center text-center p-8 bg-[#0E0D0B] text-[#827A6E]"
          style={{ height }}
        >
          <Compass className="w-8 h-8 mb-2 opacity-50 text-[#C9A46B]" />
          <p className="text-sm font-medium text-[#B8AFA2]">No connection records available yet</p>
          <p className="text-xs mt-1">
            Relationships will appear here automatically once records are added.
          </p>
        </div>
      ) : viewMode === 'graph' ? (
        <div
          ref={containerRef}
          tabIndex={0}
          role="region"
          aria-label={`${cleanTitle} interactive grouped network diagram with ${nodes.length} nodes and ${edges.length} connections`}
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          onPointerDown={startPan}
          onPointerMove={movePan}
          onPointerUp={endPan}
          onPointerLeave={endPan}
          className="relative w-full bg-[#0E0D0B] overflow-hidden focus:outline-none select-none cursor-grab active:cursor-grabbing"
          style={{ height }}
        >
          {/* Subtle architectural dot grid */}
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full"
          >
            <defs>
              <pattern id="network-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="rgba(201, 164, 107, 0.08)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#network-dot-grid)" />

            <g
              transform={`translate(${layout.width / 2 + pan.x}, ${
                layout.height / 2 + pan.y
              }) scale(${zoom}) translate(${-layout.width / 2}, ${-layout.height / 2})`}
              style={{ transition: panDragRef.current.active ? 'none' : 'transform 180ms ease-out' }}
            >
              {/* Tier column headers for 3-tier hierarchy */}
              {layout.colHeaders?.map((hdr) => (
                <text
                  key={hdr.label}
                  x={hdr.x}
                  y={22}
                  textAnchor="middle"
                  fill="#827A6E"
                  fontSize="10"
                  fontWeight="600"
                  letterSpacing="1.4"
                >
                  {hdr.label.toUpperCase()}
                </text>
              ))}

              {/* Smooth Non-Cluttered Bezier Connections */}
              {layout.layoutEdges.map((edge) => {
                const sMatch =
                  activeCategory === 'all' ||
                  edge.source.isCenter ||
                  String(edge.source.type).toLowerCase() === activeCategory;
                const tMatch =
                  activeCategory === 'all' ||
                  edge.target.isCenter ||
                  String(edge.target.type).toLowerCase() === activeCategory;
                const categoryVisible = sMatch && tMatch;

                const isHighlighted =
                  connectedToActive &&
                  connectedToActive.has(String(edge.source.id)) &&
                  connectedToActive.has(String(edge.target.id));

                let opacity = categoryVisible ? 0.34 : 0.06;
                if (connectedToActive) {
                  opacity = isHighlighted ? 0.92 : 0.08;
                }

                const sX =
                  layout.mode === 'cluster' && edge.target.side === 'left'
                    ? edge.source.x - edge.source.w / 2
                    : layout.mode === 'cluster' && edge.target.side === 'right'
                    ? edge.source.x + edge.source.w / 2
                    : edge.source.x + edge.source.w / 2;

                const tX =
                  layout.mode === 'cluster' && edge.target.side === 'left'
                    ? edge.target.x + edge.target.w / 2
                    : layout.mode === 'cluster' && edge.target.side === 'right'
                    ? edge.target.x - edge.target.w / 2
                    : edge.target.x - edge.target.w / 2;

                const midX = (sX + tX) / 2;
                const d = `M ${sX} ${edge.source.y} C ${midX} ${edge.source.y}, ${midX} ${edge.target.y}, ${tX} ${edge.target.y}`;
                const targetMeta = getCategoryMeta(edge.target.type);

                return (
                  <path
                    key={edge.id}
                    d={d}
                    fill="none"
                    stroke={isHighlighted ? targetMeta.color : '#C9A46B'}
                    strokeWidth={isHighlighted ? 2.2 : 1.3}
                    strokeOpacity={opacity}
                    strokeDasharray={edge.target.tier === 2 ? undefined : undefined}
                    style={{ transition: 'stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                  />
                );
              })}

              {/* Non-Overlapping Node Pills */}
              {layout.layoutNodes.map((node) => {
                const meta = getCategoryMeta(node.type);
                const isSelected = String(node.id) === String(activeSelectedId);
                const isHovered = String(node.id) === String(hoveredNodeId);
                const categoryVisible =
                  activeCategory === 'all' ||
                  node.isCenter ||
                  String(node.type || '').toLowerCase() === activeCategory;
                const pathActive =
                  !connectedToActive || connectedToActive.has(String(node.id));

                const nodeOpacity = !categoryVisible ? 0.16 : pathActive ? 1 : 0.25;
                const rx = node.x - node.w / 2;
                const ry = node.y - node.h / 2;

                return (
                  <g
                    key={node.id}
                    data-node-interactive="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label}, ${meta.label}${node.meta ? `, ${node.meta}` : ''}`}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onFocus={() => setHoveredNodeId(node.id)}
                    onBlur={() => setHoveredNodeId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setInternalSelectedId(node.id);
                      onSelectNode?.(node);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setInternalSelectedId(node.id);
                        onSelectNode?.(node);
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      opacity: nodeOpacity,
                      transition: 'opacity 180ms ease',
                    }}
                  >
                    {/* Active halo */}
                    {(isSelected || isHovered) && (
                      <rect
                        x={rx - 3}
                        y={ry - 3}
                        width={node.w + 6}
                        height={node.h + 6}
                        rx={13}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={1.6}
                        strokeOpacity={0.8}
                      />
                    )}

                    {/* Node Card Body */}
                    <rect
                      x={rx}
                      y={ry}
                      width={node.w}
                      height={node.h}
                      rx={10}
                      fill={isSelected ? '#231E18' : node.isCenter ? '#1E1A14' : '#151311'}
                      stroke={isSelected || isHovered ? meta.color : meta.border}
                      strokeWidth={isSelected || node.isCenter ? 1.6 : 1}
                    />

                    {/* Left Category Accent Bar */}
                    <rect
                      x={rx}
                      y={ry + 6}
                      width={3.5}
                      height={node.h - 12}
                      rx={2}
                      fill={meta.color}
                    />

                    {/* Distinct Geometric Shape Marker */}
                    {renderShapeGlyph(meta.shape, rx + 17, node.y, meta.color)}

                    {/* Primary Label */}
                    <text
                      x={rx + 30}
                      y={node.badge ? node.y - 3 : node.y + 4}
                      fill="#F5EFE6"
                      fontSize={node.isCenter ? '12.5' : '11.5'}
                      fontWeight={node.isCenter || isSelected ? '600' : '500'}
                    >
                      {truncateText(node.label, node.isCenter ? 21 : 19)}
                    </text>

                    {/* Secondary Badge / Metric */}
                    {node.badge && (
                      <text
                        x={rx + 30}
                        y={node.y + 12}
                        fill={meta.color}
                        fontSize="9.5"
                        fontWeight="600"
                        letterSpacing="0.4"
                      >
                        {truncateText(node.badge, 22)}
                      </text>
                    )}

                    {/* Degree / connection count pill on right */}
                    {node.degree > 0 && (
                      <g>
                        <rect
                          x={rx + node.w - 28}
                          y={node.y - 9}
                          width={22}
                          height={18}
                          rx={6}
                          fill="rgba(255,255,255,0.06)"
                          stroke="rgba(201,164,107,0.22)"
                          strokeWidth={0.8}
                        />
                        <text
                          x={rx + node.w - 17}
                          y={node.y + 3.5}
                          textAnchor="middle"
                          fill="#E2C899"
                          fontSize="9.5"
                          fontWeight="600"
                        >
                          {node.degree}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Informative Inspector Tooltip */}
          {activeNode && (
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm rounded-xl border border-[#C9A46B]/35 bg-[#151311]/95 backdrop-blur-md px-3.5 py-2.5 text-xs shadow-2xl pointer-events-none">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-editorial text-base text-[#F5EFE6] truncate">
                  {activeNode.label}
                </span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded shrink-0"
                  style={{
                    backgroundColor: getCategoryMeta(activeNode.type).bg,
                    color: getCategoryMeta(activeNode.type).color,
                  }}
                >
                  {activeNode.badge || getCategoryMeta(activeNode.type).label}
                </span>
              </div>
              {activeNode.meta && (
                <p className="text-[#B8AFA2] mt-1 leading-relaxed">{activeNode.meta}</p>
              )}
              <div className="flex items-center justify-between gap-3 mt-1.5 pt-1.5 border-t border-[#C9A46B]/14 text-[10px] text-[#827A6E]">
                <span>
                  Direct links: <strong className="text-[#E2C899]">{activeNode.degree}</strong>
                </span>
                {onSelectNode && <span>Click node to filter or inspect</span>}
              </div>
            </div>
          )}

          {/* Subtle Interaction Guide */}
          <div className="hidden sm:block absolute bottom-2.5 right-3 text-[10px] text-[#827A6E] bg-[#151311]/80 px-2.5 py-1 rounded-lg border border-[#C9A46B]/14 pointer-events-none">
            Hover to trace links · Scroll/± to zoom · Drag to pan · Click node to inspect
          </div>
        </div>
      ) : (
        <div className="p-4 max-h-[440px] overflow-auto bg-[#12100E] space-y-3">
          <input
            type="text"
            value={tableSearch}
            onChange={(e) => setTableSearch(e.target.value)}
            placeholder="Filter network index by name, category, or detail..."
            aria-label="Filter network index"
            className="w-full h-9 px-3 rounded-xl border border-[#C9A46B]/22 bg-[#181512] text-xs text-[#F5EFE6] placeholder:text-[#6B645A] focus:border-[#C9A46B] focus:outline-none"
          />
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C9A46B]/16 text-[#827A6E]">
                <th className="py-2 px-3 uppercase tracking-wider">Entity</th>
                <th className="py-2 px-3 uppercase tracking-wider">Category</th>
                <th className="py-2 px-3 uppercase tracking-wider">Details</th>
                {onSelectNode && <th className="py-2 px-3 uppercase text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A46B]/10">
              {filteredTableNodes.map((node) => {
                const cat = getCategoryMeta(node.type);
                return (
                  <tr key={node.id} className="hover:bg-[#191613]">
                    <td className="py-2.5 px-3 font-medium text-[#F5EFE6]">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span>{node.label}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 uppercase text-[11px]" style={{ color: cat.color }}>
                      {node.badge || cat.label}
                    </td>
                    <td className="py-2.5 px-3 text-[#B8AFA2]">{node.meta || '—'}</td>
                    {onSelectNode && (
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setInternalSelectedId(node.id);
                            onSelectNode(node);
                          }}
                          className="text-[#E2C899] hover:underline font-medium cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
