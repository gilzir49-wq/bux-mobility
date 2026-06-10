'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RegionId } from '@/lib/types';
import { REGION_BY_ID } from '@/lib/regions';

export type Gender = 'male' | 'female';

// ---------------------------------------------------------------------------
// Pure three.js (no react-three-fiber). A code-built parametric humanoid whose
// every body region is its own mesh, so it highlights independently. Driven
// imperatively — we own the renderer, sizing and render loop — which makes init
// 100% reliable (r3f's React-managed init raced in this static-export setup).
// ---------------------------------------------------------------------------

type Kind = 'capsule' | 'sphere' | 'cylinder' | 'box';
type Part = {
  id: string;
  region: RegionId | null;
  kind: Kind;
  args: number[];
  pos: [number, number, number];
};

// Coordinates: y up, +z = front. Tuned to a stylized, gender-neutral figure.
function buildBody(gender: Gender): Part[] {
  const M = gender === 'male';
  const shoulderW = M ? 0.215 : 0.17;
  const hipW = M ? 0.155 : 0.2;
  const armX = shoulderW + 0.015;
  const thighX = hipW * 0.55;

  const parts: Part[] = [];
  let seq = 0;
  const add = (p: Part) => parts.push(p);
  const addLR = (
    base: Omit<Part, 'id' | 'pos'> & { pos: [number, number, number] },
  ) => {
    const [x, y, z] = base.pos;
    const tag = `${base.region ?? base.kind}-${seq++}`;
    add({ ...base, id: `${tag}-L`, pos: [x, y, z] });
    add({ ...base, id: `${tag}-R`, pos: [-x, y, z] });
  };

  // head + neck
  add({ id: 'head', region: null, kind: 'sphere', args: [0.108], pos: [0, 1.64, 0.01] });
  add({ id: 'jaw', region: null, kind: 'sphere', args: [0.07], pos: [0, 1.56, 0.04] });
  add({ id: 'neck', region: 'neck', kind: 'cylinder', args: [0.05, 0.058, 0.12], pos: [0, 1.49, 0] });

  // shoulders
  addLR({ region: 'shoulder', kind: 'sphere', args: [0.078], pos: [shoulderW, 1.37, 0] });

  // torso: rounded trunk + flush selectable zones
  const trunkR = M ? 0.165 : 0.145;
  add({ id: 'trunk', region: null, kind: 'capsule', args: [trunkR, 0.3], pos: [0, 1.13, 0] });
  add({ id: 'chest_pec', region: 'chest_pec', kind: 'box', args: [trunkR * 1.5, 0.19, 0.04], pos: [0, 1.21, trunkR - 0.02] });
  add({ id: 'upper_back_thoracic', region: 'upper_back_thoracic', kind: 'box', args: [trunkR * 1.55, 0.19, 0.04], pos: [0, 1.21, -(trunkR - 0.02)] });
  add({ id: 'lower_back_lumbar', region: 'lower_back_lumbar', kind: 'box', args: [trunkR * 1.35, 0.15, 0.04], pos: [0, 1.0, -(trunkR - 0.02)] });
  addLR({ region: 'lat', kind: 'box', args: [0.045, 0.2, 0.16], pos: [trunkR, 1.12, -0.01] });
  if (!M) {
    addLR({ region: 'chest_pec', kind: 'sphere', args: [0.058], pos: [0.06, 1.17, trunkR - 0.02] });
  }

  // pelvis
  add({ id: 'pelvis', region: null, kind: 'capsule', args: [trunkR * 0.95, 0.05], pos: [0, 0.91, 0] });
  addLR({ region: 'glutes', kind: 'box', args: [hipW * 0.7, 0.15, 0.05], pos: [hipW * 0.45, 0.89, -(trunkR * 0.9)] });
  addLR({ region: 'hip', kind: 'sphere', args: [0.072], pos: [hipW + 0.02, 0.94, 0] });
  add({ id: 'groin_adductors', region: 'groin_adductors', kind: 'box', args: [hipW * 0.95, 0.12, 0.05], pos: [0, 0.83, trunkR * 0.85] });

  // thighs: quad (front) + hamstring (back)
  addLR({ region: 'quad', kind: 'capsule', args: [0.064, 0.18], pos: [thighX, 0.7, 0.032] });
  addLR({ region: 'hamstring', kind: 'capsule', args: [0.062, 0.18], pos: [thighX, 0.7, -0.032] });

  // knees
  addLR({ region: 'knee', kind: 'sphere', args: [0.062], pos: [thighX, 0.49, 0.01] });

  // lower legs: calf (back) + shin filler (front)
  addLR({ region: 'calf', kind: 'capsule', args: [0.05, 0.16], pos: [thighX, 0.31, -0.022] });
  addLR({ region: null, kind: 'capsule', args: [0.044, 0.17], pos: [thighX, 0.31, 0.022] });

  // achilles + ankle + foot
  addLR({ region: 'achilles', kind: 'capsule', args: [0.026, 0.06], pos: [thighX, 0.14, -0.045] });
  addLR({ region: 'ankle', kind: 'sphere', args: [0.046], pos: [thighX, 0.08, 0] });
  addLR({ region: null, kind: 'box', args: [0.07, 0.05, 0.16], pos: [thighX, 0.035, 0.05] });

  // arms: upper (filler) + elbow + forearm (filler) + wrist + hand
  addLR({ region: null, kind: 'capsule', args: [0.05, 0.18], pos: [armX, 1.18, 0] });
  addLR({ region: 'elbow', kind: 'sphere', args: [0.05], pos: [armX + 0.005, 0.99, 0] });
  addLR({ region: null, kind: 'capsule', args: [0.044, 0.17], pos: [armX + 0.008, 0.84, 0] });
  addLR({ region: 'wrist', kind: 'sphere', args: [0.04], pos: [armX + 0.01, 0.71, 0] });
  addLR({ region: null, kind: 'box', args: [0.05, 0.11, 0.04], pos: [armX + 0.01, 0.63, 0] });

  return parts;
}

