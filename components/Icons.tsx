// Cohesive line-icon set for BUX Mobility — replaces emojis for a premium,
// on-brand feel. 24×24, stroke = currentColor, so icons invert automatically
// between selected (white) and idle (green) states.
import React from 'react';

type P = { className?: string; size?: number };

const S = ({
  children,
  size = 24,
  className,
  fill = 'none',
}: P & { children: React.ReactNode; fill?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

// ---- movement / pattern icons ----
export const PushIcon = (p: P) => (
  <S {...p}>
    <path d="M14 4v16M14 12h6M17 9l3 3-3 3" />
    <path d="M9 6v12" />
  </S>
);
export const PullIcon = (p: P) => (
  <S {...p}>
    <path d="M10 4v16M10 12H4M7 9l-3 3 3 3" />
    <path d="M15 6v12" />
  </S>
);
export const SquatIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="4.5" r="1.8" />
    <path d="M12 6.5v3l-3 3v4M12 9.5l3 3v4M6 20h12" />
  </S>
);
export const OverheadIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="6" r="1.8" />
    <path d="M12 8v7M8 4l4 2 4-2M9 15l-1 5M15 15l1 5" />
  </S>
);
export const HingeIcon = (p: P) => (
  <S {...p}>
    <circle cx="8" cy="5" r="1.6" />
    <path d="M8 6.5l2 5 8 1M10 11.5v8M7 13v6" />
  </S>
);
export const RotationIcon = (p: P) => (
  <S {...p}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6" />
    <path d="M18 3v4h-4" />
  </S>
);
export const FlexIcon = (p: P) => (
  <S {...p}>
    <path d="M6 4v9a6 6 0 0 0 12 0" />
    <path d="M14 13l4 0M14 13l0-4" />
  </S>
);
export const ExtendIcon = (p: P) => (
  <S {...p}>
    <path d="M6 20v-9a6 6 0 0 1 12 0" />
    <path d="M14 11l4 0M14 11l0 4" />
  </S>
);
export const AbductIcon = (p: P) => (
  <S {...p}>
    <path d="M12 5v14M12 9l-5-3M12 9l5-3M7 6l-1 3M17 6l1 3" />
  </S>
);
export const AdductIcon = (p: P) => (
  <S {...p}>
    <path d="M5 6l4 3M19 6l-4 3M9 9h6M9 9v9M15 9v9" />
  </S>
);

// ---- equipment icons ----
export const NoneIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v6m0 0l-4 6m4-6l4 6M6 10l6 2 6-2" />
  </S>
);
export const BandIcon = (p: P) => (
  <S {...p}>
    <path d="M4 6c3 0 3 12 6 12M14 6c3 0 3 12 6 12" />
    <circle cx="4" cy="6" r="1.4" />
    <circle cx="14" cy="6" r="1.4" />
  </S>
);
export const FoamRollerIcon = (p: P) => (
  <S {...p}>
    <rect x="3" y="9" width="18" height="6" rx="3" />
    <path d="M7 9v6M17 9v6" />
  </S>
);
export const LacrosseBallIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="12" r="7" />
    <path d="M7 9c3 1 7 1 10 0M7 15c3-1 7-1 10 0" />
  </S>
);
export const PvcIcon = (p: P) => (
  <S {...p}>
    <path d="M3 12h18" />
    <path d="M3 9v6M21 9v6" />
  </S>
);
export const KettlebellIcon = (p: P) => (
  <S {...p}>
    <path d="M9 7a3 3 0 0 1 6 0c0 1-.5 1.6-1 2 2 1 3.5 3 3.5 5.5A3.5 3.5 0 0 1 14 18h-4a3.5 3.5 0 0 1-3.5-3.5C6.5 12 8 10 10 9c-.5-.4-1-1-1-2Z" />
  </S>
);
export const DumbbellIcon = (p: P) => (
  <S {...p}>
    <path d="M3 9v6M5.5 7v10M18.5 7v10M21 9v6M5.5 12h13" />
  </S>
);
export const BoxIcon = (p: P) => (
  <S {...p}>
    <path d="M4 9l8-4 8 4-8 4-8-4Z" />
    <path d="M4 9v7l8 4 8-4V9" />
    <path d="M12 13v7" />
  </S>
);
export const WallIcon = (p: P) => (
  <S {...p}>
    <path d="M3 6h18M3 6v12h18V6M3 10h18M3 14h18M9 6v4M15 10v4M9 14v4" />
  </S>
);

// ---- category icons ----
export const SoftTissueIcon = LacrosseBallIcon;
export const MobilityIcon = RotationIcon;
export const FlexibilityIcon = (p: P) => (
  <S {...p}>
    <path d="M12 3v18M8 7c4 0 4 10 8 10M16 7c-4 0-4 10-8 10" />
  </S>
);
export const RomIcon = (p: P) => (
  <S {...p}>
    <path d="M4 18a8 8 0 0 1 16 0" />
    <path d="M4 18h2M18 18h2M12 6v2" />
  </S>
);
export const ActivationIcon = (p: P) => (
  <S {...p}>
    <path d="M13 3l-8 10h6l-1 8 8-10h-6l1-8Z" />
  </S>
);
export const StrengthIcon = (p: P) => (
  <S {...p}>
    <path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" />
  </S>
);

