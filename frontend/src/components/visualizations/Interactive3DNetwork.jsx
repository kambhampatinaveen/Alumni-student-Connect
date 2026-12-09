import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Box,
  Compass,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Table as TableIcon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const NODE_COLORS = {
  hub: 0xe2c899,
  alumni: 0xc9a46b,
  company: 0x4e9f76,
  student: 0xd48c46,
  department: 0xa8824b,
  event: 0xe09f67,
  referral: 0x5da982,
  mentorship: 0xc9a46b,
};

function buildNodeGeometry(nodes = []) {
  const count = nodes.length;
  if (count === 0) return [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  return nodes.map((node, index) => {
    if (
      typeof node.x === 'number' &&
      typeof node.y === 'number' &&
      typeof node.z === 'number'
    ) {
      return { ...node, px: node.x, py: node.y, pz: node.z };
    }

    if (index === 0 && node.isCenter) {
      return { ...node, px: 0, py: 0, pz: 0 };
    }

    const effectiveIndex = nodes[0]?.isCenter ? index - 1 : index;
    const effectiveCount = Math.max(1, nodes[0]?.isCenter ? count - 1 : count);
    const y = effectiveCount === 1 ? 0 : 1 - (effectiveIndex / (effectiveCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * effectiveIndex;
    const shellRadius = node.radius ?? (node.type === 'hub' ? 1.15 : 1.78);

    return {
      ...node,
      px: Math.cos(theta) * radiusAtY * shellRadius,
      py: y * shellRadius,
      pz: Math.sin(theta) * radiusAtY * shellRadius,
    };
  });
}

export default function Interactive3DNetwork({
  nodes = [],
  edges = [],
  title = 'Three.js Fellowship Constellation',
  subtitle = 'Drag to orbit · Scroll or use controls to inspect spatial connections',
  height = 400,
  selectedNodeId = null,
  onSelectNode = null,
  showTableToggle = true,
  className = '',
}) {
  const mountRef = useRef(null);
  const rotationRef = useRef({ x: 0.22, y: 0.48 });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, moved: false });
  const hoveredIdRef = useRef(null);
  const labelRefs = useRef(new Map());

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [internalSelectedId, setInternalSelectedId] = useState(null);
  const [viewMode, setViewMode] = useState('3d');
  const [webglError, setWebglError] = useState(false);

  const activeSelectedId = selectedNodeId ?? internalSelectedId;
  const positionedNodes = useMemo(() => buildNodeGeometry(nodes), [nodes]);

  const selectedNode = useMemo(
    () => positionedNodes.find((n) => String(n.id) === String(activeSelectedId)) || null,
    [positionedNodes, activeSelectedId]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setAutoRotate(false);
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(280, container.clientWidth || 600);
    const h = height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 100);
    camera.position.set(0, 0, 5.4 / zoom);

    // Warm Editorial Three-Point Lighting
    const ambient = new THREE.AmbientLight(0xf5efe6, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe2c899, 1.45);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc9a46b, 1.1, 18);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Architectural Geodesic Wireframe Shell
    const shellGeom = new THREE.SphereGeometry(1.92, 24, 16);
    const wireGeom = new THREE.WireframeGeometry(shellGeom);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xc9a46b,
      transparent: true,
      opacity: 0.09,
    });
    const shellWire = new THREE.LineSegments(wireGeom, wireMat);
    group.add(shellWire);

    // Equatorial bronze orbital ring
    const ringGeom = new THREE.TorusGeometry(1.94, 0.008, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9a46b,
      transparent: true,
      opacity: 0.26,
    });
    const ringMesh = new THREE.Mesh(ringGeom, ringMat);
    ringMesh.rotation.x = Math.PI / 2.2;
    group.add(ringMesh);

    // Nodes
    const nodePosMap = new Map();
    const interactableMeshes = [];
    const sphereGeomCache = new Map();

    positionedNodes.forEach((node) => {
      const r = node.isCenter ? 0.16 : node.type === 'hub' ? 0.12 : 0.088;
      if (!sphereGeomCache.has(r)) sphereGeomCache.set(r, new THREE.SphereGeometry(r, 24, 24));

      const isSelected = String(node.id) === String(activeSelectedId);
      const baseHex = NODE_COLORS[node.type] || 0xc9a46b;
      const mat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xf5efe6 : baseHex,
        emissive: isSelected ? 0xc9a46b : baseHex,
        emissiveIntensity: isSelected ? 0.55 : node.isCenter ? 0.32 : 0.16,
        roughness: 0.28,
        metalness: 0.65,
      });

      const mesh = new THREE.Mesh(sphereGeomCache.get(r), mat);
      mesh.position.set(node.px, node.py, node.pz);
      mesh.userData = { node };
      group.add(mesh);
      interactableMeshes.push(mesh);
      nodePosMap.set(String(node.id), new THREE.Vector3(node.px, node.py, node.pz));
    });

    // Edge Links
    const edgePositions = [];
    edges.forEach((edge) => {
      const a = nodePosMap.get(String(edge.source));
      const b = nodePosMap.get(String(edge.target));
      if (a && b) {
        edgePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    });

    let edgeGeom;
    let edgeMat;
    if (edgePositions.length > 0) {
      edgeGeom = new THREE.BufferGeometry();
      edgeGeom.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
      edgeMat = new THREE.LineBasicMaterial({
        color: 0xc9a46b,
        transparent: true,
        opacity: 0.28,
      });
      group.add(new THREE.LineSegments(edgeGeom, edgeMat));
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tmpVec = new THREE.Vector3();

    const updateProjectedLabels = (curW, curH) => {
      group.updateMatrixWorld();
      interactableMeshes.forEach((mesh) => {
        const n = mesh.userData.node;
        const el = labelRefs.current.get(String(n.id));
        if (!el) return;

        tmpVec.copy(mesh.position).applyMatrix4(group.matrixWorld);
        const worldZ = tmpVec.z;
        tmpVec.project(camera);

        const sx = (tmpVec.x * 0.5 + 0.5) * curW;
        const sy = (-tmpVec.y * 0.5 + 0.5) * curH;
        const isSelected = String(n.id) === String(activeSelectedId);
        const isHovered = String(n.id) === String(hoveredIdRef.current);
        const visible = worldZ > -0.35 || n.isCenter || isSelected || isHovered;

        el.style.transform = `translate(${sx + 10}px, ${sy - 10}px)`;
        el.style.opacity = visible ? (worldZ > 0.15 || isSelected || isHovered ? '1' : '0.72') : '0';
      });
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth || 600);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    const hitTest = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactableMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.node : null;
    };

    const onPointerDown = (e) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true;
        rotationRef.current.y += dx * 0.0065;
        rotationRef.current.x = Math.max(-1.2, Math.min(1.2, rotationRef.current.x + dy * 0.0065));
        velocityRef.current = { vx: dx * 0.0007, vy: dy * 0.0007 };
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        return;
      }

      const hit = hitTest(e.clientX, e.clientY);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredNode(hit);
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e) => {
      const moved = dragRef.current.moved;
      dragRef.current.active = false;
      if (!moved) {
        const hit = hitTest(e.clientX, e.clientY);
        if (hit) {
          setInternalSelectedId(hit.id);
          onSelectNode?.(hit);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    const animate = () => {
      if (!dragRef.current.active) {
        if (autoRotate && !prefersReducedMotion) {
          rotationRef.current.y += 0.003;
        }
        rotationRef.current.y += velocityRef.current.vx;
        rotationRef.current.x = Math.max(
          -1.2,
          Math.min(1.2, rotationRef.current.x + velocityRef.current.vy)
        );
        velocityRef.current.vx *= 0.92;
        velocityRef.current.vy *= 0.92;
      }

      group.rotation.x = rotationRef.current.x;
      group.rotation.y = rotationRef.current.y;
      camera.position.z += (5.4 / zoom - camera.position.z) * 0.14;

      const curW = Math.max(280, container.clientWidth || width);
      renderer.render(scene, camera);
      updateProjectedLabels(curW, h);
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      shellGeom.dispose();
      wireGeom.dispose();
      wireMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      edgeGeom?.dispose();
      edgeMat?.dispose();
      sphereGeomCache.forEach((g) => g.dispose());
      interactableMeshes.forEach((m) => m.material.dispose());
      renderer.dispose();
    };
  }, [
    positionedNodes,
    edges,
    height,
    zoom,
    autoRotate,
    prefersReducedMotion,
    activeSelectedId,
    viewMode,
    onSelectNode,
  ]);

  const handleKeyDown = (e) => {
    if (viewMode !== '3d') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      rotationRef.current.y -= 0.16;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      rotationRef.current.y += 0.16;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rotationRef.current.x = Math.max(-1.2, rotationRef.current.x - 0.12);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      rotationRef.current.x = Math.min(1.2, rotationRef.current.x + 0.12);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))));
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))));
    } else if (e.key === '0') {
      e.preventDefault();
      rotationRef.current = { x: 0.22, y: 0.48 };
      setZoom(1);
    }
  };

  const resetView = () => {
    rotationRef.current = { x: 0.22, y: 0.48 };
    velocityRef.current = { vx: 0, vy: 0 };
    setZoom(1);
  };

  return (
    <div className={`surface-card overflow-hidden ${className}`}>
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#C9A46B]/14 bg-[#191613]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#C9A46B] shrink-0" aria-hidden="true" />
            <h3 className="font-serif-editorial text-lg text-[#F5EFE6] truncate">{title}</h3>
          </div>
          {subtitle && (
            <p className="text-xs text-[#827A6E] mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {viewMode === '3d' && !webglError && (
            <>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-label={autoRotate ? 'Pause 3D orbit' : 'Resume 3D orbit'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#C9A46B]/22 bg-[#141210] text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{autoRotate ? 'Pause' : 'Orbit'}</span>
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={resetView}
                aria-label="Reset camera"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {showTableToggle && (
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === '3d' ? 'table' : '3d'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#C9A46B]/30 bg-[#141210] text-[#E2C899] hover:border-[#C9A46B] cursor-pointer"
            >
              {viewMode === '3d' ? (
                <>
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Index</span>
                </>
              ) : (
                <>
                  <Box className="w-3.5 h-3.5" />
                  <span>3D View</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Viewport or Accessible Index */}
      {viewMode === '3d' && !webglError ? (
        <div
          tabIndex={0}
          role="img"
          aria-label={`${title}. Interactive Three.js 3D graph with ${nodes.length} nodes. Use arrow keys to rotate or switch to Index view.`}
          onKeyDown={handleKeyDown}
          className="relative w-full bg-[#0E0D0B] overflow-hidden focus:outline-none"
          style={{ height }}
        >
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* 3D Projected Labels Overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {positionedNodes.map((n) => {
              const isSelected = String(n.id) === String(activeSelectedId);
              return (
                <div
                  key={n.id}
                  ref={(el) => {
                    if (el) labelRefs.current.set(String(n.id), el);
                    else labelRefs.current.delete(String(n.id));
                  }}
                  className={`absolute top-0 left-0 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap transition-opacity duration-150 ${
                    isSelected || n.isCenter
                      ? 'bg-[#1D1A16]/92 border-[#C9A46B]/60 text-[#F5EFE6]'
                      : 'bg-[#141210]/82 border-[#C9A46B]/22 text-[#D5CCC0]'
                  }`}
                >
                  {n.label}
                </div>
              );
            })}
          </div>

          {(hoveredNode || selectedNode) && (
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs rounded-xl border border-[#C9A46B]/30 bg-[#151311]/92 backdrop-blur-md px-3.5 py-2.5 text-xs pointer-events-none">
              {(() => {
                const active = hoveredNode || selectedNode;
                return (
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-editorial text-base text-[#F5EFE6] truncate">
                        {active.label}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#C9A46B]/20 text-[#E2C899]">
                        {active.badge || active.type}
                      </span>
                    </div>
                    {active.meta && <p className="text-[#B8AFA2]">{active.meta}</p>}
                  </div>
                );
              })()}
            </div>
          )}

          <div className="hidden sm:flex items-center gap-2 absolute top-3 right-3 px-2.5 py-1 rounded-lg border border-[#C9A46B]/20 bg-[#151311]/85 text-[11px] text-[#B8AFA2]">
            <Maximize2 className="w-3 h-3 text-[#C9A46B]" aria-hidden="true" />
            <span className="font-mono-data">
              Three.js · {nodes.length} nodes · {edges.length} links
            </span>
          </div>
        </div>
      ) : (
        <div className="p-4 max-h-[420px] overflow-auto bg-[#12100E]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C9A46B]/16 text-[#827A6E]">
                <th className="py-2 px-3 uppercase tracking-wider">Node</th>
                <th className="py-2 px-3 uppercase tracking-wider">Category</th>
                <th className="py-2 px-3 uppercase tracking-wider">Details</th>
                {onSelectNode && <th className="py-2 px-3 uppercase text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A46B]/10">
              {nodes.map((node) => (
                <tr key={node.id}>
                  <td className="py-2.5 px-3 font-medium text-[#F5EFE6]">{node.label}</td>
                  <td className="py-2.5 px-3 uppercase text-[11px] text-[#C9A46B]">
                    {node.badge || node.type}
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
