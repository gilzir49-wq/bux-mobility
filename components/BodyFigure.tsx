'use client';

import React from 'react';
import { RegionId } from '@/lib/types';
import { REGION_BY_ID } from '@/lib/regions';

type View = 'anterior' | 'posterior';

// A hotspot is a tappable zone mapped to a region. Bilateral regions get two
// hotspots (left + right) that both toggle the same region id.
type Hotspot = {
  region: RegionId;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
};

// viewBox is 0 0 200 440. Coordinates are hand-tuned to a stylized,
// gender-neutral figure. Function over anatomical realism (per brief).
const ANTERIOR: Hotspot[] = [
  { region: 'neck', cx: 100, cy: 70, rx: 13, ry: 9 },
  { region: 'shoulder', cx: 64, cy: 96, rx: 13, ry: 12 },
  { region: 'shoulder', cx: 136, cy: 96, rx: 13, ry: 12 },
  { region: 'chest_pec', cx: 84, cy: 116, rx: 14, ry: 12 },
  { region: 'chest_pec', cx: 116, cy: 116, rx: 14, ry: 12 },
  { region: 'elbow', cx: 50, cy: 158, rx: 10, ry: 11 },
  { region: 'elbow', cx: 150, cy: 158, rx: 10, ry: 11 },
  { region: 'wrist', cx: 42, cy: 200, rx: 9, ry: 10 },
  { region: 'wrist', cx: 158, cy: 200, rx: 9, ry: 10 },
  { region: 'hip', cx: 80, cy: 210, rx: 14, ry: 13 },
  { region: 'hip', cx: 120, cy: 210, rx: 14, ry: 13 },
  { region: 'groin_adductors', cx: 100, cy: 228, rx: 13, ry: 11 },
  { region: 'quad', cx: 86, cy: 270, rx: 13, ry: 22 },
  { region: 'quad', cx: 114, cy: 270, rx: 13, ry: 22 },
  { region: 'knee', cx: 86, cy: 312, rx: 12, ry: 12 },
  { region: 'knee', cx: 114, cy: 312, rx: 12, ry: 12 },
  { region: 'ankle', cx: 86, cy: 388, rx: 10, ry: 11 },
  { region: 'ankle', cx: 114, cy: 388, rx: 10, ry: 11 },
];

const POSTERIOR: Hotspot[] = [
  { region: 'neck', cx: 100, cy: 70, rx: 13, ry: 9 },
  { region: 'shoulder', cx: 64, cy: 96, rx: 13, ry: 12 },
  { region: 'shoulder', cx: 136, cy: 96, rx: 13, ry: 12 },
  { region: 'upper_back_thoracic', cx: 100, cy: 118, rx: 22, ry: 16 },
  { region: 'lat', cx: 74, cy: 146, rx: 11, ry: 16 },
  { region: 'lat', cx: 126, cy: 146, rx: 11, ry: 16 },
  { region: 'lower_back_lumbar', cx: 100, cy: 178, rx: 18, ry: 14 },
  { region: 'elbow', cx: 50, cy: 158, rx: 10, ry: 11 },
  { region: 'elbow', cx: 150, cy: 158, rx: 10, ry: 11 },
  { region: 'wrist', cx: 42, cy: 200, rx: 9, ry: 10 },
  { region: 'wrist', cx: 158, cy: 200, rx: 9, ry: 10 },
  { region: 'glutes', cx: 86, cy: 214, rx: 14, ry: 13 },
  { region: 'glutes', cx: 114, cy: 214, rx: 14, ry: 13 },
  { region: 'hamstring', cx: 86, cy: 268, rx: 13, ry: 22 },
  { region: 'hamstring', cx: 114, cy: 268, rx: 13, ry: 22 },
  { region: 'knee', cx: 86, cy: 312, rx: 12, ry: 12 },
  { region: 'knee', cx: 114, cy: 312, rx: 12, ry: 12 },
  { region: 'calf', cx: 86, cy: 348, rx: 11, ry: 16 },
  { region: 'calf', cx: 114, cy: 348, rx: 11, ry: 16 },
  { region: 'achilles', cx: 86, cy: 384, rx: 8, ry: 9 },
  { region: 'achilles', cx: 114, cy: 384, rx: 8, ry: 9 },
];

