'use client';

import React from 'react';
import { BackIcon } from './Icons';

// ---- Top header with optional back button ----
export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-2 bg-bux-bg/85 px-4 py-3 backdrop-blur-md">
      {onBack && (
        <button
          onClick={onBack}
          aria-label="חזרה"
          className="press grid h-11 w-11 place-items-center rounded-full bg-white text-bux-green shadow-card hairline"
        >
          <BackIcon size={22} />
        </button>
      )}
      <h1 className="flex-1 text-lg font-extrabold text-bux-green-dark">{title}</h1>
      {right}
    </div>
  );
}

// ---- Selectable chip (icon optional, single or multi-select) ----
export function Chip({
  selected,
  onClick,
  children,
  icon,
  sub,
  stack = false,
  multi = false,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  sub?: React.ReactNode;
  stack?: boolean;
  multi?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={[
        'press relative flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-start font-bold transition-colors',
        stack ? 'flex-col justify-center text-center' : 'flex-row',
        selected
          ? 'border-bux-green bg-bux-green text-white shadow-card'
          : 'border-black/[0.07] bg-white text-bux-green-dark hairline',
      ].join(' ')}
    >
      {icon && (
        <span className={selected ? 'text-bux-yellow' : 'text-bux-green'}>
          {icon}
        </span>
      )}
      <span className="leading-tight">
        <span className="block">{children}</span>
        {sub && (
          <span
            className={[
              'block text-xs font-medium',
              selected ? 'text-white/70' : 'text-black/45',
            ].join(' ')}
          >
            {sub}
          </span>
        )}
      </span>
      {multi && selected && (
        <span className="absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-bux-yellow text-[11px] font-black text-bux-green-dark shadow">
          ✓
        </span>
      )}
    </button>
  );
}

// ---- Sticky bottom CTA bar ----
export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 mt-auto bg-gradient-to-t from-bux-bg via-bux-bg/95 to-transparent px-4 pb-5 pt-4">
      {children}
    </div>
  );
}

// ---- Primary / secondary buttons (chunky 3D press) ----
export function PrimaryButton({
  children,
  onClick,
  disabled,
  icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        'flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-lg font-black transition-all',
        disabled
          ? 'cursor-not-allowed bg-black/10 text-black/30'
          : 'bg-bux-green text-white shadow-[0_6px_0_0_#143620] active:translate-y-[3px] active:shadow-none',
      ].join(' ')}
    >
      {icon}
      {children}
    </button>
  );
}

export function YellowButton({
  children,
  onClick,
  icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-bux-yellow px-6 py-4 text-lg font-black text-bux-green-dark shadow-[0_6px_0_0_#E6BF00] transition-all active:translate-y-[3px] active:shadow-none"
    >
      {icon}
      {children}
    </button>
  );
}

// ---- Toast ----
export function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
      <div className="animate-pop rounded-full bg-bux-green-dark px-5 py-3 text-center font-bold text-white shadow-card">
        {message}
      </div>
    </div>
  );
}
