'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RegionId } from '@/lib/types';
import { REGION_BY_ID } from '@/lib/regions';

export type Gender = 'male' | 'female';

// ---------------------------------------------------------------------------
// Realistic body map: a real human mesh (GLB) you rotate freely, with a VISIBLE
// tappable dot on every joint/region. The dots are auto-calibrated to the mesh
// surface (raycast at load), so they always sit on the body — no guessing where
// to tap. Tap a dot (or near it) → it turns red. Built imperatively in three.js
// so init/sizing never race.
// ---------------------------------------------------------------------------

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const MODEL_URL = `${BASE}/models/human.glb`;

const SKIN = '#d8a98a';
const DOT_IDLE = new THREE.Color('#1f5d24'); // brand green — "tap me"
const DOT_HOVER = new THREE.Color('#ffd400'); // yellow
const DOT_SELECTED = new THREE.Color('#e8412c'); // pain red

// Body normalised to: feet at FEET_Y, height HEIGHT, centred x/z = 0.
const FEET_Y = -0.92;
const HEIGHT = 1.78;

// Each selectable spot is anchored to a SKELETON BONE (exact joint position,
// even after the arms are posed) — far more reliable than guessing by height.
// `bone`/`bone2`+`t` give the centre; `dir` is which way to push it onto the
// skin; `both` mirrors limb bones to the other side. yo nudges along the limb.
type Spec = {
  region: RegionId;
  bone: string;
  bone2?: string;
  t?: number; // lerp bone→bone2 (for muscle bellies between two joints)
  dir: 'front' | 'back' | 'side';
  yo?: number; // vertical nudge (fraction of HEIGHT)
  both?: boolean; // limb → mirror Left/Right
  xo?: number; // for centred bones, offset to two sides
};
const SPECS: Spec[] = [
  { region: 'neck', bone: 'Neck', dir: 'front' },
  { region: 'shoulder', bone: 'LeftArm', dir: 'side', both: true },
  { region: 'chest_pec', bone: 'Spine2', dir: 'front', xo: 0.055 },
  { region: 'upper_back_thoracic', bone: 'Spine2', dir: 'back' },
  { region: 'lat', bone: 'Spine1', dir: 'back', xo: 0.1 },
  { region: 'lower_back_lumbar', bone: 'Spine', dir: 'back' },
  { region: 'elbow', bone: 'LeftForeArm', dir: 'side', both: true },
  { region: 'wrist', bone: 'LeftHand', dir: 'side', both: true },
  { region: 'hip', bone: 'LeftUpLeg', dir: 'side', both: true },
  { region: 'groin_adductors', bone: 'Hips', dir: 'front', yo: -0.03 },
  { region: 'glutes', bone: 'LeftUpLeg', dir: 'back', yo: -0.02, both: true },
  { region: 'quad', bone: 'LeftUpLeg', bone2: 'LeftLeg', t: 0.55, dir: 'front', both: true },
  { region: 'hamstring', bone: 'LeftUpLeg', bone2: 'LeftLeg', t: 0.55, dir: 'back', both: true },
  { region: 'knee', bone: 'LeftLeg', dir: 'front', both: true },
  { region: 'calf', bone: 'LeftLeg', bone2: 'LeftFoot', t: 0.5, dir: 'back', both: true },
  { region: 'achilles', bone: 'LeftFoot', dir: 'back', yo: 0.02, both: true },
  { region: 'ankle', bone: 'LeftFoot', dir: 'side', both: true },
];

const swapLR = (n: string) =>
  n.includes('Left') ? n.replace('Left', 'Right') : n.replace('Right', 'Left');

function expandSpecs(): Spec[] {
  const out: Spec[] = [];
  for (const s of SPECS) {
    if (s.both) {
      out.push(s);
      out.push({ ...s, bone: swapLR(s.bone), bone2: s.bone2 ? swapLR(s.bone2) : undefined });
    } else if (s.xo) {
      out.push({ ...s, xo: s.xo });
      out.push({ ...s, xo: -s.xo });
    } else {
      out.push(s);
    }
  }
  return out;
}

