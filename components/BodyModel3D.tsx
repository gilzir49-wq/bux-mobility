'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RegionId } from '@/lib/types';
import { REGION_BY_ID } from '@/lib/regions';

export type Gender = 'male' | 'female';

// ---------------------------------------------------------------------------
// A code-built, parametric humanoid mannequin. Each body region is its own
// mesh tagged with a RegionId, so it highlights independently when selected.
// No external 3D assets → fully offline, small, self-contained.
// ---------------------------------------------------------------------------

type Kind = 'capsule' | 'sphere' | 'roundedBox' | 'cylinder';
type Part = {
  id: string;
  region: RegionId | null;
  kind: Kind;
  args: number[]; // geometry args
  pos: [number, number, number];
  rot?: [number, number, number];
};

// Build the full part list for a given gender. Coordinates: y up, +z = front.
function buildBody(gender: Gender): Part[] {
  const M = gender === 'male';
  const shoulderW = M ? 0.215 : 0.17;
  const hipW = M ? 0.155 : 0.2;
  const torsoW = shoulderW * 1.55;
  const armX = shoulderW + 0.015;
  const thighX = hipW * 0.55;

  const parts: Part[] = [];
  let seq = 0;
  const add = (p: Part) => parts.push(p);
  // mirror helper for bilateral parts (unique ids via a sequence counter)
  const addLR = (base: Omit<Part, 'id' | 'pos'> & { pos: [number, number, number] }) => {
    const [x, y, z] = base.pos;
    const tag = `${base.region ?? base.kind}-${seq++}`;
    add({ ...base, id: `${tag}-L`, pos: [x, y, z] });
    add({ ...base, id: `${tag}-R`, pos: [-x, y, z] });
  };

  // ---- head + neck ----
  add({ id: 'head', region: null, kind: 'sphere', args: [0.115, 24, 20], pos: [0, 1.63, 0.01] });
  add({ id: 'jaw', region: null, kind: 'sphere', args: [0.075, 16, 14], pos: [0, 1.55, 0.05] });
  add({ id: 'neck', region: 'neck', kind: 'cylinder', args: [0.052, 0.06, 0.11, 16], pos: [0, 1.49, 0] });

  // ---- shoulders ----
  addLR({ region: 'shoulder', kind: 'sphere', args: [0.078, 18, 16], pos: [shoulderW, 1.37, 0] });

  // ---- torso: a rounded trunk mass + flush selectable surface zones ----
  const trunkR = M ? 0.165 : 0.145;
  add({ id: 'trunk', region: null, kind: 'capsule', args: [trunkR, 0.3, 8, 18], pos: [0, 1.13, 0] });
  // chest (front) / thoracic (back) / lumbar (back) sit on the trunk surface
  add({ id: 'chest_pec', region: 'chest_pec', kind: 'roundedBox', args: [trunkR * 1.5, 0.19, 0.05], pos: [0, 1.21, trunkR - 0.01] });
  add({ id: 'upper_back_thoracic', region: 'upper_back_thoracic', kind: 'roundedBox', args: [trunkR * 1.55, 0.19, 0.05], pos: [0, 1.21, -(trunkR - 0.01)] });
  add({ id: 'lower_back_lumbar', region: 'lower_back_lumbar', kind: 'roundedBox', args: [trunkR * 1.35, 0.15, 0.05], pos: [0, 1.0, -(trunkR - 0.02)] });
  addLR({ region: 'lat', kind: 'roundedBox', args: [0.05, 0.2, 0.16], pos: [trunkR + 0.005, 1.12, -0.01] });

  // ---- pelvis: rounded mass + zones ----
  add({ id: 'pelvis', region: null, kind: 'capsule', args: [trunkR * 0.95, 0.05, 8, 18], pos: [0, 0.91, 0] });
  addLR({ region: 'glutes', kind: 'roundedBox', args: [hipW * 0.7, 0.15, 0.05], pos: [hipW * 0.45, 0.89, -(trunkR * 0.9)] });
  addLR({ region: 'hip', kind: 'sphere', args: [0.072, 18, 16], pos: [hipW + 0.02, 0.94, 0] });
  add({ id: 'groin_adductors', region: 'groin_adductors', kind: 'roundedBox', args: [hipW * 0.95, 0.12, 0.05], pos: [0, 0.83, trunkR * 0.85] });

  // ---- thighs: quad (front) + hamstring (back) ----
  addLR({ region: 'quad', kind: 'capsule', args: [0.064, 0.18, 6, 14], pos: [thighX, 0.7, 0.032] });
  addLR({ region: 'hamstring', kind: 'capsule', args: [0.062, 0.18, 6, 14], pos: [thighX, 0.7, -0.032] });

  // ---- knees ----
  addLR({ region: 'knee', kind: 'sphere', args: [0.062, 18, 16], pos: [thighX, 0.49, 0.01] });

  // ---- lower legs: calf (back) + shin filler (front) ----
  addLR({ region: 'calf', kind: 'capsule', args: [0.05, 0.16, 6, 14], pos: [thighX, 0.31, -0.022] });
  addLR({ region: null, kind: 'capsule', args: [0.044, 0.17, 6, 12], pos: [thighX, 0.31, 0.022] });
  add({ id: 'shin-merge', region: null, kind: 'capsule', args: [0.001, 0.001, 2, 3], pos: [0, -5, 0] }); // noop spacer

  // ---- achilles + ankle + foot ----
  addLR({ region: 'achilles', kind: 'capsule', args: [0.026, 0.06, 4, 10], pos: [thighX, 0.14, -0.045] });
  addLR({ region: 'ankle', kind: 'sphere', args: [0.046, 16, 14], pos: [thighX, 0.08, 0] });
  addLR({ region: null, kind: 'roundedBox', args: [0.07, 0.05, 0.16, 4, 0.025], pos: [thighX, 0.035, 0.05] });

  // ---- arms: upper (filler) + elbow + forearm (filler) + wrist + hand ----
  addLR({ region: null, kind: 'capsule', args: [0.05, 0.18, 6, 12], pos: [armX, 1.18, 0] });
  addLR({ region: 'elbow', kind: 'sphere', args: [0.05, 16, 14], pos: [armX + 0.005, 0.99, 0] });
  addLR({ region: null, kind: 'capsule', args: [0.044, 0.17, 6, 12], pos: [armX + 0.008, 0.84, 0] });
  addLR({ region: 'wrist', kind: 'sphere', args: [0.04, 16, 14], pos: [armX + 0.01, 0.71, 0] });
  addLR({ region: null, kind: 'roundedBox', args: [0.05, 0.11, 0.04, 4, 0.02], pos: [armX + 0.01, 0.63, 0] });

  return parts.filter((p) => p.pos[1] > -1); // drop spacer
}

