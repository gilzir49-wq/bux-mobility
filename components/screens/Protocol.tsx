'use client';

import React, { useState } from 'react';
import { ProtocolItem, Selection } from '@/lib/types';
import { regionLabel } from '@/lib/regions';
import { PHASE_META, fmtClock } from '@/lib/ui';
import { ScreenHeader, BottomBar, PrimaryButton } from '../ui';
import ExerciseCard from '../ExerciseCard';
import { SaveIcon, ShareIcon } from '../Icons';

export default function Protocol({
  selection,
  items,
  totalSec,
  usedFallback,
  muted,
  onToggleMute,
  onToggleDone,
  onSwap,
  onSave,
  onShare,
  onBack,
  saved,
}: {
  selection: Selection;
  items: ProtocolItem[];
  totalSec: number;
  usedFallback: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onToggleDone: (id: string) => void;
  onSwap: (id: string) => void;
  onSave: () => void;
  onShare: () => void;
  onBack: () => void;
  saved: boolean;
}) {
  const doneCount = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const gentle = selection.redFlag || selection.intensity === 'sharp';

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader
        title="התרגול שלך"
        onBack={onBack}
        right={
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'הפעל צליל' : 'השתק'}
            className="press grid h-11 w-11 place-items-center rounded-full bg-white text-bux-green shadow-card hairline"
          >
            {muted ? '🔇' : '🔔'}
          </button>
        }
      />

      <div className="flex-1 space-y-3.5 px-4 pb-4">
        {/* summary board */}
        <div className="board animate-fade-up overflow-hidden rounded-3xl p-4 text-white shadow-card">
          <div className="h-1 w-12 rounded-full bg-bux-yellow" />
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-lg font-black">
              {selection.regions.map(regionLabel).join(' · ')}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-white/75">
            <span className="display font-semibold text-bux-yellow">
              {selection.timeMinutes} דק׳
            </span>
            <span>·</span>
            <span>{PHASE_META[selection.phase].he}</span>
            <span>·</span>
            <span>{items.length} תרגילים</span>
          </div>

          {/* progress */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs font-bold text-white/80">
              <span>התקדמות</span>
              <span className="display">{pct}%</span>
            </div>
            <div className="mt-1.5 flex gap-1">
              {items.map((it, i) => (
                <div
                  key={i}
                  className={[
                    'h-1.5 flex-1 rounded-full transition-colors',
                    it.done ? 'bg-bux-yellow' : 'bg-white/20',
                  ].join(' ')}
                />
              ))}
            </div>
          </div>
        </div>

        {/* safety banner for gentle path */}
        {gentle && (
          <div className="animate-fade-up rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold leading-relaxed text-amber-900">
            ⚠️ בחרת מסלול עדין. כל התרגילים כאן בטווח ללא כאב ובעומס נמוך. אם משהו
            מכאיב — עצור, ותאם בדיקה אצל איש מקצוע.
          </div>
        )}

        {usedFallback && !gentle && (
          <div className="animate-fade-up rounded-2xl bg-bux-bg px-4 py-3 text-sm text-black/60 hairline">
            הכנו לך תרגול כללי ובטוח לאזור שבחרת. אפשר תמיד להחליף תרגיל.
          </div>
        )}

        {/* exercise cards */}
        {items.map((item, i) => (
          <ExerciseCard
            key={item.exercise.id}
            item={item}
            index={i}
            muted={muted}
            onToggleDone={() => onToggleDone(item.exercise.id)}
            onSwap={() => onSwap(item.exercise.id)}
          />
        ))}

        {/* footer reminder — evidence-based pain-monitoring guidance */}
        <div className="rounded-2xl bg-bux-bg px-4 py-3 text-center text-sm leading-relaxed text-black/60 hairline">
          <p className="font-bold text-bux-green-dark">איך לדעת שהמינון נכון?</p>
          <p className="mt-1">
            אי-נוחות קלה תוך כדי התרגול היא בסדר. עצור אם הכאב חד, עולה מעל ~4 מתוך
            10, או לא חולף עד למחרת בבוקר — אלו סימן שהעומס היה גבוה מדי, ולא שמשהו
            &quot;נשבר&quot;.
          </p>
        </div>
      </div>

      <BottomBar>
        <div className="flex gap-3">
          <button
            onClick={onShare}
            className="press flex h-[58px] items-center justify-center gap-2 rounded-2xl bg-bux-yellow px-5 font-black text-bux-green-dark shadow-[0_6px_0_0_#E6BF00] active:translate-y-[3px] active:shadow-none"
            aria-label="שתף"
          >
            <ShareIcon size={20} />
          </button>
          <div className="flex-1">
            <PrimaryButton onClick={onSave} icon={<SaveIcon size={20} />}>
              {saved ? 'נשמר ✓' : 'סיימתי — שמור מפגש'}
            </PrimaryButton>
          </div>
        </div>
      </BottomBar>
    </div>
  );
}
