import { MovementTag, RegionId } from './types';

export type RegionView = 'anterior' | 'posterior';

export type Region = {
  id: RegionId;
  he: string; // Hebrew name
  en: string; // English label
  views: RegionView[]; // which figure side(s) it appears on
  // movement chips offered for this region (canonical tags)
  movements: MovementTag[];
};

// Hebrew labels for movement chips (simple, plain language).
export const MOVEMENT_LABEL: Record<MovementTag, { he: string; en?: string }> = {
  flexion: { he: 'כיפוף קדימה' },
  extension: { he: 'יישור / אחורה' },
  abduction: { he: 'הרחקה לצד / מעלה' },
  adduction: { he: 'קירוב פנימה' },
  rotation: { he: 'סיבוב', en: 'Rotation' },
  push: { he: 'דחיפה', en: 'Push' },
  pull: { he: 'משיכה', en: 'Pull' },
  squat: { he: 'סקוואט', en: 'Squat' },
  overhead: { he: 'מעל הראש', en: 'Overhead' },
  hinge: { he: "הינג' / הרמה", en: 'Hinge' },
};

// All clickable regions, each with the movement chips relevant to it.
export const REGIONS: Region[] = [
  {
    id: 'neck',
    he: 'צוואר',
    en: 'Neck',
    views: ['anterior', 'posterior'],
    movements: ['flexion', 'extension', 'rotation', 'abduction'],
  },
  {
    id: 'shoulder',
    he: 'כתף',
    en: 'Shoulder',
    views: ['anterior', 'posterior'],
    movements: ['push', 'pull', 'overhead', 'abduction', 'rotation'],
  },
  {
    id: 'upper_back_thoracic',
    he: 'גב עליון',
    en: 'Thoracic',
    views: ['posterior'],
    movements: ['overhead', 'extension', 'rotation'],
  },
  {
    id: 'lower_back_lumbar',
    he: 'גב תחתון',
    en: 'Lumbar',
    views: ['posterior'],
    movements: ['hinge', 'rotation', 'flexion', 'extension'],
  },
  {
    id: 'elbow',
    he: 'מרפק',
    en: 'Elbow',
    views: ['anterior', 'posterior'],
    movements: ['push', 'pull', 'flexion', 'extension'],
  },
  {
    id: 'wrist',
    he: 'שורש כף יד',
    en: 'Wrist',
    views: ['anterior', 'posterior'],
    movements: ['push', 'overhead', 'extension', 'flexion'],
  },
  {
    id: 'hip',
    he: 'ירך / אגן',
    en: 'Hip',
    views: ['anterior', 'posterior'],
    movements: ['squat', 'hinge', 'flexion', 'extension', 'rotation'],
  },
  {
    id: 'groin_adductors',
    he: 'מפשעה / מקרבים',
    en: 'Adductors',
    views: ['anterior'],
    movements: ['squat', 'adduction', 'abduction'],
  },
  {
    id: 'glutes',
    he: 'ישבן',
    en: 'Glutes',
    views: ['posterior'],
    movements: ['hinge', 'squat', 'extension'],
  },
  {
    id: 'hamstring',
    he: 'ירך אחורית',
    en: 'Hamstring',
    views: ['posterior'],
    movements: ['hinge', 'flexion', 'extension'],
  },
  {
    id: 'quad',
    he: 'ירך קדמית',
    en: 'Quad',
    views: ['anterior'],
    movements: ['squat', 'flexion', 'extension'],
  },
  {
    id: 'knee',
    he: 'ברך',
    en: 'Knee',
    views: ['anterior', 'posterior'],
    movements: ['squat', 'flexion', 'hinge', 'extension'],
  },
  {
    id: 'calf',
    he: 'שוק',
    en: 'Calf',
    views: ['posterior'],
    movements: ['squat', 'extension'],
  },
  {
    id: 'ankle',
    he: 'קרסול',
    en: 'Ankle',
    views: ['anterior', 'posterior'],
    movements: ['squat', 'flexion', 'extension'],
  },
  {
    id: 'achilles',
    he: 'גיד אכילס',
    en: 'Achilles',
    views: ['posterior'],
    movements: ['squat', 'extension'],
  },
  {
    id: 'chest_pec',
    he: 'חזה',
    en: 'Pec',
    views: ['anterior'],
    movements: ['push', 'overhead', 'flexion'],
  },
  {
    id: 'lat',
    he: 'רחב גבי',
    en: 'Lat',
    views: ['posterior'],
    movements: ['pull', 'overhead', 'extension'],
  },
];

export const REGION_BY_ID: Record<RegionId, Region> = REGIONS.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RegionId, Region>,
);

export function regionLabel(id: RegionId): string {
  return REGION_BY_ID[id]?.he ?? id;
}

// Union of movement chips across a set of selected regions (deduped, stable order).
export function movementsForRegions(ids: RegionId[]): MovementTag[] {
  const seen = new Set<MovementTag>();
  const out: MovementTag[] = [];
  for (const id of ids) {
    for (const m of REGION_BY_ID[id]?.movements ?? []) {
      if (!seen.has(m)) {
        seen.add(m);
        out.push(m);
      }
    }
  }
  return out;
}
