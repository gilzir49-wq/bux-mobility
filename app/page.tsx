'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Intensity,
  MovementTag,
  Phase,
  ProtocolItem,
  RegionId,
  Selection,
  Session,
  TimeMinutes,
} from '@/lib/types';
import { movementsForRegions } from '@/lib/regions';
import {
  generateProtocol,
  findSwap,
  computeRedFlag,
} from '@/lib/engine';
import { EXERCISE_BY_ID } from '@/lib/exercises';
import {
  getSessions,
  saveSession,
  deleteSession,
  makeId,
} from '@/lib/storage';
import { buildShareText, shareText } from '@/lib/share';
import { hitVisits } from '@/lib/counter';
import { Toast } from '@/components/ui';

import Welcome from '@/components/screens/Welcome';
import BodyMap from '@/components/screens/BodyMap';
import Detail from '@/components/screens/Detail';
import RedFlag from '@/components/screens/RedFlag';
import TimeContext from '@/components/screens/TimeContext';
import Building from '@/components/screens/Building';
import Protocol from '@/components/screens/Protocol';
import History from '@/components/screens/History';
import HowItWorks from '@/components/screens/HowItWorks';

type Step =
  | 'welcome'
  | 'body'
  | 'detail'
  | 'redflag'
  | 'time'
  | 'building'
  | 'protocol'
  | 'history'
  | 'how';

