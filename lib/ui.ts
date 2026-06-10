import {
  ExerciseCategory,
  Intensity,
  Phase,
  Dosage,
  ProtocolItem,
} from './types';

// Category display metadata — Hebrew label + the accent color (matches the
// `cat.*` palette in tailwind.config.ts).
export const CATEGORY_META: Record<
  ExerciseCategory,
  { he: string; color: string }
> = {
  soft_tissue: { he: 'שחרור רקמות', color: '#64748B' },
  mobility: { he: 'ניידות', color: '#0D9488' },
  flexibility: { he: 'גמישות', color: '#4F46E5' },
  gentle_rom: { he: 'טווח תנועה', color: '#0EA5E9' },
  activation: { he: 'הפעלה', color: '#D97706' },
  strength: { he: 'חיזוק', color: '#1E4D2B' },
  accessory: { he: 'חיזוק עזר', color: '#1E4D2B' },
};

export const INTENSITY_META: Record<
  Intensity,
  { he: string; sub: string; level: 1 | 2 | 3 }
> = {
  mild: { he: 'קל', sub: 'מורגש קצת', level: 1 },
  moderate: { he: 'בינוני', sub: 'מפריע באימון', level: 2 },
  sharp: { he: 'חזק וחד', sub: 'כואב מאוד', level: 3 },
};

export const PHASE_META: Record<Phase, { he: string; sub: string }> = {
  pre: { he: 'לפני אימון', sub: 'חימום והכנה' },
  post: { he: 'אחרי אימון', sub: 'שחרור והתאוששות' },
  any: { he: 'מתי שבא לי', sub: 'תרגול מאוזן' },
};

export const EQUIP_LABEL: Record<string, string> = {
  none: 'ללא ציוד',
  band: 'גומייה',
  foam_roller: 'גליל',
  lacrosse_ball: 'כדור עיסוי',
  pvc_pipe: 'מקל PVC',
  kettlebell: 'קטלבל',
  dumbbell: 'משקולת',
  box: 'ספסל / קופסה',
  wall: 'קיר',
};

// Human-friendly dosage line in Hebrew.
export function dosageLabel(d: Dosage): string {
  const side = d.perSide ? ' · לכל צד' : '';
  if (d.holdSec) {
    const sets = d.sets && d.sets > 1 ? `${d.sets} × ` : '';
    return `${sets}החזקה ${d.holdSec} שניות${side}`;
  }
  if (d.durationSec) {
    const mins = d.durationSec >= 60 ? `${Math.round(d.durationSec / 60)} דק׳` : `${d.durationSec} שניות`;
    return `${mins}${side}`;
  }
  if (d.sets && d.reps) return `${d.sets} סטים × ${d.reps} חזרות${side}`;
  if (d.reps) return `${d.reps} חזרות${side}`;
  return '';
}

// Does this exercise have a timed component the in-card timer can run?
export function timerSeconds(item: ProtocolItem): number | null {
  const d = item.exercise.dosage;
  if (d.holdSec) return d.holdSec;
  if (d.durationSec) return d.durationSec;
  return null;
}

export function fmtClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
