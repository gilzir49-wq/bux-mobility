import { ProtocolItem, RegionId, Selection } from './types';
import { regionLabel } from './regions';

// The app's own public URL, derived at runtime from wherever it's served —
// so it automatically uses the live domain with zero code changes.
export function appUrl(): string {
  const fallback = 'https://gilzir49-wq.github.io/bux-mobility/';
  if (typeof window === 'undefined') return fallback;
  const bp = process.env.NEXT_PUBLIC_BASE_PATH || '';
  return `${window.location.origin}${bp}/`;
}

const PHASE_LABEL: Record<Selection['phase'], string> = {
  pre: 'לפני אימון',
  post: 'אחרי אימון',
  any: 'מתי שבא לי',
};

const CAT_LABEL: Record<string, string> = {
  soft_tissue: 'שחרור רקמות',
  mobility: 'ניידות',
  flexibility: 'גמישות',
  gentle_rom: 'טווח תנועה',
  activation: 'הפעלה',
  strength: 'חיזוק',
  accessory: 'עזר',
};

function dosageText(item: ProtocolItem): string {
  const d = item.exercise.dosage;
  const side = d.perSide ? ' לכל צד' : '';
  if (d.holdSec) return `${d.sets ? d.sets + '× ' : ''}החזקה ${d.holdSec} שנ'${side}`;
  if (d.durationSec) return `${Math.round(d.durationSec / 60) || 1} דק'${side}`;
  if (d.sets && d.reps) return `${d.sets}×${d.reps}${side}`;
  if (d.reps) return `${d.reps} חזרות${side}`;
  return '';
}

// WhatsApp/Instagram-friendly plain-text summary of a protocol.
export function buildShareText(
  sel: Selection,
  items: ProtocolItem[],
): string {
  const areas = sel.regions.map(regionLabel).join(', ');
  const header = `🦌 BUX Mobility — התרגול שלי`;
  const meta = `אזורים: ${areas} · ${sel.timeMinutes} דק' · ${PHASE_LABEL[sel.phase]}`;
  const lines = items.map((it, i) => {
    const cat = CAT_LABEL[it.exercise.category] ?? '';
    return `${i + 1}. ${it.exercise.nameHe} (${it.exercise.nameEn}) — ${dosageText(it)} · ${cat}`;
  });
  return [
    header,
    meta,
    '',
    ...lines,
    '',
    'זכרו: התרגול צריך להרגיש משחרר, לא כואב.',
    '— — —',
    '🔗 בנו את התרגול שלכם:',
    appUrl(),
    "Let's Go BUX 🦌",
  ].join('\n');
}

// Short text for sharing the app itself (so members spread it to friends).
export function buildAppShareText(): string {
  return [
    '🦌 BUX Mobility — מיפוי הגוף',
    'כואב לך מאימון? מסמנים איפה כואב, בוחרים תנועות וזמן — ומקבלים תרגול מובנה ובטוח של ניידות, גמישות וחיזוק. עובד גם בלי אינטרנט.',
    '',
    appUrl(),
    "Let's Go BUX 🦌",
  ].join('\n');
}

// Web Share API with clipboard fallback. Always appends the app URL.
export async function shareText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      await (navigator as any).share({ text });
      return 'shared';
    }
  } catch {
    /* user cancelled or share failed — fall through to copy */
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
