// Global "entries" counter. Each page load pings a free, atomic hit-counter
// (abacus — the maintained CountAPI successor) which increments and returns the
// new total. Anonymous: it sends NO user/health data, only a +1 — the user's
// pain inputs always stay on-device. Fails silently offline (never blocks UI).
const BASE = 'https://abacus.jasoncameron.dev';
const NS = 'crossfit-bux-mobility';
const KEY = 'visits';

// Increment the global counter once and return the new total (null on failure).
export async function hitVisits(): Promise<number | null> {
  try {
    const res = await fetch(`${BASE}/hit/${NS}/${KEY}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const j = (await res.json()) as { value?: number };
    return typeof j.value === 'number' ? j.value : null;
  } catch {
    return null;
  }
}

// Read the total without incrementing (e.g. for a dashboard).
export async function getVisits(): Promise<number | null> {
  try {
    const res = await fetch(`${BASE}/get/${NS}/${KEY}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const j = (await res.json()) as { value?: number };
    return typeof j.value === 'number' ? j.value : null;
  } catch {
    return null;
  }
}
