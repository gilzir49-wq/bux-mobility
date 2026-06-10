import { EXERCISES } from './exercises';
import {
  Exercise,
  ExerciseCategory,
  ProtocolItem,
  RegionId,
  Selection,
} from './types';

// ---------------------------------------------------------------------------
// Deterministic recommendation engine.
// No randomness, no network, no LLM — given the same Selection it always
// returns the same ordered, time-budgeted, safe protocol.
// ---------------------------------------------------------------------------

// Phase ordering: lower number = earlier in the protocol.
const PRE_ORDER: ExerciseCategory[] = [
  'activation', // raise / prep first
  'mobility',
  'gentle_rom',
  'strength', // light activation-strength last in warmup
  'accessory',
  'soft_tissue',
  'flexibility',
];
const POST_ORDER: ExerciseCategory[] = [
  'soft_tissue', // release first
  'flexibility', // static stretch
  'gentle_rom',
  'mobility',
  'activation',
  'accessory',
  'strength',
];
const ANY_ORDER: ExerciseCategory[] = [
  'mobility',
  'flexibility',
  'gentle_rom',
  'soft_tissue',
  'activation',
  'strength', // one root-cause strengthener
  'accessory',
];

function phaseOrder(phase: Selection['phase']): ExerciseCategory[] {
  if (phase === 'pre') return PRE_ORDER;
  if (phase === 'post') return POST_ORDER;
  return ANY_ORDER;
}

const GENTLE_CATEGORIES: ExerciseCategory[] = [
  'mobility',
  'soft_tissue',
  'gentle_rom',
  'flexibility',
];

// Relevance score: region overlap weighted x2, pattern overlap x1.
// Exercises with zero region overlap are dropped before scoring.
function scoreExercise(ex: Exercise, sel: Selection): number {
  const regionHits = ex.regions.filter((r) => sel.regions.includes(r)).length;
  if (regionHits === 0) return -1; // drop
  const patternHits = ex.patterns.filter((p) =>
    sel.movements.includes(p),
  ).length;
  let score = regionHits * 2 + patternHits;
  // small bonus when the exercise explicitly supports the chosen phase
  if (ex.phase.includes(sel.phase)) score += 0.5;
  return score;
}

// Is this exercise allowed under the current safety constraints?
function isAllowed(ex: Exercise, sel: Selection): boolean {
  if (sel.redFlag || sel.intensity === 'sharp') {
    // gentle-only: gentle level + safe categories, no loaded strength / end-range
    if (ex.level !== 'gentle') return false;
    if (!GENTLE_CATEGORIES.includes(ex.category)) return false;
  }
  return true;
}

// Root-cause strengthener for a region's typical pattern, when time allows
// and we're not red-flagged. Labelled "חיזוק לטווח הארוך" in the UI.
function pickRootCause(
  candidates: Exercise[],
  sel: Selection,
  alreadyChosen: Set<string>,
): Exercise | null {
  if (sel.redFlag || sel.intensity === 'sharp') return null;
  const strengtheners = candidates
    .filter(
      (e) =>
        (e.category === 'strength' || e.category === 'accessory') &&
        !alreadyChosen.has(e.id),
    )
    .sort((a, b) => scoreExercise(b, sel) - scoreExercise(a, sel));
  return strengtheners[0] ?? null;
}

export type Protocol = {
  items: ProtocolItem[];
  totalSec: number;
  usedFallback: boolean;
};

// Cap items per time bracket so short drills don't cram in — matches the
// brief's rough targets (5≈2-3, 10≈4-5, 15≈6-7, 20≈7-9) and keeps each
// item enough breathing room.
const MAX_ITEMS_BY_TIME: Record<number, number> = { 5: 3, 10: 5, 15: 7, 20: 9 };

