'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProtocolItem } from '@/lib/types';
import {
  CATEGORY_META,
  EQUIP_LABEL,
  dosageLabel,
  timerSeconds,
  fmtClock,
} from '@/lib/ui';
import { regionLabel } from '@/lib/regions';
import {
  CategoryIcon,
  EquipIcon,
  PlayIcon,
  PauseIcon,
  RefreshIcon,
  CheckIcon,
  TimerIcon,
  YoutubeIcon,
} from './Icons';
import { demoUrl } from '@/lib/video';

// Gentle end-of-timer chime via WebAudio (respects the muted toggle).
function chime(muted: boolean) {
  if (muted) return;
  try {
    const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as
      | typeof AudioContext
      | undefined;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 660;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    o.start();
    o.stop(ctx.currentTime + 0.95);
    setTimeout(() => ctx.close(), 1100);
  } catch {
    /* audio not available — silent */
  }
}

export default function ExerciseCard({
  item,
  index,
  muted,
  onToggleDone,
  onSwap,
}: {
  item: ProtocolItem;
  index: number;
  muted: boolean;
  onToggleDone: () => void;
  onSwap: () => void;
}) {
  const ex = item.exercise;
  const cat = CATEGORY_META[ex.category];
  const totalTimer = timerSeconds(item);
  const [showWhy, setShowWhy] = useState(false);

  // ---- timer state ----
  const [remaining, setRemaining] = useState<number>(totalTimer ?? 0);
  const [running, setRunning] = useState(false);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    setRemaining(totalTimer ?? 0);
    setRunning(false);
  }, [ex.id, totalTimer]);

  useEffect(() => {
    if (!running) return;
    ref.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(ref.current!);
          setRunning(false);
          chime(muted);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (ref.current) window.clearInterval(ref.current);
    };
  }, [running, muted]);

  const equip = ex.equipment.filter((e) => e !== 'none');

  return (
    <div
      className={[
        'animate-fade-up overflow-hidden rounded-3xl bg-white shadow-card hairline transition-opacity',
        item.done ? 'opacity-60' : '',
      ].join(' ')}
    >
      {/* gradient header strip in the category color */}
      <div
        className="flex items-center gap-2 px-4 py-2 text-white"
        style={{
          background: `linear-gradient(160deg, ${cat.color} 0%, ${cat.color}cc 100%)`,
        }}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-sm font-black">
          {index + 1}
        </span>
        <CategoryIcon name={ex.category} size={16} />
        <span className="text-sm font-bold">{cat.he}</span>
        {item.isRootCause && (
          <span className="mr-auto rounded-full bg-bux-yellow px-2.5 py-0.5 text-[11px] font-black text-bux-green-dark">
            חיזוק לטווח הארוך
          </span>
        )}
      </div>

      <div className="px-4 pb-4 pt-3">
        {/* names */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold leading-tight text-bux-green-dark">
              {ex.nameHe}
            </h3>
            <p className="display mt-0.5 text-sm font-semibold text-bux-green-light" dir="ltr">
              {ex.nameEn}
            </p>
          </div>
          <button
            onClick={onToggleDone}
            aria-pressed={item.done}
            aria-label="סמן כבוצע"
            className={[
              'press grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors',
              item.done
                ? 'border-bux-green bg-bux-green text-white'
                : 'border-bux-green/30 bg-white text-bux-green',
            ].join(' ')}
          >
            <CheckIcon size={24} />
          </button>
        </div>

        {/* meta row: target areas + dosage */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-bold text-bux-green">{dosageLabel(ex.dosage)}</span>
          <span className="text-black/30">•</span>
          <span className="text-black/55">
            {ex.regions.slice(0, 3).map(regionLabel).join(' · ')}
          </span>
        </div>

        {/* equipment */}
        {equip.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {equip.map((e) => (
              <span
                key={e}
                className="flex items-center gap-1 rounded-full bg-bux-bg px-2.5 py-1 text-xs font-semibold text-bux-green-dark hairline"
              >
                <EquipIcon name={e} size={14} />
                {EQUIP_LABEL[e]}
              </span>
            ))}
          </div>
        )}

        {/* how to */}
        <p className="mt-3 rounded-2xl bg-bux-bg px-3.5 py-3 text-[15px] leading-relaxed text-bux-ink">
          {ex.howToHe}
        </p>

        {/* why (expandable) */}
        <button
          onClick={() => setShowWhy((v) => !v)}
          className="mt-2 text-sm font-bold text-bux-green-light underline-offset-2 hover:underline"
        >
          {showWhy ? 'הסתר' : 'למה זה עוזר?'}
        </button>
        {showWhy && (
          <p className="mt-1.5 text-sm leading-relaxed text-black/60">{ex.whyHe}</p>
        )}

        {ex.contraindications && ex.contraindications.length > 0 && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            ⚠️ {ex.contraindications.join(' · ')}
          </p>
        )}

        {/* timer (for holds / durations) */}
        {totalTimer && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-bux-green-dark px-3 py-2.5 text-white">
            <TimerIcon size={20} className="text-bux-yellow" />
            <span className="display min-w-[58px] text-2xl font-bold tabular-nums">
              {fmtClock(remaining)}
            </span>
            <div className="ms-auto flex gap-2">
              <button
                onClick={() => setRunning((r) => !r)}
                aria-label={running ? 'השהה' : 'התחל'}
                className="press grid h-10 w-10 place-items-center rounded-full bg-bux-yellow text-bux-green-dark"
              >
                {running ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setRemaining(totalTimer);
                }}
                aria-label="אפס"
                className="press grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white"
              >
                <RefreshIcon size={18} />
              </button>
            </div>
          </div>
        )}

        {/* demo video + swap */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <a
            href={demoUrl(ex).url}
            target="_blank"
            rel="noopener noreferrer"
            className="press flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600"
          >
            <YoutubeIcon size={18} />
            צפה בהדגמה
          </a>
          <button
            onClick={onSwap}
            className="press flex items-center gap-1.5 text-sm font-bold text-black/45"
          >
            <RefreshIcon size={16} />
            החלף תרגיל
          </button>
        </div>
      </div>
    </div>
  );
}
