'use client';

import React from 'react';
import { Phase, TimeMinutes } from '@/lib/types';
import { PHASE_META } from '@/lib/ui';
import { ScreenHeader, BottomBar, PrimaryButton, Chip } from '../ui';
import { TimerIcon } from '../Icons';

const TIMES: TimeMinutes[] = [5, 10, 15, 20];

export default function TimeContext({
  time,
  phase,
  onSetTime,
  onSetPhase,
  onBack,
  onBuild,
}: {
  time: TimeMinutes;
  phase: Phase;
  onSetTime: (t: TimeMinutes) => void;
  onSetPhase: (p: Phase) => void;
  onBack: () => void;
  onBuild: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="זמן והקשר" onBack={onBack} />

      <div className="flex-1 space-y-7 px-4 pb-4 pt-2">
        <div className="animate-fade-up">
          <h2 className="mb-3 text-base font-extrabold text-bux-green-dark">
            כמה זמן יש לך?
          </h2>
          <div className="grid grid-cols-4 gap-2.5">
            {TIMES.map((t) => (
              <Chip key={t} stack selected={time === t} onClick={() => onSetTime(t)}>
                <span className="display text-2xl font-bold">{t}</span>
                <span className="text-xs font-medium opacity-80">דקות</span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="animate-fade-up">
          <h2 className="mb-3 text-base font-extrabold text-bux-green-dark">
            מתי אתה עושה את זה?
          </h2>
          <div className="space-y-2.5">
            {(['pre', 'post', 'any'] as Phase[]).map((p) => (
              <Chip
                key={p}
                selected={phase === p}
                onClick={() => onSetPhase(p)}
                sub={PHASE_META[p].sub}
              >
                {PHASE_META[p].he}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <BottomBar>
        <PrimaryButton onClick={onBuild} icon={<TimerIcon size={20} />}>
          בנה לי תוכנית
        </PrimaryButton>
      </BottomBar>
    </div>
  );
}