function Geometry({ kind, args }: { kind: Kind; args: number[] }) {
  switch (kind) {
    case 'sphere':
      return <sphereGeometry args={args as [number, number, number]} />;
    case 'capsule':
      return <capsuleGeometry args={args as [number, number, number, number]} />;
    case 'cylinder':
      return <cylinderGeometry args={args as [number, number, number, number]} />;
    case 'roundedBox':
      // plain box (first 3 args = w,h,d); avoids the drei RoundedBox dependency
      return <boxGeometry args={[args[0], args[1], args[2]]} />;
    default:
      return null;
  }
}

const BODY_COLOR = '#7f9a86';
const BODY_COLOR_FILL = '#6f8a77';
const SELECTED_COLOR = '#FFD400';
const HOVER_COLOR = '#9ed0a8';

function PartMesh({
  part,
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  part: Part;
  selected: boolean;
  hovered: boolean;
  onSelect: (r: RegionId, e: ThreeEvent<MouseEvent>) => void;
  onHover: (r: RegionId | null) => void;
}) {
  const interactive = !!part.region;
  const color = selected
    ? SELECTED_COLOR
    : interactive && hovered
      ? HOVER_COLOR
      : interactive
        ? BODY_COLOR
        : BODY_COLOR_FILL;

  const common = {
    position: part.pos,
    rotation: part.rot,
    castShadow: true,
  } as any;

  const handlers = interactive
    ? {
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(part.region as RegionId, e);
        },
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover(part.region);
          document.body.style.cursor = 'pointer';
        },
        onPointerOut: () => {
          onHover(null);
          document.body.style.cursor = 'auto';
        },
      }
    : {};

  return (
    <mesh {...common} {...handlers}>
      <Geometry kind={part.kind} args={part.args} />
      <meshStandardMaterial
        color={color}
        roughness={0.82}
        metalness={0.02}
        emissive={selected ? '#5a4d00' : '#000000'}
        emissiveIntensity={selected ? 0.5 : 0}
      />
    </mesh>
  );
}

