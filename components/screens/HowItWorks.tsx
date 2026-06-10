'use client';

import React from 'react';
import { ScreenHeader } from '../ui';
import { BodyIcon, TimerIcon, HeartIcon, ShieldIcon } from '../Icons';

const STEPS = [
  {
    icon: <BodyIcon size={26} />,
    title: 'סמן איפה כואב',
    text: 'הקש על האזור בגוף (או בחר מהרשימה) ובחר באילו תנועות זה מורגש.',
  },
  {
    icon: <TimerIcon size={26} />,
    title: 'בחר תנועות וזמן',
    text: 'ספר כמה חזק הכאב, כמה זמן יש לך, ומתי — לפני או אחרי אימון.',
  },
  {
    icon: <HeartIcon size={26} />,
    title: 'קבל תרגול',
    text: 'נבנה לך תרגול מובנה ובטוח של ניידות, גמישות, הפעלה וחיזוק — לפי הסדר הנכון.',
  },
];

export default function HowItWorks({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <ScreenHeader title="איך זה עובד" onBack={onBack} />

      <div className="flex-1 space-y-4 px-5 pb-10 pt-2">
        {STEPS.map((s, i) => (
          <div
            key={i}
            className="animate-fade-up flex gap-4 rounded-3xl bg-white p-5 shadow-card hairline"
          >
            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-bux-green text-white">
              {s.icon}
              <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-bux-yellow text-sm font-black text-bux-green-dark">
                {i + 1}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-bux-green-dark">
                {s.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-black/60">{s.text}</p>
            </div>
          </div>
        ))}

        {/* disclaimer block */}
        <div
          id="disclaimer"
          className="animate-fade-up rounded-3xl border-2 border-amber-200 bg-amber-50 p-5"
        >
          <div className="flex items-center gap-2 text-amber-800">
            <ShieldIcon size={22} />
            <h3 className="text-lg font-extrabold">הבהרה רפואית</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-amber-900/90">
            הכלי הזה נותן מענה ראשוני וכללי לכאבים ומגבלות שמתלווים לאימונים,
            ומבוסס על תרגול בטוח ומקובל. הוא <b>אינו אבחון רפואי</b> ואינו מחליף
            פיזיותרפיסט, רופא או טיפול מקצועי. אם הכאב חזק, חד, מקרין, מלווה
            בנימול/נפיחות, או נמשך — פנה לאיש מקצוע. בצע הכול בטווח ללא כאב, ועצור
            אם משהו מחמיר.
          </p>
        </div>

        <p className="pt-2 text-center text-sm font-black text-bux-green-light">
          Let&rsquo;s Go BUX 🦌
        </p>
      </div>
    </div>
  );
}
