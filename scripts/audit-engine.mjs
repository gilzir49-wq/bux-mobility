// Deterministic audit of the recommendation engine over many input combos.
// Run: npx --yes tsx scripts/audit-engine.mjs
import { REGIONS, movementsForRegions } from '../lib/regions.ts';
import { EXERCISES } from '../lib/exercises.ts';
import { generateProtocol, findSwap } from '../lib/engine.ts';

let checks = 0;
let fails = 0;
const fail = (msg) => {
  fails++;
  console.error('  ✗ ' + msg);
};
const ok = () => {
  checks++;
};

// ---- library integrity ----
console.log(`Library: ${EXERCISES.length} exercises`);
if (EXERCISES.length < 70) fail(`expected >=70 exercises, got ${EXERCISES.length}`);
else ok();

const ids = new Set();
for (const e of EXERCISES) {
  if (ids.has(e.id)) fail(`duplicate id: ${e.id}`);
  ids.add(e.id);
  if (!e.nameHe || !e.nameEn) fail(`${e.id} missing name`);
  if (!e.howToHe || !e.whyHe) fail(`${e.id} missing howTo/why`);
  if (!e.regions.length) fail(`${e.id} no regions`);
  if (!e.estDurationSec || e.estDurationSec <= 0) fail(`${e.id} bad duration`);
  const d = e.dosage;
  if (!d.reps && !d.holdSec && !d.durationSec) fail(`${e.id} no dosage`);
  ok();
}

// every region must have at least one gentle option (so red-flag never empties)
const GENTLE_CATS = ['mobility', 'soft_tissue', 'gentle_rom', 'flexibility'];
for (const r of REGIONS) {
  const gentle = EXERCISES.filter(
    (e) => e.regions.includes(r.id) && e.level === 'gentle' && GENTLE_CATS.includes(e.category),
  );
  if (gentle.length === 0) fail(`region ${r.id} has NO gentle option`);
  else ok();
  const any = EXERCISES.filter((e) => e.regions.includes(r.id));
  if (any.length === 0) fail(`region ${r.id} has NO exercises at all`);
  else ok();
}

// ---- engine invariants across combinations ----
const intensities = ['mild', 'moderate', 'sharp'];
const phases = ['pre', 'post', 'any'];
const times = [5, 10, 15, 20];

let scenarios = 0;
for (const r of REGIONS) {
  // single region, all movements for it
  const movements = movementsForRegions([r.id]);
  for (const intensity of intensities) {
    for (const phase of phases) {
      for (const t of times) {
        const redFlag = intensity === 'sharp';
        const sel = {
          regions: [r.id],
          movements,
          intensity,
          worseDuringTraining: false,
          redFlag,
          timeMinutes: t,
          phase,
        };
        const proto = generateProtocol(sel);
        scenarios++;

        // never empty
        if (proto.items.length === 0) {
          fail(`empty protocol for ${r.id}/${intensity}/${phase}/${t}m`);
          continue;
        } else ok();

        // every item must overlap the selected region
        for (const it of proto.items) {
          if (!it.exercise.regions.includes(r.id)) {
            // allowed only via the general fallback (multi-region, >=3 regions)
            if (!(proto.usedFallback && it.exercise.regions.length >= 3)) {
              fail(`${r.id}: item ${it.exercise.id} has no region overlap`);
            }
          }
        }
        ok();

        // gentle/redflag path: only gentle + safe categories, no loaded strength
        if (redFlag || intensity === 'sharp') {
          for (const it of proto.items) {
            if (it.exercise.level !== 'gentle')
              fail(`${r.id} redflag: non-gentle ${it.exercise.id}`);
            if (!GENTLE_CATS.includes(it.exercise.category))
              fail(`${r.id} redflag: unsafe category ${it.exercise.category} (${it.exercise.id})`);
            if (it.isRootCause)
              fail(`${r.id} redflag: root-cause strengthener present`);
          }
          ok();
        }

        // time budget: total within budget + one item slack
        const budget = t * 60;
        const maxItem = Math.max(...proto.items.map((i) => i.exercise.estDurationSec));
        if (proto.totalSec > budget + maxItem)
          fail(`${r.id}/${t}m over budget: ${proto.totalSec} > ${budget}+${maxItem}`);
        else ok();

        // item-count: never exceed the hard cap (9); never fall below what the
        // available, allowed candidate pool for this region can actually supply
        // (a single thin region legitimately yields fewer than the rich target).
        const n = proto.items.length;
        const poolSize = EXERCISES.filter((e) => {
          if (!e.regions.includes(r.id)) return false;
          if (redFlag || intensity === 'sharp')
            return e.level === 'gentle' && GENTLE_CATS.includes(e.category);
          return true;
        }).length;
        const upper = { 5: 3, 10: 5, 15: 7, 20: 9 }[t];
        const lowerTarget = { 5: 2, 10: 4, 15: 5, 20: 6 }[t];
        const lower = Math.min(lowerTarget, Math.max(1, Math.min(poolSize, upper)));
        if (n > upper) fail(`${r.id}/${t}m item count ${n} > cap ${upper}`);
        else if (n < lower)
          fail(`${r.id}/${t}m item count ${n} < ${lower} (pool ${poolSize})`);
        else ok();

        // non-redflag, >=10min: should include a root-cause strengthener when one exists
        if (!redFlag && intensity !== 'sharp' && t >= 10) {
          const hasStrengthCandidate = EXERCISES.some(
            (e) =>
              e.regions.includes(r.id) &&
              (e.category === 'strength' || e.category === 'accessory'),
          );
          const hasRoot = proto.items.some((i) => i.isRootCause);
          if (hasStrengthCandidate && !hasRoot)
            fail(`${r.id}/${t}m: expected root-cause item but none flagged`);
          else ok();
        }

        // swap returns a different, valid exercise
        const first = proto.items[0].exercise;
        const swap = findSwap(first, sel, proto.items.map((i) => i.exercise.id));
        if (swap) {
          if (swap.id === first.id) fail(`swap returned same exercise`);
          if (proto.items.some((i) => i.exercise.id === swap.id))
            fail(`swap returned an exercise already in protocol`);
          if ((redFlag || intensity === 'sharp') && swap.level !== 'gentle')
            fail(`swap returned non-gentle under redflag`);
          ok();
        }
      }
    }
  }
}

// multi-region scenario
const multi = {
  regions: ['shoulder', 'wrist', 'upper_back_thoracic'],
  movements: movementsForRegions(['shoulder', 'wrist', 'upper_back_thoracic']),
  intensity: 'moderate',
  worseDuringTraining: true,
  redFlag: false,
  timeMinutes: 20,
  phase: 'pre',
};
const mp = generateProtocol(multi);
if (mp.items.length < 4) fail(`multi-region 20m too few items: ${mp.items.length}`);
else ok();

console.log(`\nScenarios: ${scenarios}`);
console.log(`Checks: ${checks}  Fails: ${fails}`);
process.exit(fails ? 1 : 0);