function makeGeometry(p: Part): THREE.BufferGeometry {
  switch (p.kind) {
    case 'sphere':
      return new THREE.SphereGeometry(p.args[0], 32, 24);
    case 'capsule':
      return new THREE.CapsuleGeometry(p.args[0], p.args[1], 12, 28);
    case 'cylinder':
      return new THREE.CylinderGeometry(p.args[0], p.args[1], p.args[2], 28);
    case 'box':
      return new THREE.BoxGeometry(p.args[0], p.args[1], p.args[2], 4, 4, 4);
  }
}

const SKIN = new THREE.Color('#d9b39a');
const SELECTED = new THREE.Color('#e8503a');
const HOVER = new THREE.Color('#ecc0a8');
const EMISSIVE_SEL = new THREE.Color('#7a1d10');
const EMISSIVE_HOV = new THREE.Color('#5a2a1a');
const BLACK = new THREE.Color('#000000');

export default function BodyModel3D({
  gender,
  selected,
  onToggle,
}: {
  gender: Gender;
  selected: RegionId[];
  onToggle: (r: RegionId) => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<RegionId | null>(null);

  // latest props for use inside the imperative loop / handlers
  const selectedRef = useRef<Set<RegionId>>(new Set(selected));
  const onToggleRef = useRef(onToggle);
  const hoveredRef = useRef<RegionId | null>(null);
  onToggleRef.current = onToggle;

  // three.js objects (persist across renders)
  const sceneRef = useRef<THREE.Scene | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const interactiveRef = useRef<THREE.Mesh[]>([]);

  // recolor every region mesh from the current selected/hover state
  const applyColors = () => {
    const sel = selectedRef.current;
    const hov = hoveredRef.current;
    for (const m of interactiveRef.current) {
      const region = m.userData.region as RegionId;
      const mat = m.material as THREE.MeshStandardMaterial;
      const isSel = sel.has(region);
      const isHov = !isSel && hov === region;
      mat.color.copy(isSel ? SELECTED : isHov ? HOVER : SKIN);
      mat.emissive.copy(isSel ? EMISSIVE_SEL : isHov ? EMISSIVE_HOV : BLACK);
      mat.emissiveIntensity = isSel ? 0.55 : isHov ? 0.25 : 0;
    }
  };

  // (re)build the figure meshes for a gender into the group
  const buildFigure = () => {
    const group = groupRef.current;
    if (!group) return;
    // clear old
    for (let i = group.children.length - 1; i >= 0; i--) {
      const child = group.children[i] as THREE.Mesh;
      group.remove(child);
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
    }
    interactiveRef.current = [];
    for (const p of buildBody(gender)) {
      const geo = makeGeometry(p);
      const mat = new THREE.MeshStandardMaterial({
        color: SKIN.clone(),
        roughness: 0.62,
        metalness: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
      mesh.userData.region = p.region;
      group.add(mesh);
      if (p.region) interactiveRef.current.push(mesh);
    }
    applyColors();
  };

  // ---- set up renderer/scene/camera/controls ONCE ----
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.05, 3.7);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';

    // lights
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe7d3c4, 0.6));
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const d1 = new THREE.DirectionalLight(0xffffff, 1.25);
    d1.position.set(2.5, 4, 3);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xffffff, 0.5);
    d2.position.set(-3, 2.5, 2);
    scene.add(d2);
    const d3 = new THREE.DirectionalLight(0xffffff, 0.45);
    d3.position.set(0, 1, -4);
    scene.add(d3);

    // figure group
    const group = new THREE.Group();
    group.position.set(0, -0.85, 0);
    groupRef.current = group;
    scene.add(group);
    buildFigure();

    // controls — full 360° freedom (around + up/down)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.minDistance = 1.4;
    controls.maxDistance = 5;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.target.set(0, 0.02, 0);

    // sizing — driven by our own ResizeObserver (never races)
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, true);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // render loop
    let raf = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // ---- picking (hover + click) ----
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const drag = { x: 0, y: 0, moved: false };

    const toNdc = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };
    const pick = (): RegionId | null => {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(interactiveRef.current, false);
      return hits.length ? (hits[0].object.userData.region as RegionId) : null;
    };

    const onMove = (e: PointerEvent) => {
      if (drag.moved || (e.buttons & 1) === 0) {
        // hover only when not dragging
        if ((e.buttons & 1) === 0) {
          toNdc(e);
          const region = pick();
          if (region !== hoveredRef.current) {
            hoveredRef.current = region;
            setHovered(region);
            applyColors();
            renderer.domElement.style.cursor = region ? 'pointer' : 'grab';
          }
        }
      }
      if ((e.buttons & 1) === 1) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) drag.moved = true;
      }
    };
    const onDown = (e: PointerEvent) => {
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved = false;
    };
    const onUp = (e: PointerEvent) => {
      if (drag.moved) return; // was a rotate-drag
      toNdc(e);
      const region = pick();
      if (region) onToggleRef.current(region);
    };
    const el = renderer.domElement;
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      controls.dispose();
      for (const m of group.children as THREE.Mesh[]) {
        m.geometry?.dispose();
        (m.material as THREE.Material)?.dispose();
      }
      renderer.dispose();
      if (el.parentNode === mount) mount.removeChild(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // rebuild figure when gender changes
  useEffect(() => {
    buildFigure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gender]);

  // recolor when selection changes
  useEffect(() => {
    selectedRef.current = new Set(selected);
    applyColors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return (
    <div ref={mountRef} className="absolute inset-0">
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
