'use client';

import React from 'react';
import { PrimaryButton } from '../ui';
import { AlertIcon, ShieldIcon } from '../Icons';

export default function RedFlag({
  emergency,
  onContinueGentle,
  onBack,
}: {
  emergency?: boolean;
  onContinueGentle: () => void;
  onBack: () => void;
}) {
  // Emergency branch (cauda-equina signs) — do NOT offer self-care exercises.
  if (emergency) {
    return (
      <div className="flex min-h-[100dvh] flex-col justify-center px-6 py-10">
        <div className="animate-fade-up mx-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-card hairline">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-red-100">
            <AlertIcon size={34} className="text-red-600" />
          </div>
          <h1 className="text-center text-2xl font-black text-red-700">
            זה דורש בדיקה דחופה
          </h1>
          <p className="mt-4 text-center text-[15px] leading-relaxed text-black/70">
            אובדן שליטה על שתן או יציאות, או נימול ב&quot;אזור האוכף&quot; (מפשעה/ישבן),
            עלולים להיות סימן למצב רפואי דחוף. <b>אל תתאמן ואל תחכה</b> — פנה עוד
            היום לחדר מיון או לרופא.
          </p>
          <div className="mt-6">
            <button
              onClick={onBack}
              className="press w-full rounded-2xl bg-white py-3.5 font-bold text-bux-green-dark hairline"
            >
              חזרה
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col justify-center px-6 py-10">
      <div className="animate-fade-up mx-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-card hairline">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-amber-100">
          <AlertIcon size={34} className="text-amber-600" />
        </div>

        <h1 className="text-center text-2xl font-black text-bux-green-dark">
          רגע לפני שממשיכים 🙏
        </h1>

        <p className="mt-4 text-center text-[15px] leading-relaxed text-black/65">
          סימנים כמו כאב חד, מקרין, נימול, נפיחות, תחושת חוסר יציבות, או כאב במנוחה
          ובלילה הם סימן לפנות לבדיקה אצל פיזיותרפיסט או רופא — לא לאבחן לבד.
        </p>
        <p className="mt-3 rounded-2xl bg-bux-bg px-4 py-3 text-center text-[15px] font-semibold leading-relaxed text-bux-green-dark">
          בינתיים נבנה לך תרגול עדין בלבד, בטווח נוח, שלא יחמיר כלום.
        </p>

        <div className="mt-6 space-y-3">
          <PrimaryButton
            onClick={onContinueGentle}
            icon={<ShieldIcon size={20} />}
          >
            הבנתי, אתאם בדיקה — ובינתיים תרגול עדין
          </PrimaryButton>
          <button
            onClick={onBack}
            className="press w-full rounded-2xl bg-white py-3.5 font-bold text-bux-green-dark hairline"
          >
            חזרה
          </button>
        </div>
      </div>
    </div>
  );
}
