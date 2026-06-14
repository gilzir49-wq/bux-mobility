'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RegionId } from '@/lib/types';
import { REGION_BY_ID } from '@/lib/regions';

export type Gender = 'male' | 'female';

// ---------------------------------------------------------------------------
// Realistic body map: a real rigged human mesh (smooth mannequin) loaded from a
// GLB, skin-toned, posed standing, on a clean clinical stage. Tap the body to
// select a region — a red "pain" marker appears on it. Full 360° rotation.
// Driven imperatively in three.js so init/sizing never race.
// ---------------------------------------------------------------------------

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const MODEL_URL = `${BASE}/models/human.glb`;

const SKIN = new THREE.Color('#d8a98a');
const MARKER = new THREE.Color('#e8412c');

// Body is normalised to: feet at y=FEET_Y, total height = HEIGHT, centred x/z=0.
const FEET_Y = -0.92;
const HEIGHT = 1.78;
const TOP_Y = FEET_Y + HEIGHT;

// Map a tapped world point to a region by anatomical height-band (hNorm
// 0=feet→1=head) + front/back (z) + how far out to the side (|x|, for the
// arms which hang at the sides). Tuned to the loaded, posed mannequin.
function hNorm(y: number): number {
  return (y - FEET_Y) / HEIGHT;
}
function regionFromHit(p: THREE.Vector3): RegionId | null {
  const h = hNorm(p.y);
  const front = p.z >= -0.02;
  const ax = Math.abs(p.x);
  // arms hang at the sides — a hit well out to the side in the torso/hip band
  // is an arm, not the trunk.
  if (h > 0.32 && h < 0.74 && ax > 0.17) {
    if (h > 0.58) return 'shoulder';
    if (h > 0.45) return 'elbow';
    return 'wrist';
  }
  if (h > 0.9) return 'neck'; // head area → neck
  if (h > 0.82) return ax > 0.13 ? 'shoulder' : 'neck';
  if (h > 0.62) return front ? 'chest_pec' : ax > 0.12 ? 'lat' : 'upper_back_thoracic';
  if (h > 0.52) return front ? 'chest_pec' : 'lower_back_lumbar';
  if (h > 0.45) return front ? (ax > 0.08 ? 'hip' : 'groin_adductors') : 'glutes';
  if (h > 0.31) return front ? 'quad' : 'hamstring';
  if (h > 0.22) return 'knee';
  if (h > 0.1) return front ? 'ankle' : 'calf';
  return front ? 'ankle' : 'achilles';
}