// Stylized body silhouette (same shape both views — it's a symmetric figure).
function Silhouette() {
  return (
    <g fill="#D7E0D2" stroke="#B7C6B0" strokeWidth={1.5}>
      {/* head */}
      <circle cx={100} cy={44} r={22} />
      {/* neck */}
      <rect x={91} y={62} width={18} height={14} rx={6} />
      {/* torso */}
      <path d="M70 84 Q100 74 130 84 L126 150 Q124 180 120 200 L80 200 Q76 180 74 150 Z" />
      {/* shoulders */}
      <circle cx={64} cy={96} r={14} />
      <circle cx={136} cy={96} r={14} />
      {/* upper arms */}
      <path d="M52 96 Q48 130 50 158 L62 158 Q62 128 66 100 Z" />
      <path d="M148 96 Q152 130 150 158 L138 158 Q138 128 134 100 Z" />
      {/* forearms */}
      <path d="M50 162 Q44 184 42 204 L52 206 Q56 184 60 164 Z" />
      <path d="M150 162 Q156 184 158 204 L148 206 Q144 184 140 164 Z" />
      {/* hands */}
      <circle cx={46} cy={214} r={7} />
      <circle cx={154} cy={214} r={7} />
      {/* pelvis */}
      <path d="M78 200 Q100 212 122 200 L120 232 Q100 244 80 232 Z" />
      {/* thighs */}
      <path d="M80 232 Q74 270 84 300 L100 300 L100 238 Z" />
      <path d="M120 232 Q126 270 116 300 L100 300 L100 238 Z" />
      {/* shins */}
      <path d="M84 304 Q80 348 86 372 L98 372 L99 304 Z" />
      <path d="M116 304 Q120 348 114 372 L102 372 L101 304 Z" />
      {/* feet */}
      <path d="M82 374 Q80 392 92 394 L98 388 L98 374 Z" />
      <path d="M118 374 Q120 392 108 394 L102 388 L102 374 Z" />
    </g>
  );
}

export default function BodyFigure({
  view,
  selected,
  onToggle,
}: {
  view: View;
  selected: RegionId[];
  onToggle: (r: RegionId) => void;
}) {
  const hotspots = view === 'anterior' ? ANTERIOR : POSTERIOR;
  const sel = new Set(selected);

  return (
    <svg
      viewBox="0 0 200 440"
      className="w-full h-auto select-none"
      role="group"
      aria-label={view === 'anterior' ? 'מבט קדמי' : 'מבט אחורי'}
    >
      <Silhouette />
      {hotspots.map((h, i) => {
        const isSel = sel.has(h.region);
        const label = REGION_BY_ID[h.region]?.he ?? h.region;
        return (
          <g
            key={`${h.region}-${i}`}
            onClick={() => onToggle(h.region)}
            role="button"
            tabIndex={0}
            aria-pressed={isSel}
            aria-label={label}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggle(h.region);
              }
            }}
            className="cursor-pointer outline-none"
            style={{ pointerEvents: 'all' }}
          >
            <ellipse
              cx={h.cx}
              cy={h.cy}
              rx={h.rx}
              ry={h.ry}
              fill={isSel ? 'rgba(255,212,0,0.55)' : 'rgba(30,77,43,0.10)'}
              stroke={isSel ? '#1E4D2B' : 'rgba(30,77,43,0.35)'}
              strokeWidth={isSel ? 2.4 : 1.2}
              className="transition-all duration-150"
            />
          </g>
        );
      })}
    </svg>
  );
}
