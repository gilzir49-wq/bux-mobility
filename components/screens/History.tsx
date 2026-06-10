'use client';

import React from 'react';
import { Session } from '@/lib/types';
import { regionLabel } from '@/lib/regions';
import { PHASE_META } from '@/lib/ui';
import { ScreenHeader } from '../ui';
import { TrashIcon, ForwardIcon, FolderIcon } from '../Icons';

function fmtDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function History({
  sessions,
  onOpen,
  onDelete,
  onBack,
}: {
  sessions: Session[];
  onOpen: (s: Session) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="המפגשים שלי" onBack={onBack} />

      <div className="flex-1 px-4 pb-8">
        {sessions.length === 0 ? (
          <div className="mt-20 flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-white shadow-card hairline">
              <FolderIcon size={36} className="text-bux-green/40" />
            </div>
            <p className="mt-4 text-lg font-extrabold text-bux-green-dark">
              עוד אין מפגשים שמורים
            </p>
            <p className="mt-1 max-w-xs text-sm text-black/50">
              כל תרגול שתשמור יופיע כאן, כדי שתוכל לחזור עליו בקלות.
            </p>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {sessions.map((s) => {
              const pct = s.exerciseIds.length
                ? Math.round((s.doneIds.length / s.exerciseIds.length) * 100)
                : 0;
              return (
                <div
                  key={s.id}
                  className="animate-fade-up flex items-center gap-3 rounded-3xl bg-white p-4 shadow-card hairline"
                >
                  <button
                    onClick={() => onOpen(s)}
                    className="press flex-1 text-start"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-extrabold text-bux-green-dark">
                        {s.regions.map(regionLabel).join(' · ')}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm text-black/50">
                      {fmtDate(s.createdAt)} · {s.timeMinutes} דק׳ ·{' '}
                      {PHASE_META[s.phase].he}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
                        <div
                          className="h-full rounded-full bg-bux-green"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="display text-xs font-bold text-bux-green">
                        {pct}%
                      </span>
                    </div>
                  </button>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => onOpen(s)}
                      aria-label="פתח"
                      className="press grid h-10 w-10 place-items-center rounded-full bg-bux-green text-white"
                    >
                      <ForwardIcon size={18} />
                    </button>
                    <button
                      onClick={() => onDelete(s.id)}
                      aria-label="מחק"
                      className="press grid h-10 w-10 place-items-center rounded-full bg-white text-red-500 hairline"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