// ---- UI / action icons ----
export const SaveIcon = (p: P) => (
  <S {...p}>
    <path d="M6 3h9l4 4v14l-7-3.5L5 21V4a1 1 0 0 1 1-1Z" />
  </S>
);
export const ShareIcon = (p: P) => (
  <S {...p}>
    <circle cx="6" cy="12" r="2.4" />
    <circle cx="17" cy="5.5" r="2.4" />
    <circle cx="17" cy="18.5" r="2.4" />
    <path d="M8.1 11l6.8-4M8.1 13l6.8 4" />
  </S>
);
export const RefreshIcon = (p: P) => (
  <S {...p}>
    <path d="M20 11a8 8 0 1 0-.7 4.5" />
    <path d="M20 5v6h-6" />
  </S>
);
export const FolderIcon = (p: P) => (
  <S {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
  </S>
);
export const BackIcon = (p: P) => (
  <S {...p}>
    {/* points right (RTL "back") */}
    <path d="M15 6l-6 6 6 6" />
  </S>
);
export const ForwardIcon = (p: P) => (
  <S {...p}>
    <path d="M9 6l6 6-6 6" />
  </S>
);
export const TrashIcon = (p: P) => (
  <S {...p}>
    <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
  </S>
);
export const CheckIcon = (p: P) => (
  <S {...p}>
    <path d="M5 12l5 5 9-10" />
  </S>
);
export const PlayIcon = (p: P) => (
  <S {...p} fill="currentColor">
    <path d="M7 5l12 7-12 7V5Z" stroke="none" />
  </S>
);
export const PauseIcon = (p: P) => (
  <S {...p}>
    <path d="M8 5v14M16 5v14" />
  </S>
);
export const TimerIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 13V9M9 2h6" />
  </S>
);
export const YoutubeIcon = (p: P) => (
  <S {...p}>
    <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
    <path d="M10 9.2l5 2.8-5 2.8V9.2Z" fill="currentColor" stroke="none" />
  </S>
);
export const ListIcon = (p: P) => (
  <S {...p}>
    <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
  </S>
);
export const BodyIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="4.5" r="2" />
    <path d="M12 6.5v7m0 0l-3.5 6m3.5-6l3.5 6M6 9l6 2 6-2" />
  </S>
);
export const ShieldIcon = (p: P) => (
  <S {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
    <path d="M9 12l2 2 4-4" />
  </S>
);
export const InfoIcon = (p: P) => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </S>
);
export const AlertIcon = (p: P) => (
  <S {...p}>
    <path d="M12 3l9 16H3L12 3Z" />
    <path d="M12 10v4M12 17h.01" />
  </S>
);
export const HeartIcon = (p: P) => (
  <S {...p}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </S>
);
export const DeerIcon = (p: P) => (
  <S {...p}>
    {/* simple antler mark */}
    <path d="M12 21v-7" />
    <path d="M12 14c-1.5 0-3-1-3-3 0-1.2.6-2 .6-2M12 14c1.5 0 3-1 3-3 0-1.2-.6-2-.6-2" />
    <path d="M9 6c-1 0-1.5-1-1.5-2M9 6c0-1.2-1-1.6-2-1.6M15 6c1 0 1.5-1 1.5-2M15 6c0-1.2 1-1.6 2-1.6" />
    <path d="M9.6 7c0-1-.6-1.6-1.6-1.6M14.4 7c0-1 .6-1.6 1.6-1.6" />
  </S>
);

// ---- intensity bars (1–3 filled) ----
export function LevelIconBars({
  level,
  size = 24,
  className,
}: P & { level: 1 | 2 | 3 }) {
  const bars = [
    { x: 4, h: 6 },
    { x: 10, h: 11 },
    { x: 16, h: 16 },
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      {bars.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={20 - b.h}
          width={4}
          height={b.h}
          rx={1.5}
          fill="currentColor"
          opacity={i < level ? 1 : 0.22}
        />
      ))}
    </svg>
  );
}

// ---- resolvers ----
const MOVEMENT_MAP: Record<string, (p: P) => React.ReactElement> = {
  push: PushIcon,
  pull: PullIcon,
  squat: SquatIcon,
  overhead: OverheadIcon,
  hinge: HingeIcon,
  rotation: RotationIcon,
  flexion: FlexIcon,
  extension: ExtendIcon,
  abduction: AbductIcon,
  adduction: AdductIcon,
};
export function MovementIcon({ name, size = 24, className }: P & { name: string }) {
  const Cmp = MOVEMENT_MAP[name];
  return Cmp ? <Cmp size={size} className={className} /> : null;
}

const EQUIP_MAP: Record<string, (p: P) => React.ReactElement> = {
  none: NoneIcon,
  band: BandIcon,
  foam_roller: FoamRollerIcon,
  lacrosse_ball: LacrosseBallIcon,
  pvc_pipe: PvcIcon,
  kettlebell: KettlebellIcon,
  dumbbell: DumbbellIcon,
  box: BoxIcon,
  wall: WallIcon,
};
export function EquipIcon({ name, size = 18, className }: P & { name: string }) {
  const Cmp = EQUIP_MAP[name];
  return Cmp ? <Cmp size={size} className={className} /> : null;
}

const CAT_MAP: Record<string, (p: P) => React.ReactElement> = {
  soft_tissue: SoftTissueIcon,
  mobility: MobilityIcon,
  flexibility: FlexibilityIcon,
  gentle_rom: RomIcon,
  activation: ActivationIcon,
  strength: StrengthIcon,
  accessory: StrengthIcon,
};
export function CategoryIcon({ name, size = 18, className }: P & { name: string }) {
  const Cmp = CAT_MAP[name];
  return Cmp ? <Cmp size={size} className={className} /> : null;
}
