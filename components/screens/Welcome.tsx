'use client';

import React from 'react';
import BuxLogo from '../BuxLogo';
import { PrimaryButton } from '../ui';
import { FolderIcon, InfoIcon, BodyIcon } from '../Icons';

export default function Welcome({
  onStart,
  onHistory,
  onHow,
  onDisclaimer,
  sessionCount,
  visits,
}: {
  onStart: () => void;
  onHistory: () => void;
  onHow: () => void;
  onDisclaimer: () => void;
  sessionCount: number;
  visits: number | null;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col px-6 pb-8 pt-10">
      <div className="flex justify-center">
        <BuxLogo size={40} />
      </div>

      <div className="animate-fade-up mt-10 flex flex-1 flex-col items-center justify-center text-center">
        {/* hero glow + body mark */}
        <div className="relative mb-6 grid h-36 w-36 place-items-center">
          <div className="absolute inset-0 rounded-full bg-bux-yellow/25 blur-2xl" />
          <div className="relative grid h-32 w-32 place-items-center rounded-full bg-white shadow-card hairline">
            <BodyIcon size={68} className="text-bux-green" />
          </div>
        </div>

        <p className="text-sm font-black uppercase tracking-[0.2em] text-bux-green-light">
          BUX MOBILITY
        </p>
        <h1 className="mt-2 text-4xl font-black leading-tight text-bux-green-dark">
          איפה כואב לך?
        </h1>
        <p className="mt-3 max-w-xs text-balance text-[15px] leading-relaxed text-black/55">
          כלי ראשוני לטיפול בכאבים ומגבלות תנועה מאימונים. מסמנים, בוחרים זמן —
          ומקבלים תרגול מובנה ובטוח.
        </p>
      </div>

      <div className="space-y-3">
        <PrimaryButton onClick={onStart}>בוא נתחיל</PrimaryButton>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onHistory}
            className="press flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-bold text-bux-green-dark shadow-card hairline"
          >
            <FolderIcon size={20} className="text-bux-green" />
            המפגשים שלי
            {sessionCount > 0 && (
              <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-bux-green px-1 text-xs font-black text-white">
                {sessionCount}
              </span>
            )}
          </button>
          <button
            onClick={onHow}
            className="press flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-bold text-bux-green-dark shadow-card hairline"
          >
            <InfoIcon size={20} className="text-bux-green" />
            איך זה עובד
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 pt-1">
          {visits != null && (
            <span className="flex items-center gap-1 text-xs font-bold text-bux-green-light">
              🦌 {visits.toLocaleString('he-IL')} כניסות
            </span>
          )}
          {visits != null && <span className="text-black/20">·</span>}
          <button
            onClick={onDisclaimer}
            className="text-xs font-semibold text-black/40 underline underline-offset-2"
          >
            הבהרה רפואית
          </button>
        </div>
      </div>
    </div>
  );
}
