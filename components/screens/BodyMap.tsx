'use client';

import React, { useEffect, useState } from 'react';
import { RegionId } from '@/lib/types';
import { REGIONS, REGION_BY_ID } from '@/lib/regions';
import BodyModel3D, { type Gender } from '../BodyModel3D';
import { ScreenHeader, BottomBar, PrimaryButton } from '../ui';
import { ListIcon, BodyIcon, ForwardIcon } from '../Icons';

// NOTE: BodyModel3D is imported directly (not via next/dynamic). It only mounts
// the WebGL <Canvas> after measuring its container in a client effect, so it
// never renders during the static-export prerender — and dropping the dynamic
// import/Suspense layer fixed an r3f init race that left the canvas un-sized.

export default function BodyMap({
  selected,
  onToggle,
  onBack,
  onContinue,
}: {
  selected: RegionId[];
  onToggle: (r: RegionId) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [gender, setGender] = useState<Gender>('male');
  const [mode, setMode] = useState<'3d' | 'list'>('3d');
  const [webgl, setWebgl] = useState(true);
  const sel = new Set(selected);

  // detect WebGL once; fall back to list if unavailable
  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const ok = !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
      if (!ok) {
        setWebgl(false);
        setMode('list');
      }
    } catch {
      setWebgl(false);
      setMode('list');
    }
  }, []);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="סמן איפה כואב" onBack={onBack} />

      <div className="px-4">
        {/* gender + mode toggles */}
        <div className="flex items-center gap-2">
          <div className="flex flex-1 rounded-2xl bg-white p-1 shadow-card hairline">
            {(['male', 'female'] as Gender[]).map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                aria-pressed={gender === g}
                className={[
                  'press flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors',
                  gender === g ? 'bg-bux-green text-white' : 'text-bux-green-dark',
                ].join(' ')}
              >
                {g === 'male' ? 'גוף גבר' : 'גוף אישה'}
              </button>
            ))}
          </div>
          {webgl && (
            <button
              onClick={() => setMode((m) => (m === '3d' ? 'list' : '3d'))}
              aria-pressed={mode === 'list'}
              className={[
                'press flex h-[46px] items-center gap-1.5 rounded-2xl px-3.5 text-sm font-bold shadow-card hairline',
                mode === 'list' ? 'bg-bux-green text-white' : 'bg-white text-bux-green-dark',
              ].join(' ')}
            >
              {mode === 'list' ? <BodyIcon size={18} /> : <ListIcon size={18} />}
              {mode === 'list' ? 'גוף' : 'רשימה'}
            </button>
          )}
        </div>

        {/* selected chips */}
        {selected.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {selected.map((id) => (
              <button
                key={id}
                onClick={() => onToggle(id)}
                className="press flex items-center gap-1.5 rounded-full bg-bux-green px-3 py-1.5 text-sm font-bold text-white"
              >
                {REGION_BY_ID[id].he}
                <span className="text-bux-yellow">✕</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3D model + list. The 3D canvas stays MOUNTED whenever WebGL is
          available (we just hide it in list mode) so toggling never remounts
          r3f — which is what makes the model occasionally fail to initialise. */}
      <div className="flex flex-1 flex-col px-4 pt-3">
        {webgl && (
          <div className={mode === '3d' ? 'flex flex-1 flex-col' : 'hidden'}>
            <div className="relative h-[58vh] min-h-[420px] overflow-hidden rounded-3xl bg-[radial-gradient(120%_90%_at_50%_15%,#ffffff_0%,#eef1f4_55%,#dfe4ea_100%)] shadow-card hairline">
              <BodyModel3D gender={gender} selected={selected} onToggle={onToggle} />
            </div>
            <p className="mt-2 text-center text-xs font-medium text-black/45">
              גרור לסיבוב 360° · צבוט לזום · הקש על האזור שכואב
            </p>
          </div>
        )}
        {(mode === 'list' || !webgl) && (
          <div className="grid grid-cols-2 gap-2.5">
            {REGIONS.map((r) => {
              const on = sel.has(r.id);
              return (
                <button
                  key={r.id}
                  onClick={() => onToggle(r.id)}
                  aria-pressed={on}
                  className={[
                    'press flex min-h-[58px] flex-col items-start justify-center rounded-2xl border-2 px-4 py-2.5 text-start font-bold transition-colors',
                    on
                      ? 'border-bux-green bg-bux-green text-white'
                      : 'border-black/[0.07] bg-white text-bux-green-dark hairline',
                  ].join(' ')}
                >
                  <span>{r.he}</span>
                  <span
                    className={[
                      'display text-xs',
                      on ? 'text-white/70' : 'text-black/40',
                    ].join(' ')}
                    dir="ltr"
                  >
                    {r.en}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <BottomBar>
        <PrimaryButton
          onClick={onContinue}
          disabled={selected.length === 0}
          icon={<ForwardIcon size={20} />}
        >
          {selected.length === 0 ? 'בחר אזור להמשך' : `המשך (${selected.length})`}
        </PrimaryButton>
      </BottomBar>
    </div>
  );
}