export function generateProtocol(sel: Selection): Protocol {
  const order = phaseOrder(sel.phase);
  const budgetSec = sel.timeMinutes * 60;
  const MAX_ITEMS = MAX_ITEMS_BY_TIME[sel.timeMinutes] ?? 9;

  // 1. candidate pool: region overlap + safety filter, scored & sorted.
  let scored = EXERCISES.map((ex) => ({ ex, score: scoreExercise(ex, sel) }))
    .filter((s) => s.score >= 0 && isAllowed(s.ex, sel))
    .sort((a, b) => b.score - a.score);

  let usedFallback = false;

  // No-empty-state fallback: if overlap is thin, build a safe general routine
  // for the selected region(s) (gentle mobility/rom/flex/soft_tissue only).
  if (scored.length === 0) {
    usedFallback = true;
    scored = EXERCISES.filter(
      (ex) =>
        ex.level === 'gentle' &&
        GENTLE_CATEGORIES.includes(ex.category) &&
        // prefer items touching any selected region, else general multi-region
        (ex.regions.some((r) => sel.regions.includes(r)) ||
          ex.regions.length >= 3),
    )
      .map((ex) => ({ ex, score: 1 }))
      .sort(
        (a, b) =>
          b.ex.regions.filter((r) => sel.regions.includes(r)).length -
          a.ex.regions.filter((r) => sel.regions.includes(r)).length,
      );
  }

  // 2. greedily fill the time budget by descending relevance, guaranteeing
  //    category variety (don't stack three of the same category back to back).
  const chosen: Exercise[] = [];
  const chosenIds = new Set<string>();
  const categoryCount: Partial<Record<ExerciseCategory, number>> = {};
  let usedSec = 0;

  const tryAdd = (ex: Exercise, capPerCategory: number): boolean => {
    if (chosenIds.has(ex.id)) return false;
    if (chosen.length >= MAX_ITEMS) return false;
    if ((categoryCount[ex.category] ?? 0) >= capPerCategory) return false;
    if (usedSec + ex.estDurationSec > budgetSec && chosen.length > 0)
      return false;
    chosen.push(ex);
    chosenIds.add(ex.id);
    categoryCount[ex.category] = (categoryCount[ex.category] ?? 0) + 1;
    usedSec += ex.estDurationSec;
    return true;
  };

  // first pass: variety-limited (max 2 per category)
  for (const { ex } of scored) {
    if (usedSec >= budgetSec) break;
    tryAdd(ex, 2);
  }
  // second pass: relax category cap to fill remaining budget
  if (usedSec < budgetSec) {
    for (const { ex } of scored) {
      if (usedSec >= budgetSec) break;
      tryAdd(ex, 99);
    }
  }

  // 3. ensure a root-cause strengthener is present when time allows.
  let rootCauseId: string | null = null;
  if (!sel.redFlag && sel.intensity !== 'sharp' && sel.timeMinutes >= 10) {
    const candidatePool = scored.map((s) => s.ex);
    const hasStrength = chosen.some(
      (e) => e.category === 'strength' || e.category === 'accessory',
    );
    if (!hasStrength) {
      const root = pickRootCause(candidatePool, sel, chosenIds);
      if (root) {
        // make room if needed (over budget OR at the item cap) by dropping the
        // lowest-priority item already chosen.
        const overBudget = usedSec + root.estDurationSec > budgetSec;
        const atCap = chosen.length >= MAX_ITEMS;
        if ((overBudget || atCap) && chosen.length > 1) {
          const dropped = chosen.pop();
          if (dropped) {
            chosenIds.delete(dropped.id);
            usedSec -= dropped.estDurationSec;
          }
        }
        chosen.push(root);
        chosenIds.add(root.id);
        usedSec += root.estDurationSec;
        rootCauseId = root.id;
      }
    } else {
      // mark the (first) strengthener already chosen as the root-cause item
      const s = chosen.find(
        (e) => e.category === 'strength' || e.category === 'accessory',
      );
      rootCauseId = s?.id ?? null;
    }
  }

  // 4. order the final list by the phase's category order; root-cause item
  //    sinks to the end of its category group (it's the "long-term" track).
  const orderIndex = (c: ExerciseCategory) => {
    const i = order.indexOf(c);
    return i === -1 ? order.length : i;
  };
  chosen.sort((a, b) => {
    const oa = orderIndex(a.category);
    const ob = orderIndex(b.category);
    if (oa !== ob) return oa - ob;
    // root-cause strengthener last within its group
    if (a.id === rootCauseId) return 1;
    if (b.id === rootCauseId) return -1;
    return 0;
  });

  const items: ProtocolItem[] = chosen.map((ex) => ({
    exercise: ex,
    done: false,
    isRootCause: ex.id === rootCauseId,
  }));

  return { items, totalSec: usedSec, usedFallback };
}

// Find an equally-relevant alternative for "swap exercise" — same primary
// region overlap, not already in the protocol, closest relevance score.
export function findSwap(
  current: Exercise,
  sel: Selection,
  inProtocolIds: string[],
): Exercise | null {
  const used = new Set(inProtocolIds);
  const candidates = EXERCISES.filter(
    (ex) =>
      !used.has(ex.id) &&
      ex.id !== current.id &&
      isAllowed(ex, sel) &&
      ex.regions.some((r) => current.regions.includes(r)),
  )
    .map((ex) => ({
      ex,
      // prefer same category, then relevance to the selection
      sameCat: ex.category === current.category ? 1 : 0,
      score: scoreExercise(ex, sel),
    }))
    .sort((a, b) => b.sameCat - a.sameCat || b.score - a.score);
  return candidates[0]?.ex ?? null;
}

// Helper: which red-flag answers were ticked → forces the gentle path.
export function computeRedFlag(opts: {
  intensity: Selection['intensity'];
  flags: string[]; // ids of ticked red-flag symptoms
}): boolean {
  if (opts.intensity === 'sharp') return true;
  return opts.flags.length > 0;
}

// Self-screening checklist aligned with the International Framework for Red
// Flags (JOSPT 2020). The first item is a medical EMERGENCY (cauda equina) —
// the UI flags it for urgent care, not self-management.
export const RED_FLAG_OPTIONS: { id: string; he: string; emergency?: boolean }[] = [
  {
    id: 'cauda_equina',
    he: 'אובדן שליטה על שתן/יציאות, או נימול ב"אזור האוכף" (מפשעה/ישבן)',
    emergency: true,
  },
  { id: 'numbness', he: 'נימול / עקצוץ / חולשה שמחמירים' },
  { id: 'shooting', he: 'כאב חד שמקרין / יורה לאורך הגף' },
  { id: 'rest_pain', he: 'כאב במנוחה או שמעיר משינה בלילה' },
  { id: 'instability', he: 'תחושת חוסר יציבות / "נעילה" / "הברך בורחת"' },
  { id: 'trauma', he: 'כאב אחרי נפילה / חבלה משמעותית' },
  { id: 'swelling', he: 'נפיחות חמה ואדומה, או חום' },
];