type Anchor = {
  region: RegionId;
  pos: THREE.Vector3;
  dot: THREE.Mesh;
  normal: THREE.Vector3; // outward direction — used to tell front-facing dots
};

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
  const [loading, setLoading] = useState(true);

  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;
  const hoveredRef = useRef<RegionId | null>(null);
  const selectedRef = useRef<Set<RegionId>>(new Set(selected));

  const bodyMeshesRef = useRef<THREE.Object3D[]>([]);
  const anchorsRef = useRef<Anchor[]>([]);
  const bodyRootRef = useRef<THREE.Object3D | null>(null);
  const baseScaleRef = useRef(0);
  const genderRef = useRef<Gender>(gender);
  genderRef.current = gender;

  const applyGenderScale = (root: THREE.Object3D, s: number, g: Gender) => {
    const male = g === 'male';
    root.scale.set(s * (male ? 1.1 : 0.98), s, s * (male ? 1.07 : 1));
  };

  // colour every dot from current selection/hover state
  const updateDots = () => {
    const sel = selectedRef.current;
    const hov = hoveredRef.current;
    for (const a of anchorsRef.current) {
      const mat = a.dot.material as THREE.MeshStandardMaterial;
      const isSel = sel.has(a.region);
      const isHov = !isSel && hov === a.region;
      mat.color.copy(isSel ? DOT_SELECTED : isHov ? DOT_HOVER : DOT_IDLE);
      mat.emissive.copy(isSel ? DOT_SELECTED : isHov ? DOT_HOVER : DOT_IDLE);
      mat.emissiveIntensity = isSel ? 0.7 : isHov ? 0.6 : 0.35;
      mat.opacity = isSel ? 1 : isHov ? 0.95 : 0.7;
      const sc = isSel ? 1.7 : isHov ? 1.5 : 1;
      a.dot.scale.setScalar(sc);
    }
  };

  const poseArms = (root: THREE.Object3D) => {
    root.traverse((o) => {
      const n = o.name;
      if (n === 'mixamorigLeftArm' || n === 'mixamorig:LeftArm') o.rotation.z = -1.2;
      if (n === 'mixamorigRightArm' || n === 'mixamorig:RightArm') o.rotation.z = 1.2;
      if (n === 'mixamorigLeftForeArm' || n === 'mixamorig:LeftForeArm') o.rotation.z = -0.1;
      if (n === 'mixamorigRightForeArm' || n === 'mixamorig:RightForeArm') o.rotation.z = 0.1;
    });
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.15, 3.9);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'display:block;touch-action:none;width:100%;height:100%';

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe7d3c4, 0.7));
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const d1 = new THREE.DirectionalLight(0xffffff, 1.2);
    d1.position.set(2.5, 4, 3);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xffffff, 0.55);
    d2.position.set(-3, 2.5, 2);
    scene.add(d2);
    const d3 = new THREE.DirectionalLight(0xffffff, 0.5);
    d3.position.set(0, 1.5, -4);
    scene.add(d3);

    const dotsGroup = new THREE.Group();
    scene.add(dotsGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.minDistance = 1.6;
    controls.maxDistance = 6;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.target.set(0, 0.0, 0);

    const raycaster = new THREE.Raycaster();
    const boneMap = new Map<string, THREE.Object3D>();
    const getBonePos = (suffix: string): THREE.Vector3 | null => {
      for (const [name, b] of boneMap) {
        if (name.endsWith(suffix)) return b.getWorldPosition(new THREE.Vector3());
      }
      return null;
    };

    // anchor a dot to a skeleton bone (exact joint), then push it out onto the
    // skin by raycasting from outside toward the bone point.
    const calibrate = (spec: Spec): THREE.Vector3 | null => {
      let p = getBonePos(spec.bone);
      if (!p) return null;
      if (spec.bone2 && spec.t != null) {
        const p2 = getBonePos(spec.bone2);
        if (p2) p = p.lerp(p2, spec.t);
      }
      if (spec.yo) p.y += spec.yo * HEIGHT;
      if (spec.xo) p.x += spec.xo;
      let dir: THREE.Vector3;
      if (spec.dir === 'front') dir = new THREE.Vector3(0, 0, 1);
      else if (spec.dir === 'back') dir = new THREE.Vector3(0, 0, -1);
      else dir = new THREE.Vector3(p.x >= 0 ? 1 : -1, 0, 0);
      const origin = p.clone().addScaledVector(dir, 0.6);
      raycaster.set(origin, dir.clone().negate().normalize());
      const hits = raycaster.intersectObjects(bodyMeshesRef.current, true);
      if (hits.length) return hits[0].point.clone().addScaledVector(dir, 0.015);
      return p.clone().addScaledVector(dir, 0.09); // fallback: offset from bone
    };

    const buildDots = () => {
      // clear
      for (let i = dotsGroup.children.length - 1; i >= 0; i--) {
        const c = dotsGroup.children[i] as THREE.Mesh;
        dotsGroup.remove(c);
        c.geometry?.dispose();
        (c.material as THREE.Material)?.dispose();
      }
      const anchors: Anchor[] = [];
      const geo = new THREE.SphereGeometry(0.026, 16, 14);
      for (const spec of expandSpecs()) {
        const pos = calibrate(spec);
        if (!pos) continue;
        const normal =
          spec.dir === 'front'
            ? new THREE.Vector3(0, 0, 1)
            : spec.dir === 'back'
              ? new THREE.Vector3(0, 0, -1)
              : new THREE.Vector3(pos.x >= 0 ? 1 : -1, 0, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: DOT_IDLE,
          emissive: DOT_IDLE,
          emissiveIntensity: 0.35,
          roughness: 0.4,
          transparent: true,
          opacity: 0.7,
        });
        const dot = new THREE.Mesh(geo, mat);
        dot.position.copy(pos);
        dot.userData.region = spec.region;
        dotsGroup.add(dot);
        anchors.push({ region: spec.region, pos, dot, normal });
      }
      anchorsRef.current = anchors;
      updateDots();
    };

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        bodyRootRef.current = root;
        poseArms(root);

        const meshes: THREE.Object3D[] = [];
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if ((mesh as any).isMesh) {
            mesh.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color(SKIN),
              roughness: 0.7,
              metalness: 0,
            });
            (mesh as any).frustumCulled = false;
            meshes.push(mesh);
          }
        });
        bodyMeshesRef.current = meshes;

        // normalise
        root.updateWorldMatrix(true, true);
        const size = new THREE.Vector3();
        new THREE.Box3().setFromObject(root).getSize(size);
        const s = HEIGHT / size.y;
        baseScaleRef.current = s;
        applyGenderScale(root, s, genderRef.current);
        root.updateWorldMatrix(true, true);
        const box2 = new THREE.Box3().setFromObject(root);
        const center = new THREE.Vector3();
        box2.getCenter(center);
        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y += FEET_Y - box2.min.y;
        root.updateWorldMatrix(true, true);

        // map skeleton bones by name for anchor calibration
        root.traverse((o) => {
          if ((o as any).isBone || /mixamorig/i.test(o.name)) boneMap.set(o.name, o);
        });

        scene.add(root);
        buildDots(); // calibrate dots against the final, posed skeleton + skin
        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) setLoading(false);
      },
    );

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

    let raf = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // ---- picking (SCREEN-SPACE) ----
    // We pick the nearest *camera-facing* dot to the tap in 2D screen space.
    // (Raycasting the rigged/skinned mesh proved unreliable, so we avoid it.)
    const proj = new THREE.Vector3();
    const drag = { x: 0, y: 0, moved: false };
    const pickAt = (clientX: number, clientY: number): RegionId | null => {
      const r = renderer.domElement.getBoundingClientRect();
      const px = clientX - r.left;
      const py = clientY - r.top;
      const camPos = camera.position;
      // candidates = dots within the tap radius on screen
      const cands: { region: RegionId; sd: number; camD: number }[] = [];
      for (const a of anchorsRef.current) {
        proj.copy(a.pos).project(camera);
        const sx = (proj.x * 0.5 + 0.5) * r.width;
        const sy = (-proj.y * 0.5 + 0.5) * r.height;
        const sd = Math.hypot(sx - px, sy - py);
        if (sd <= 34) cands.push({ region: a.region, sd, camD: a.pos.distanceTo(camPos) });
      }
      if (!cands.length) return null;
      // occlusion: keep only dots near the front-most one (reject far-side dots
      // that project behind the body), then take the screen-nearest of those.
      const minCam = Math.min(...cands.map((c) => c.camD));
      const near = cands
        .filter((c) => c.camD <= minCam + 0.32)
        .sort((a, b) => a.sd - b.sd);
      return near[0].region;
    };
    const onMove = (e: PointerEvent) => {
      if ((e.buttons & 1) === 0) {
        const region = pickAt(e.clientX, e.clientY);
        if (region !== hoveredRef.current) {
          hoveredRef.current = region;
          setHovered(region);
          updateDots();
          renderer.domElement.style.cursor = region ? 'pointer' : 'grab';
        }
      } else if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) {
        drag.moved = true;
      }
    };
    const onDown = (e: PointerEvent) => {
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved = false;
    };
    const onUp = (e: PointerEvent) => {
      if (drag.moved) return;
      const region = pickAt(e.clientX, e.clientY);
      if (region) onToggleRef.current(region);
    };
    const el = renderer.domElement;
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      controls.dispose();
      renderer.dispose();
      if (el.parentNode === mount) mount.removeChild(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // recolour dots when selection changes
  useEffect(() => {
    selectedRef.current = new Set(selected);
    updateDots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // gender silhouette
  useEffect(() => {
    const root = bodyRootRef.current;
    const s = baseScaleRef.current;
    if (!root || !s) return;
    applyGenderScale(root, s, gender);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gender, loading]);

  return (
    <div ref={mountRef} className="absolute inset-0">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-12 animate-spin-slow rounded-full border-4 border-bux-green/15 border-t-bux-yellow" />
        </div>
      )}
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
