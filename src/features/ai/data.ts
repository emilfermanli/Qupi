/** Mock content for the Qupi AI assistant — no backend yet. */

export interface MealAnalysis {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** 0–1 — shown as "AI confidence". */
  confidence: number;
}

/** Plausible results the mock "vision model" rotates through. */
export const MOCK_MEALS: MealAnalysis[] = [
  { name: 'Grilled Chicken & Rice', kcal: 520, protein: 42, carbs: 55, fat: 12, confidence: 0.91 },
  { name: 'Plov with Beef', kcal: 640, protein: 28, carbs: 78, fat: 22, confidence: 0.87 },
  { name: 'Caesar Salad', kcal: 380, protein: 18, carbs: 20, fat: 26, confidence: 0.89 },
  { name: 'Cheeseburger & Fries', kcal: 860, protein: 32, carbs: 74, fat: 46, confidence: 0.93 },
  { name: 'Pasta Bolognese', kcal: 590, protein: 26, carbs: 72, fat: 20, confidence: 0.85 },
  { name: 'Oatmeal with Berries', kcal: 310, protein: 10, carbs: 54, fat: 7, confidence: 0.9 },
  { name: 'Salmon & Vegetables', kcal: 450, protein: 36, carbs: 18, fat: 25, confidence: 0.92 },
];

export interface CoachPlan {
  /** One-line focus for the sport. */
  focus: string;
  warmup: string[];
  drills: string[];
  weekly: string;
}

export const COACH_PLANS: Record<string, CoachPlan> = {
  football: {
    focus: 'First touch, short passing and repeat sprints.',
    warmup: ['5 min light jog', 'Dynamic leg swings', '2×10 walking lunges'],
    drills: [
      'Wall passes — 3×20 each foot',
      'Cone dribbling — 5 runs, both feet',
      '10×30 m repeat sprints (30 s rest)',
      'Finishing: 2×10 shots after a give-and-go',
    ],
    weekly: '3 skill sessions + 1 small-sided game. Keep one full rest day.',
  },
  basketball: {
    focus: 'Ball handling, footwork and vertical power.',
    warmup: ['3 min skipping rope', 'Hip openers', 'Ankle bounces'],
    drills: [
      'Two-ball dribbling — 4×45 s',
      'Form shooting — 50 makes from 5 spots',
      'Defensive slides — 4×20 m',
      'Box jumps — 3×8',
    ],
    weekly: '2 skill days, 1 strength day, 1 scrimmage. Shoot free throws daily.',
  },
  tennis: {
    focus: 'Consistent rally depth and split-step timing.',
    warmup: ['5 min jog', 'Arm circles + band work', 'Side shuffles'],
    drills: [
      'Cross-court forehands — 4×20 balls',
      'Serve targets — 3×10 to each box corner',
      'Ladder footwork — 5 patterns',
      'Volley-to-volley with a partner — 5 min',
    ],
    weekly: '3 court sessions + 1 mobility day. Film one session a week.',
  },
  padel: {
    focus: 'Wall reads, lob control and net positioning.',
    warmup: ['Jog + side steps', 'Wrist and shoulder circles', 'Split-step rhythm hops'],
    drills: [
      'Back-wall returns — 4×15',
      'Bandeja from mid-court — 3×12',
      'Lob + net rush pattern — 10 reps',
      'King of the net mini-games',
    ],
    weekly: '2–3 sessions; pair with a stronger partner once a week.',
  },
  volleyball: {
    focus: 'Platform control and approach timing.',
    warmup: ['Shoulder band series', 'Wall sits 2×45 s', 'Approach steps, no jump'],
    drills: [
      'Wall passing — 3×30 touches',
      'Setting against the wall — 3×25',
      'Spike approach + block jumps — 4×6',
      'Serve accuracy — 20 to zones 1 and 5',
    ],
    weekly: '2 team practices + 1 jump/strength day. Ice shoulders after heavy days.',
  },
  swimming: {
    focus: 'Stroke efficiency — longer glide, fewer strokes per lap.',
    warmup: ['200 m easy mix', '4×50 m drill/swim', 'Shoulder mobility on deck'],
    drills: [
      'Catch-up freestyle — 4×50 m',
      'Pull buoy sets — 4×100 m',
      'Kick with board — 6×50 m',
      'Descend set — 4×100 m getting faster',
    ],
    weekly: '3 swims: technique, endurance, speed. Count strokes every session.',
  },
  gym: {
    focus: 'Progressive overload on the big five lifts.',
    warmup: ['5 min bike or row', 'Empty-bar sets', 'Hip and shoulder openers'],
    drills: [
      'Squat 3×5, add 2.5 kg when all reps clean',
      'Bench 3×5 / Row 3×8 superset',
      'Deadlift 1×5 top set',
      'Core finisher — 3 rounds plank + hollow hold',
    ],
    weekly: '3 full-body days with a rest day between. Deload every 6th week.',
  },
  badminton: {
    focus: 'Rear-court clears and deceptive net play.',
    warmup: ['Skipping 3 min', 'Lunge matrix', 'Shadow footwork corners'],
    drills: [
      'High clears — 4×15',
      'Net drops + lift pattern — 3×10',
      'Smash + recover to base — 3×8',
      'Multi-shuttle front-back — 3×60 s',
    ],
    weekly: '2–3 sessions; one dedicated to footwork only.',
  },
  tabletennis: {
    focus: 'Loop consistency and serve variation.',
    warmup: ['Wrist and forearm circles', 'Side shuffles', 'Shadow strokes ×30'],
    drills: [
      'Forehand loop cross-court — 4×30',
      'Backhand-forehand transition — 3×20',
      'Serve practice — 30 serves, 3 spins',
      'Random placement blocks with partner',
    ],
    weekly: '3 short sharp sessions beat 1 long one. Rest hands between days.',
  },
  running: {
    focus: 'Aerobic base with one quality session a week.',
    warmup: ['5 min brisk walk → jog', 'Leg swings', '4×20 s strides'],
    drills: [
      'Easy run — 30–40 min conversational pace',
      'Intervals — 6×400 m with equal rest',
      'Long run — add 10% each week',
      'Post-run: calves + hip flexor stretch',
    ],
    weekly: '3–4 runs: easy, intervals, easy, long. Never race the easy days.',
  },
};

/** Extra guidance keyed by skill level, appended under the plan. */
export const LEVEL_TIPS: Record<string, string> = {
  Beginner: 'Keep intensity low enough to finish every set with good form — consistency beats volume for the first 8 weeks.',
  Intermediate: 'Add one measurable target per session (time, count or weight) and log it so progress is visible.',
  Advanced: 'Periodize: push 3 weeks, deload 1. Prioritize sleep and mobility — recovery is your limiting factor now.',
};