export default function Page() {
  const [step, setStep] = useState<Step>('welcome');

  // ---- draft selection state ----
  const [regions, setRegions] = useState<RegionId[]>([]);
  const [movements, setMovements] = useState<MovementTag[]>([]);
  const [intensity, setIntensity] = useState<Intensity>('moderate');
  const [worse, setWorse] = useState(false);
  const [flags, setFlags] = useState<string[]>([]);
  const [time, setTime] = useState<TimeMinutes>(10);
  const [phase, setPhase] = useState<Phase>('pre');

  // ---- generated protocol ----
  const [items, setItems] = useState<ProtocolItem[]>([]);
  const [totalSec, setTotalSec] = useState(0);
  const [usedFallback, setUsedFallback] = useState(false);
  const [activeSelection, setActiveSelection] = useState<Selection | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // ---- misc ----
  const [sessions, setSessions] = useState<Session[]>([]);
  const [muted, setMuted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    setSessions(getSessions());
    // count this entry once per page load (anonymous, best-effort)
    hitVisits().then(setVisits);
  }, []);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  // keep movement selection valid as regions change (default: all relevant on)
  const relevantMovements = useMemo(
    () => movementsForRegions(regions),
    [regions],
  );

  // ---- handlers: body map ----
  const toggleRegion = (r: RegionId) => {
    setRegions((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r],
    );
  };

  const goDetail = () => {
    // prefill movements with all relevant ones so the engine has signal even
    // if the user skips picking (they can deselect).
    setMovements((prev) => {
      const valid = prev.filter((m) => relevantMovements.includes(m));
      return valid.length ? valid : relevantMovements;
    });
    setStep('detail');
  };

  const toggleMovement = (m: MovementTag) =>
    setMovements((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
    );

  const toggleFlag = (id: string) =>
    setFlags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const emergency = flags.includes('cauda_equina');

  const detailContinue = () => {
    const redFlag = computeRedFlag({ intensity, flags });
    if (redFlag) setStep('redflag');
    else setStep('time');
  };

  // ---- build protocol ----
  const build = () => {
    const redFlag = computeRedFlag({ intensity, flags });
    const sel: Selection = {
      regions,
      movements: movements.length ? movements : relevantMovements,
      intensity,
      worseDuringTraining: worse,
      redFlag,
      timeMinutes: time,
      phase,
    };
    const proto = generateProtocol(sel);
    setActiveSelection(sel);
    setItems(proto.items);
    setTotalSec(proto.totalSec);
    setUsedFallback(proto.usedFallback);
    setCurrentSessionId(makeId());
    setSaved(false);
    setStep('building');
    // anticipation beat, then reveal
    setTimeout(() => setStep('protocol'), 1600);
  };

  // ---- protocol interactions ----
  const toggleDone = (id: string) =>
    setItems((prev) =>
      prev.map((it) =>
        it.exercise.id === id ? { ...it, done: !it.done } : it,
      ),
    );

  const swap = (id: string) => {
    if (!activeSelection) return;
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.exercise.id === id);
      if (idx === -1) return prev;
      const current = prev[idx].exercise;
      const inProtocol = prev.map((it) => it.exercise.id);
      const alt = findSwap(current, activeSelection, inProtocol);
      if (!alt) {
        showToast('אין כרגע חלופה מתאימה לתרגיל הזה');
        return prev;
      }
      const next = [...prev];
      next[idx] = {
        exercise: alt,
        done: false,
        isRootCause: prev[idx].isRootCause,
      };
      return next;
    });
  };

  const save = () => {
    if (!activeSelection || !currentSessionId) return;
    const session: Session = {
      id: currentSessionId,
      createdAt: Date.now(),
      regions: activeSelection.regions,
      movements: activeSelection.movements,
      intensity: activeSelection.intensity,
      redFlag: activeSelection.redFlag,
      timeMinutes: activeSelection.timeMinutes,
      phase: activeSelection.phase,
      exerciseIds: items.map((i) => i.exercise.id),
      doneIds: items.filter((i) => i.done).map((i) => i.exercise.id),
    };
    setSessions(saveSession(session));
    setSaved(true);
    showToast("נשמר! Let's Go BUX 🦌");
  };

  const shareProtocol = async () => {
    if (!activeSelection) return;
    const res = await shareText(buildShareText(activeSelection, items));
    if (res === 'copied') showToast('הועתק ללוח — אפשר להדביק בוואטסאפ');
    else if (res === 'failed') showToast('השיתוף לא זמין במכשיר הזה');
  };

  // ---- open a saved session (repeat) ----
  const openSession = (s: Session) => {
    const sel: Selection = {
      regions: s.regions,
      movements: s.movements,
      intensity: s.intensity,
      worseDuringTraining: false,
      redFlag: s.redFlag,
      timeMinutes: s.timeMinutes,
      phase: s.phase,
    };
    // rebuild items from stored exercise ids (fall back to a fresh build if a
    // stored id ever goes missing after a library update).
    const restored: ProtocolItem[] = s.exerciseIds
      .map((id) => EXERCISE_BY_ID[id])
      .filter(Boolean)
      .map((ex) => ({
        exercise: ex,
        done: s.doneIds.includes(ex.id),
      }));
    const finalItems = restored.length
      ? restored
      : generateProtocol(sel).items;
    setActiveSelection(sel);
    setItems(finalItems);
    setUsedFallback(false);
    setCurrentSessionId(s.id);
    setSaved(true);
    setRegions(s.regions);
    setStep('protocol');
  };

  const removeSession = (id: string) => {
    setSessions(deleteSession(id));
  };

  const reset = () => {
    setRegions([]);
    setMovements([]);
    setIntensity('moderate');
    setWorse(false);
    setFlags([]);
    setTime(10);
    setPhase('pre');
    setStep('welcome');
  };

  // ---- render ----
  return (
    <main className="relative z-10 mx-auto min-h-[100dvh] max-w-md">
      {step === 'welcome' && (
        <Welcome
          sessionCount={sessions.length}
          visits={visits}
          onStart={() => setStep('body')}
          onHistory={() => setStep('history')}
          onHow={() => setStep('how')}
          onDisclaimer={() => setStep('how')}
        />
      )}

      {step === 'body' && (
        <BodyMap
          selected={regions}
          onToggle={toggleRegion}
          onBack={reset}
          onContinue={goDetail}
        />
      )}

      {step === 'detail' && (
        <Detail
          regions={regions}
          movements={movements}
          intensity={intensity}
          worse={worse}
          flags={flags}
          onToggleMovement={toggleMovement}
          onSetIntensity={setIntensity}
          onToggleWorse={() => setWorse((v) => !v)}
          onToggleFlag={toggleFlag}
          onBack={() => setStep('body')}
          onContinue={detailContinue}
        />
      )}

      {step === 'redflag' && (
        <RedFlag
          emergency={emergency}
          onContinueGentle={() => setStep('time')}
          onBack={() => setStep('detail')}
        />
      )}

      {step === 'time' && (
        <TimeContext
          time={time}
          phase={phase}
          onSetTime={setTime}
          onSetPhase={setPhase}
          onBack={() => setStep('detail')}
          onBuild={build}
        />
      )}

      {step === 'building' && <Building />}

      {step === 'protocol' && activeSelection && (
        <Protocol
          selection={activeSelection}
          items={items}
          totalSec={totalSec}
          usedFallback={usedFallback}
          muted={muted}
          onToggleMute={() => setMuted((v) => !v)}
          onToggleDone={toggleDone}
          onSwap={swap}
          onSave={save}
          onShare={shareProtocol}
          onBack={reset}
          saved={saved}
        />
      )}

      {step === 'history' && (
        <History
          sessions={sessions}
          onOpen={openSession}
          onDelete={removeSession}
          onBack={() => setStep('welcome')}
        />
      )}

      {step === 'how' && <HowItWorks onBack={() => setStep('welcome')} />}

      {toast && <Toast message={toast} />}
    </main>
  );
}
