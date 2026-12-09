import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { BarChart3, Box, RotateCcw, Table as TableIcon } from 'lucide-react';

const BRONZE_HEX = [0xc9a46b, 0xe2c899, 0xa8824b, 0x4e9f76, 0xd48c46, 0x8c6a3b];
const BRONZE_CSS = ['#C9A46B', '#E2C899', '#A8824B', '#4E9F76', '#D48C46', '#8C6A3B'];

export default function Telemetry3DPrism({
  data = [],
  title = '3D Spatial Telemetry',
  subtitle = 'Interactive Three.js cohort distribution',
  valueLabel = 'Records',
  selectedKey = null,
  onSelectBar = null,
  height = 310,
  className = '',
}) {
  const mountRef = useRef(null);
  const yawRef = useRef(0.45);
  const pitchRef = useRef(0.38);
  const dragRef = useRef({ active: false, lastX: 0, moved: false });
  const overlayRefs = useRef(new Map());

  const [viewMode, setViewMode] = useState('3d');
  const [webglError, setWebglError] = useState(false);

  const normalized = useMemo(() => {
    const items = (Array.isArray(data) ? data : []).slice(0, 7);
    const maxVal = Math.max(1, ...items.map((d) => Number(d.value) || 0));
    return items.map((item, idx) => ({
      key: item.key ?? item.label ?? String(idx),
      label: String(item.label ?? 'Item'),
      value: Number(item.value) || 0,
      ratio: Math.max(0.12, (Number(item.value) || 0) / maxVal),
      hex: BRONZE_HEX[idx % BRONZE_HEX.length],
      color: item.color || BRONZE_CSS[idx % BRONZE_CSS.length],
    }));
  }, [data]);

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(280, container.clientWidth || 500);
    const h = height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / h, 0.1, 100);
    camera.position.set(0, 1.9, 6.2);
    camera.lookAt(0, 0.55, 0);

    scene.add(new THREE.AmbientLight(0xf5efe6, 0.65));
    const key = new THREE.DirectionalLight(0xe2c899, 1.45);
    key.position.set(3.5, 6, 4);
    scene.add(key);

    const group = new THREE.Group();
    scene.add(group);

    // Base obsidian plinth
    const plinthGeom = new THREE.BoxGeometry(5.0, 0.08, 1.8);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1d1916,
      roughness: 0.7,
      metalness: 0.25,
    });
    const plinth = new THREE.Mesh(plinthGeom, plinthMat);
    plinth.position.y = -0.04;
    group.add(plinth);

    const count = normalized.length;
    const span = 3.8;
    const barMeshes = [];
    const barGeometries = [];

    normalized.forEach((bar, idx) => {
      const colH = Math.max(0.26, bar.ratio * 2.15);
      const geom = new THREE.BoxGeometry(0.46, colH, 0.46);
      barGeometries.push(geom);
      const isSelected = selectedKey && String(selectedKey) === String(bar.key);
      const mat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xf5efe6 : bar.hex,
        emissive: bar.hex,
        emissiveIntensity: isSelected ? 0.35 : 0.08,
        roughness: 0.32,
        metalness: 0.65,
      });
      const mesh = new THREE.Mesh(geom, mat);
      const xPos = count === 1 ? 0 : -span / 2 + (idx / (count - 1)) * span;
      mesh.position.set(xPos, colH / 2, 0);
      mesh.userData = { bar, topPos: new THREE.Vector3(xPos, colH + 0.18, 0) };
      group.add(mesh);
      barMeshes.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tmpVec = new THREE.Vector3();

    const updateOverlays = (curW, curH) => {
      group.updateMatrixWorld();
      barMeshes.forEach((mesh) => {
        const { bar, topPos } = mesh.userData;
        const el = overlayRefs.current.get(String(bar.key));
        if (!el) return;
        tmpVec.copy(topPos).applyMatrix4(group.matrixWorld).project(camera);
        const sx = (tmpVec.x * 0.5 + 0.5) * curW;
        const sy = (-tmpVec.y * 0.5 + 0.5) * curH;
        el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%)`;
      });
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth || 500);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);

    const onDown = (e) => {
      dragRef.current = { active: true, lastX: e.clientX, moved: false };
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      if (Math.abs(dx) > 2) dragRef.current.moved = true;
      yawRef.current = Math.max(-1.2, Math.min(1.2, yawRef.current + dx * 0.008));
      dragRef.current.lastX = e.clientX;
    };

    const onUp = (e) => {
      const moved = dragRef.current.moved;
      dragRef.current.active = false;
      if (!moved && onSelectBar) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(barMeshes, false);
        if (hits.length > 0) onSelectBar(hits[0].object.userData.bar);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);

    let raf = 0;
    const renderLoop = () => {
      group.rotation.y += (yawRef.current - group.rotation.y) * 0.14;
      group.rotation.x += (pitchRef.current - 0.35 - group.rotation.x) * 0.14;
      const curW = Math.max(280, container.clientWidth || width);
      renderer.render(scene, camera);
      updateOverlays(curW, h);
      raf = window.requestAnimationFrame(renderLoop);
    };
    raf = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      plinthGeom.dispose();
      plinthMat.dispose();
      barGeometries.forEach((g) => g.dispose());
      barMeshes.forEach((m) => m.material.dispose());
      renderer.dispose();
    };
  }, [normalized, selectedKey, height, viewMode, onSelectBar]);

  return (
    <div className={`surface-card overflow-hidden ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#C9A46B]/14 bg-[#191613]">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#C9A46B]" aria-hidden="true" />
            <h3 className="font-serif-editorial text-lg text-[#F5EFE6]">{title}</h3>
          </div>
          {subtitle && <p className="text-xs text-[#827A6E] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          {viewMode === '3d' && !webglError && (
            <>
              <button
                type="button"
                onClick={() => {
                  yawRef.current = 0.45;
                  pitchRef.current = 0.38;
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#141210] text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                Iso
              </button>
              <button
                type="button"
                onClick={() => {
                  yawRef.current = 0.02;
                  pitchRef.current = 0.25;
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-[#C9A46B]/22 bg-[#141210] text-[#F5EFE6] hover:border-[#C9A46B]/45 cursor-pointer"
              >
                Front
              </button>
              <button
                type="button"
                onClick={() => {
                  yawRef.current = 0.45;
                  pitchRef.current = 0.38;
                }}
                aria-label="Reset 3D angle"
                className="p-1.5 rounded-lg border border-[#C9A46B]/22 bg-[#141210] text-[#B8AFA2] hover:text-[#F5EFE6] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setViewMode((m) => (m === '3d' ? 'table' : '3d'))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#C9A46B]/30 bg-[#141210] text-[#E2C899] hover:border-[#C9A46B] cursor-pointer"
          >
            {viewMode === '3d' ? (
              <>
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </>
            ) : (
              <>
                <Box className="w-3.5 h-3.5" />
                <span>3D</span>
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === '3d' && !webglError ? (
        <div className="relative w-full bg-[#0E0D0B] overflow-hidden" style={{ height }}>
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          <div className="absolute inset-0 pointer-events-none">
            {normalized.map((bar) => (
              <div
                key={bar.key}
                ref={(el) => {
                  if (el) overlayRefs.current.set(String(bar.key), el);
                  else overlayRefs.current.delete(String(bar.key));
                }}
                className="absolute top-0 left-0 flex flex-col items-center whitespace-nowrap"
              >
                <span className="font-mono-data text-[11px] font-semibold text-[#F5EFE6] bg-[#151311]/90 px-1.5 py-0.5 rounded border border-[#C9A46B]/25">
                  {bar.label}: {bar.value}
                </span>
              </div>
            ))}
          </div>

          <div className="absolute bottom-2.5 right-3 text-[10px] text-[#827A6E] pointer-events-none">
            Drag horizontally to orbit · Click column to filter
          </div>
        </div>
      ) : (
        <div className="p-4 max-h-[310px] overflow-auto bg-[#12100E]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C9A46B]/16 text-[#827A6E]">
                <th className="py-2 px-3 uppercase tracking-wider">Segment</th>
                <th className="py-2 px-3 uppercase tracking-wider text-right">{valueLabel}</th>
                {onSelectBar && <th className="py-2 px-3 uppercase text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C9A46B]/10">
              {normalized.map((item) => (
                <tr key={item.key}>
                  <td className="py-2 px-3 font-medium text-[#F5EFE6] flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </td>
                  <td className="py-2 px-3 text-right font-mono-data font-semibold text-[#E2C899]">
                    {item.value.toLocaleString()}
                  </td>
                  {onSelectBar && (
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectBar(item)}
                        className="text-[#C9A46B] font-semibold hover:underline cursor-pointer"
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
      )}
    </div>
  );
}