// Default marker position for a region selected without a tap (e.g. via the
// list) — a representative surface point [hFraction, x, z].
const DEFAULT_ANCHOR: Record<RegionId, [number, number, number]> = {
  neck: [0.86, 0, 0.06],
  shoulder: [0.8, 0.17, 0.02],
  chest_pec: [0.7, 0, 0.13],
  upper_back_thoracic: [0.7, 0, -0.13],
  lat: [0.64, 0.14, -0.05],
  lower_back_lumbar: [0.56, 0, -0.13],
  elbow: [0.52, 0.19, 0.05],
  wrist: [0.4, 0.2, 0.07],
  hip: [0.5, 0.13, 0.05],
  groin_adductors: [0.47, 0, 0.11],
  glutes: [0.5, 0.08, -0.13],
  quad: [0.38, 0.08, 0.09],
  hamstring: [0.38, 0.08, -0.09],
  knee: [0.26, 0.08, 0.07],
  calf: [0.16, 0.08, -0.07],
  achilles: [0.06, 0.08, -0.05],
  ankle: [0.05, 0.08, 0.04],
};
function defaultAnchorWorld(region: RegionId): THREE.Vector3 {
  const [h, x, z] = DEFAULT_ANCHOR[region];
  return new THREE.Vector3(x, FEET_Y + h * HEIGHT, z);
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
  const mountRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<RegionId | null>(null);
  const [loading, setLoading] = useState(true);

  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;
  const hoveredRef = useRef<RegionId | null>(null);
  const selectedRef = useRef<Set<RegionId>>(new Set(selected));

  const sceneRef = useRef<THREE.Scene | null>(null);
  const bodyMeshesRef = useRef<THREE.Object3D[]>([]);
  const markersRef = useRef<THREE.Group | null>(null);
  const bodyRootRef = useRef<THREE.Object3D | null>(null);
  const baseScaleRef = useRef(0);
  const genderRef = useRef<Gender>(gender);
  genderRef.current = gender;

  // male reads broader/bigger, female slightly more slender — a believable
  // silhouette difference applied as a non-uniform scale over the base scale.
  const applyGenderScale = (root: THREE.Object3D, s: number, g: Gender) => {
    const male = g === 'male';
    root.scale.set(s * (male ? 1.1 : 0.98), s, s * (male ? 1.07 : 1));
  };

  // exact tap position per selected region (falls back to a default anchor for
  // regions selected from the list rather than by tapping the body).
  const markerPosRef = useRef<Map<RegionId, THREE.Vector3>>(new Map());

  // build/refresh the red pain markers for the current selection
  const refreshMarkers = () => {
    const group = markersRef.current;
    if (!group) return;
    for (let i = group.children.length - 1; i >= 0; i--) {
      const c = group.children[i] as THREE.Mesh;
      group.remove(c);
      c.geometry?.dispose();
      (c.material as THREE.Material)?.dispose();
    }
    for (const region of selectedRef.current) {
      const pos =
        markerPosRef.current.get(region) || defaultAnchorWorld(region);
      const geo = new THREE.SphereGeometry(0.045, 20, 16);
      const mat = new THREE.MeshStandardMaterial({
        color: MARKER,
        emissive: MARKER,
        emissiveIntensity: 0.65,
        roughness: 0.4,
        transparent: true,
        opacity: 0.95,
      });
      const m = new THREE.Mesh(geo, mat);
      // nudge slightly outward from the body axis so it sits proud of the skin
      const out = new THREE.Vector3(pos.x, 0, pos.z);
      if (out.lengthSq() > 0.0001) out.normalize().multiplyScalar(0.025);
      m.position.set(pos.x + out.x, pos.y, pos.z + out.z);
      group.add(m);
    }
  };

  // pose the loaded mannequin: lower the arms (T-pose → relaxed stance)
  const poseArms = (root: THREE.Object3D) => {
    root.traverse((o) => {
      const n = o.name;
      if (n === 'mixamorigLeftArm' || n === 'mixamorig:LeftArm') o.rotation.z = -1.18;
      if (n === 'mixamorigRightArm' || n === 'mixamorig:RightArm') o.rotation.z = 1.18;
      if (n === 'mixamorigLeftForeArm' || n === 'mixamorig:LeftForeArm') o.rotation.z = -0.12;
      if (n === 'mixamorigRightForeArm' || n === 'mixamorig:RightForeArm') o.rotation.z = 0.12;
    });
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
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

    const markers = new THREE.Group();
    markersRef.current = markers;
    scene.add(markers);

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

    // load + process the human model
    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        bodyRootRef.current = root;
        poseArms(root);

        // skin material on every mesh; collect meshes for raycasting
        const meshes: THREE.Object3D[] = [];
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if ((mesh as any).isMesh) {
            mesh.material = new THREE.MeshStandardMaterial({
              color: SKIN.clone(),
              roughness: 0.7,
              metalness: 0,
            });
            (mesh as any).frustumCulled = false;
            meshes.push(mesh);
          }
        });
        bodyMeshesRef.current = meshes;

        // normalise: scale to HEIGHT, centre x/z, feet at FEET_Y
        root.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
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

        scene.add(root);
        refreshMarkers();
        setLoading(false);
      },
      undefined,
      () => {
        if (!disposed) setLoading(false); // load error → at least stop spinner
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

    // picking
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const drag = { x: 0, y: 0, moved: false };
    const toNdc = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    };
    const pickHit = (): { region: RegionId; point: THREE.Vector3 } | null => {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(bodyMeshesRef.current, true);
      if (!hits.length) return null;
      const region = regionFromHit(hits[0].point);
      return region ? { region, point: hits[0].point.clone() } : null;
    };
    const pick = (): RegionId | null => pickHit()?.region ?? null;
    const onMove = (e: PointerEvent) => {
      if ((e.buttons & 1) === 0) {
        toNdc(e);
        const region = pick();
        if (region !== hoveredRef.current) {
          hoveredRef.current = region;
          setHovered(region);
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
      toNdc(e);
      const hit = pickHit();
      if (!hit) return;
      // store the exact tapped point as this region's marker spot when
      // selecting; clear it when deselecting.
      if (selectedRef.current.has(hit.region)) {
        markerPosRef.current.delete(hit.region);
      } else {
        markerPosRef.current.set(hit.region, hit.point);
      }
      onToggleRef.current(hit.region);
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

  // recolor/markers when selection changes
  useEffect(() => {
    selectedRef.current = new Set(selected);
    refreshMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // gender → apply the silhouette scale on the loaded body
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
