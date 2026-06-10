'use client';

import React from 'react';
import { Intensity, MovementTag, RegionId } from '@/lib/types';
import { REGION_BY_ID, MOVEMENT_LABEL } from '@/lib/regions';
import { RED_FLAG_OPTIONS } from '@/lib/engine';
import { INTENSITY_META } from '@/lib/ui';
import { ScreenHeader, BottomBar, PrimaryButton, Chip } from '../ui';
import { MovementIcon, LevelIconBars, ForwardIcon } from '../Icons';

export default function Detail({
  regions,
  movements,
  intensity,
  worse,
  flags,
  onToggleMovement,
  onSetIntensity,
  onToggleWorse,
  onToggleFlag,
  onBack,
  onContinue,
}: {
  regions: RegionId[];
  movements: MovementTag[];
  intensity: Intensity;
  worse: boolean;
  flags: string[];
  onToggleMovement: (m: MovementTag) => void;
  onSetIntensity: (i: Intensity) => void;
  onToggleWorse: () => void;
  onToggleFlag: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const moveSet = new Set(movements);
  const flagSet = new Set(flags);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="מה מורגש ומתי?" onBack={onBack} />

      <div className="flex-1 space-y-6 px-4 pb-4">
        {/* per-region movement chips */}
        {regions.map((rid) => {
          const region = REGION_BY_ID[rid];
          return (
            <div key={rid} className="animate-fade-up">
              <div className="mb-2 flex items-baseline gap-2">
                <h2 className="text-base font-extrabold text-bux-green-dark">
                  {region.he}
                </h2>
                <span className="display text-sm text-black/40" dir="ltr">
                  {region.en}
                </span>
                <span className="text-sm font-medium text-black/40">
                  · באילו תנועות?
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {region.movements.map((m) => {
                  const lbl = MOVEMENT_LABEL[m];
                  return (
                    <Chip
                      key={m}
                      multi
                      selected={moveSet.has(m)}
                      onClick={() => onToggleMovement(m)}
                      icon={<MovementIcon name={m} size={20} />}
                      sub={lbl.en}
                    >
                      {lbl.he}
                    </Chip>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* intensity */}
        <div className="animate-fade-up">
          <h2 className="mb-2 text-base font-extrabold text-bux-green-dark">
            כמה חזק הכאב?
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {(['mild', 'moderate', 'sharp'] as Intensity[]).map((i) => {
              const meta = INTENSITY_META[i];
              return (
                <Chip
                  key={i}
                  stack
                  selected={intensity === i}
                  onClick={() => onSetIntensity(i)}
                  icon={<LevelIconBars level={meta.level} size={22} />}
                  sub={meta.sub}
                >
                  {meta.he}
                </Chip>
              );
            })}
          </div>
        </div>

        {/* worse during training */}
        <button
          onClick={onToggleWorse}
          aria-pressed={worse}
          className={[
            'press flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 font-bold transition-colors',
            worse
              ? 'border-bux-green bg-bux-green text-white'
              : 'border-black/[0.07] bg-white text-bux-green-dark hairline',
          ].join(' ')}
        >
          <span>מחמיר בזמן אימון</span>
          <span
            className={[
              'relative h-7 w-12 rounded-full transition-colors',
              worse ? 'bg-bux-yellow' : 'bg-black/15',
            ].join(' ')}
          >
            <span
              className={[
                'absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all',
                worse ? 'left-1' : 'right-1',
              ].join(' ')}
            />
          </span>
        </button>

        {/* red-flag symptoms */}
        <div className="animate-fade-up">
          <h2 className="mb-1 text-base font-extrabold text-bux-green-dark">
            יש לך גם אחד מאלה?
          </h2>
          <p className="mb-2 text-sm text-black/45">
            סמן אם רלוונטי — זה עוזר לנו לשמור עליך.
          </p>
          <div className="space-y-2">
            {RED_FLAG_OPTIONS.map((opt) => {
              const on = flagSet.has(opt.id);
              return (
                <button
                  key={opt.id}
                  onClick={() => onToggleFlag(opt.id)}
                  aria-pressed={on}
                  className={[
                    'press flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start font-semibold transition-colors',
                    on
                      ? 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-black/[0.07] bg-white text-bux-green-dark hairline',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 text-sm font-black',
                      on
                        ? 'border-amber-500 bg-amber-500 text-white'
                        : 'border-black/20 text-transparent',
                    ].join(' ')}
                  >
                    ✓
                  </span>
                  {opt.he}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <BottomBar>
        <PrimaryButton onClick={onContinue} icon={<ForwardIcon size={20} />}>
          המשך
        </PrimaryButton>
      </BottomBar>
    </div>
  );
}