function Figure({
  gender,
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  gender: Gender;
  selected: Set<RegionId>;
  hovered: RegionId | null;
  onSelect: (r: RegionId, e: ThreeEvent<MouseEvent>) => void;
  onHover: (r: RegionId | null) => void;
}) {
  const parts = useMemo(() => buildBody(gender), [gender]);
  return (
    <group position={[0, -0.85, 0]}>
      {parts.map((p) => (
        <PartMesh
          key={p.id}
          part={p}
          selected={!!p.region && selected.has(p.region)}
          hovered={!!p.region && hovered === p.region}
          onSelect={onSelect}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

export default function BodyModel3D({
  gender,
  selected,
  onToggle,
}: {
  gender: Gender;
  selected: RegionId[];
  onToggle: (r: RegionId) => void;
}) {
  const sel = useMemo(() => new Set(selected), [selected]);
  const [hovered, setHovered] = useState<RegionId | null>(null);
  // guard so a rotate-drag doesn't count as a region click
  const drag = useRef({ x: 0, y: 0, moved: false });

  // r3f's container measurement races with layout when this component loads via
  // dynamic import → the canvas occasionally sticks at the default 300×150.
  // Fix: measure the container ourselves and only mount <Canvas> once we have a
  // real size, so r3f's first (and only) measurement is already correct.
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ready = size.w > 0 && size.h > 0;

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y);
    if (d > 7) drag.current.moved = true;
  };

  const handleSelect = (r: RegionId) => {
    if (drag.current.moved) return; // was a drag, not a tap
    onToggle(r);
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
    >
      {ready && (
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.05, 3.7], fov: 42 }}
        style={{ width: size.w, height: size.h, display: 'block', touchAction: 'none' }}
        resize={{ debounce: 0, scroll: false }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => setHovered(null)}
        onCreated={(state) => {
          (window as any).__scene = state.scene;
          (window as any).__cam = state.camera;
          // Drive renderer size from our own observer so it can never get
          // stuck at r3f's default 300×150.
          const el = containerRef.current;
          if (el) {
            const apply = () => state.setSize(el.clientWidth, el.clientHeight);
            apply();
            const ro = new ResizeObserver(apply);
            ro.observe(el);
          }
        }}
      >
        <hemisphereLight args={['#ffffff', '#9fb09a', 0.55]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.3} />
        <directionalLight position={[-3, 2, -2]} intensity={0.35} />

        <Figure
          gender={gender}
          selected={sel}
          hovered={hovered}
          onSelect={handleSelect}
          onHover={setHovered}
        />

        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={1.6}
          maxDistance={4.5}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI - 0.15}
          target={[0, 0.02, 0]}
          makeDefault
        />
      </Canvas>
      )}

      {/* hovered region label */}
      {hovered && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-bux-green-dark/90 px-3.5 py-1.5 text-sm font-bold text-white shadow-card">
          {REGION_BY_ID[hovered]?.he}
          <span className="display ms-1.5 text-xs text-bux-yellow" dir="ltr">
            {REGION_BY_ID[hovered]?.en}
          </span>
        </div>
      )}
    </div>
  );
}
