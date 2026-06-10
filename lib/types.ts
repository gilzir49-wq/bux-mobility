// ---------------------------------------------------------------------------
// Core domain types for BUX Mobility.
// ---------------------------------------------------------------------------

// Body regions (anterior + posterior), CrossFit-relevant.
export type RegionId =
  | 'neck'
  | 'shoulder'
  | 'upper_back_thoracic'
  | 'lower_back_lumbar'
  | 'elbow'
  | 'wrist'
  | 'hip'
  | 'groin_adductors'
  | 'glutes'
  | 'hamstring'
  | 'quad'
  | 'knee'
  | 'calf'
  | 'ankle'
  | 'achilles'
  | 'chest_pec'
  | 'lat';

// Canonical movement / pattern tags used by the engine.
// Direction/plane + CrossFit pattern, unified into one tag space.
export type MovementTag =
  | 'flexion' // קדימה
  | 'extension' // אחורה
  | 'abduction' // לצד / מעלה
  | 'adduction' // פנימה
  | 'rotation' // סיבוב
  | 'push' // Push
  | 'pull' // Pull
  | 'squat' // Squat
  | 'overhead' // Overhead
  | 'hinge'; // Hinge / הרמה

export type Intensity = 'mild' | 'moderate' | 'sharp';
export type Phase = 'pre' | 'post' | 'any';
export type TimeMinutes = 5 | 10 | 15 | 20;

export type ExerciseCategory =
  | 'soft_tissue'
  | 'mobility'
  | 'flexibility'
  | 'gentle_rom'
  | 'activation'
  | 'strength'
  | 'accessory';

export type Equipment =
  | 'none'
  | 'band'
  | 'foam_roller'
  | 'lacrosse_ball'
  | 'pvc_pipe'
  | 'kettlebell'
  | 'dumbbell'
  | 'box'
  | 'wall';

export type Dosage = {
  sets?: number;
  reps?: number;
  holdSec?: number;
  durationSec?: number;
  perSide?: boolean;
};

export type Exercise = {
  id: string;
  nameEn: string; // canonical English name (kept in English in UI)
  nameHe: string; // friendly Hebrew name
  category: ExerciseCategory;
  regions: RegionId[];
  patterns: MovementTag[];
  phase: Phase[];
  level: 'gentle' | 'all';
  dosage: Dosage;
  estDurationSec: number; // for time budgeting
  equipment: Equipment[];
  howToHe: string; // 1–2 short Hebrew sentences, plain language
  whyHe: string; // 1 short Hebrew line on the benefit
  contraindications?: string[];
};

// User selection assembled by the flow and fed into the engine.
export type Selection = {
  regions: RegionId[];
  movements: MovementTag[];
  intensity: Intensity;
  worseDuringTraining: boolean;
  redFlag: boolean; // true forces gentle-only
  timeMinutes: TimeMinutes;
  phase: Phase;
};

// A generated, ordered protocol item (an exercise plus its completion state).
export type ProtocolItem = {
  exercise: Exercise;
  done: boolean;
  isRootCause?: boolean; // labelled "חיזוק לטווח הארוך"
};

// A saved session in history.
export type Session = {
  id: string;
  createdAt: number;
  regions: RegionId[];
  movements: MovementTag[];
  intensity: Intensity;
  redFlag: boolean;
  timeMinutes: TimeMinutes;
  phase: Phase;
  exerciseIds: string[];
  doneIds: string[]; // which exercises were ticked off
};
