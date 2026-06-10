'use client';

import React, { useEffect, useState } from 'react';
import BuxLogo from '../BuxLogo';

const STATUS = [
  'בודק את האזורים שסימנת…',
  'מתאים תרגילים בטוחים…',
  'מסדר לפי הזמן שלך…',
  'כמעט מוכן 🦌',
];

export default function Building() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % STATUS.length), 420);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-8">
      <div className="relative mb-8 grid h-28 w-28 place-items-center">
        <div className="absolute inset-0 rounded-full border-4 border-bux-green/15" />
        <div className="absolute inset-0 animate-spin-slow rounded-full border-4 border-transparent border-t-bux-yellow" />
        <BuxLogo size={52} withWordmark={false} />
      </div>
      <p className="text-lg font-extrabold text-bux-green-dark">בונה את התרגול שלך</p>
      <p className="mt-1 h-6 text-sm font-medium text-black/50">{STATUS[i]}</p>
      <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-black/10">
        <div className="h-full origin-right animate-grow rounded-full bg-bux-green" />
      </div>
    </div>
  );
}
