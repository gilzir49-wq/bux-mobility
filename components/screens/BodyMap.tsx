'use client';

import React, { useState } from 'react';
import { RegionId } from '@/lib/types';
import { REGIONS, REGION_BY_ID } from '@/lib/regions';
import BodyFigure from '../BodyFigure';
import { ScreenHeader, BottomBar, PrimaryButton } from '../ui';
import { ListIcon, BodyIcon, ForwardIcon } from '../Icons';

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
  const [view, setView] = useState<'anterior' | 'posterior'>('anterior');
  const [listMode, setListMode] = useState(false);
  const sel = new Set(selected);

  // regions available on the current figure view
  const viewRegions = REGIONS.filter((r) => r.views.includes(view));

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="סמן איפה כואב" onBack={onBack} />

      <div className="px-4">
        {/* view toggle + list toggle */}
        <div className="flex items-center gap-2">
          <div className="flex flex-1 rounded-2xl bg-white p-1 shadow-card hairline">
            {(['anterior', 'posterior'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={[
                  'press flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors',
                  view === v ? 'bg-bux-green text-white' : 'text-bux-green-dark',
                ].join(' ')}
              >
                {v === 'anterior' ? 'קדמי' : 'אחורי'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setListMode((v) => !v)}
            aria-pressed={listMode}
            className={[
              'press flex h-[46px] items-center gap-1.5 rounded-2xl px-3.5 text-sm font-bold shadow-card hairline',
              listMode ? 'bg-bux-green text-white' : 'bg-white text-bux-green-dark',
            ].join(' ')}
          >
            {listMode ? <BodyIcon size={18} /> : <ListIcon size={18} />}
            {listMode ? 'איור' : 'רשימה'}
          </button>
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

      {/* figure or list */}
      <div className="flex-1 px-4 pt-3">
        {listMode ? (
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
        ) : (
          <div className="mx-auto max-w-[300px]">
            <BodyFigure view={view} selected={selected} onToggle={onToggle} />
            <p className="mt-1 text-center text-xs font-medium text-black/40">
              הקש על האזור שכואב · אפשר לבחור כמה
            </p>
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
