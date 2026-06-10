import { Session } from './types';

const KEY = 'bux_mobility_sessions_v1';
const LAST_KEY = 'bux_mobility_last_selection_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage;
}

export function getSessions(): Session[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Session[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export function saveSession(session: Session): Session[] {
  if (!isBrowser()) return [];
  try {
    const all = getSessions();
    const idx = all.findIndex((s) => s.id === session.id);
    if (idx >= 0) all[idx] = session;
    else all.unshift(session);
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full / blocked — non-fatal */
  }
  return getSessions();
}

export function deleteSession(id: string): Session[] {
  if (!isBrowser()) return [];
  try {
    const all = getSessions().filter((s) => s.id !== id);
    window.localStorage.setItem(KEY, JSON.stringify(all));
    return all;
  } catch {
    return getSessions();
  }
}

// Persist the user's last selection so reopening prefills sensibly.
export function saveLastSelection(data: unknown): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(LAST_KEY, JSON.stringify(data));
  } catch {
    /* non-fatal */
  }
}

export function getLastSelection<T>(): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(LAST_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

// Simple unique id without external deps (Date+random is fine for local keys).
export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
