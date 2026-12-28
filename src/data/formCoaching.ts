import { MuscleCategory } from '../types';

export interface FormCoachingProfile {
  exerciseName: string;
  category: MuscleCategory | 'Custom';
  movementPattern: string;
  equipment: string;
  setsReps: string;
  targetTempo: string;
  primaryMetricLabel: string;
  primaryWarn: string;
  primaryGood: string;
  secondaryMetricLabel: string;
  secondaryWarn: string;
  secondaryGood: string;
  warnTitle: string;
  warnIssue: string;
  goodTitle: string;
  goodSummary: string;
  steps: string[];
  cadenceCues: [string, string, string];
  useSquatDemoOverlay: boolean;
}

const SPECIFIC_COACHING: Record<string, Partial<FormCoachingProfile>> = {
  'Barbell Back Squat': {
    movementPattern: 'Knee-Dominant Squat',
    targetTempo: '3-1-1 s',
    primaryMetricLabel: 'Knee Angle',
    primaryWarn: '92°',
    primaryGood: '88°',
    secondaryMetricLabel: 'Torso Lean',
    secondaryWarn: '42° (Forward)',
    secondaryGood: '56° (Optimal)',
    warnTitle: 'Fix Forward Lean',
    warnIssue: 'Torso is pitching forward past 45°, shifting stress onto your lower back instead of quads and glutes.',
    goodTitle: 'Depth & Brace Locked',
    goodSummary: 'Spine neutral, knees tracking cleanly over toes, and balanced mid-foot pressure through parallel depth.',
    steps: [
      'Lift your chest and take a deep 360° core brace before descending.',
      'Keep weight centered evenly across mid-foot and heel.',
      'Track knees outward in line with toes and drive hips smoothly up.',
    ],
    cadenceCues: ['Control down: 3, 2, 1', 'Hold depth', 'Drive straight up'],
    useSquatDemoOverlay: true,
  },
  'Goblet Squats': {
    movementPattern: 'Front-Loaded Squat',
    targetTempo: '3-1-1 s',
    primaryMetricLabel: 'Torso Angle',
    primaryWarn: '48° (Leaning)',
    primaryGood: '68° (Upright)',
    secondaryMetricLabel: 'Hip Depth',
    secondaryWarn: 'Above parallel',
    secondaryGood: 'Parallel+',
    warnTitle: 'Keep Chest Tall',
    warnIssue: 'Elbows are dropping low, pulling the weight forward away from your center of mass.',
    goodTitle: 'Upright Goblet Form',
    goodSummary: 'Weight held tight against sternum with elbows inside knees at the bottom.',
    steps: [
      'Pin elbows snug under the dumbbell or kettlebell.',
      'Sit hips straight down between your heels with a tall chest.',
      'Drive through full foot without letting knees cave inward.',
    ],
    cadenceCues: ['Sit tall: 3, 2, 1', 'Pause at bottom', 'Stand strong'],
    useSquatDemoOverlay: true,
  },
  'Bodyweight Box Squats': {
    movementPattern: 'Box Squat',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Knee Track',
    primaryWarn: 'Inward cave',
    primaryGood: 'Aligned',
    secondaryMetricLabel: 'Control',
    secondaryWarn: 'Plopping down',
    secondaryGood: 'Soft touch',
    warnTitle: 'Control the Descent',
    warnIssue: 'You are dropping rapidly onto the bench instead of maintaining muscular tension.',
    goodTitle: 'Controlled Box Touch',
    goodSummary: 'Smooth hip-back hinge with soft contact and crisp vertical stand-up.',
    steps: [
      'Push hips slightly back as you bend knees.',
      'Lightly tap the bench or box without relaxing your core.',
      'Drive knees outward and squeeze glutes at lockout.',
    ],
    cadenceCues: ['Hips back slowly', 'Soft tap', 'Press up'],
    useSquatDemoOverlay: true,
  },
  'Push-Ups (Standard / Knee)': {
    movementPattern: 'Horizontal Push',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Elbow Flare',
    primaryWarn: '72° (Wide)',
    primaryGood: '45° (Tucked)',
    secondaryMetricLabel: 'Hip Line',
    secondaryWarn: '18° sag',
    secondaryGood: '178° neutral',
    warnTitle: 'Keep Hips Level',
    warnIssue: 'Lower back is sagging toward the floor and elbows are flaring too wide.',
    goodTitle: 'Rigid Plank Line',
    goodSummary: 'Glutes squeezed, core tight, and elbows tracking cleanly at 45°.',
    steps: [
      'Tuck elbows inward into an arrow shape rather than a wide T.',
      'Squeeze glutes and quads to maintain a straight head-to-heel line.',
      'Lower chest close to the floor before pressing smoothly up.',
    ],
    cadenceCues: ['Lower chest: 2, 1', 'Hover bottom', 'Press straight up'],
  },
  'Barbell Bench Press': {
    movementPattern: 'Horizontal Barbell Push',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Bar Path',
    primaryWarn: 'Drifting high',
    primaryGood: 'Mid-chest arc',
    secondaryMetricLabel: 'Scapula',
    secondaryWarn: 'Protracted',
    secondaryGood: 'Retracted',
    warnTitle: 'Pin Shoulder Blades',
    warnIssue: 'Shoulders are rolling forward at the top, reducing chest leverage and stressing front delts.',
    goodTitle: 'Solid Pressing Base',
    goodSummary: 'Feet planted, upper back tight, and controlled bar touch across lower chest.',
    steps: [
      'Squeeze shoulder blades down and back against the bench before unracking.',
      'Lower bar under control to mid/lower sternum with stacked wrists.',
      'Drive feet into the floor and press bar slightly back toward shoulders.',
    ],
    cadenceCues: ['Lower to chest', 'Brief pause', 'Drive bar up'],
  },
  'Romanian Deadlift (RDL)': {
    movementPattern: 'Hip Hinge',
    targetTempo: '3-1-1 s',
    primaryMetricLabel: 'Spine Angle',
    primaryWarn: 'Rounding',
    primaryGood: 'Neutral brace',
    secondaryMetricLabel: 'Bar Distance',
    secondaryWarn: 'Away from legs',
    secondaryGood: 'Brushing thighs',
    warnTitle: 'Brace Lumbar Spine',
    warnIssue: 'Lower back is rounding as the weight drifts forward away from your shins.',
    goodTitle: 'Crisp Hip Hinge',
    goodSummary: 'Hips pushing straight back, lats tight, and deep hamstring stretch with flat spine.',
    steps: [
      'Keep a soft fixed bend in knees and slide hips straight backward.',
      'Engage lats to keep weight grazing close along your thighs.',
      'Stop once hips stop moving back, then squeeze glutes to stand tall.',
    ],
    cadenceCues: ['Hinge hips back', 'Feel stretch', 'Drive hips forward'],
  },
  'Barbell Bent-Over Row': {
    movementPattern: 'Horizontal Pull',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Torso Angle',
    primaryWarn: 'Rising up',
    primaryGood: '45° Locked',
    secondaryMetricLabel: 'Pull Path',
    secondaryWarn: 'To chest/neck',
    secondaryGood: 'To lower ribs',
    warnTitle: 'Eliminate Torso Swing',
    warnIssue: 'Torso is jerking upright using lower-back momentum instead of mid-back muscles.',
    goodTitle: 'Strict Lat Row',
    goodSummary: 'Fixed 45° hinge, braced core, elbows pulling cleanly into pockets.',
    steps: [
      'Hinge at 45° with flat back and brace abs before each rep.',
      'Pull elbows smoothly toward your hips rather than flaring shoulders.',
      'Pause briefly at top squeeze and lower under full control.',
    ],
    cadenceCues: ['Pull to ribs', 'Squeeze back', 'Control lower'],
  },
  'Lat Pulldown': {
    movementPattern: 'Vertical Pull',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Lean Back',
    primaryWarn: 'Excessive sway',
    primaryGood: '15° Slight lean',
    secondaryMetricLabel: 'Shoulders',
    secondaryWarn: 'Shrugged up',
    secondaryGood: 'Depressed',
    warnTitle: 'Stop Swinging Back',
    warnIssue: 'Leaning too far back turns the pulldown into momentum rather than lat isolation.',
    goodTitle: 'Clean Vertical Pull',
    goodSummary: 'Chest lifted, shoulders down, driving elbows cleanly down toward hips.',
    steps: [
      'Start every rep by pulling shoulders down away from your ears.',
      'Lead with elbows toward the floor until bar reaches upper chest.',
      'Resist the bar upward for a full 2-second stretch.',
    ],
    cadenceCues: ['Drive elbows down', 'Hold chest', 'Slow stretch up'],
  },
  'Standing Barbell Military Press': {
    movementPattern: 'Vertical Push',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Lower Back',
    primaryWarn: 'Over-arched',
    primaryGood: 'Ribs stacked',
    secondaryMetricLabel: 'Lockout',
    secondaryWarn: 'Bar forward',
    secondaryGood: 'Over mid-foot',
    warnTitle: 'Tuck Your Ribs',
    warnIssue: 'Lower back is arching excessively to compensate for overhead shoulder mobility.',
    goodTitle: 'Stacked Overhead Press',
    goodSummary: 'Glutes squeezed, core braced, bar stacked directly over head and heels.',
    steps: [
      'Squeeze glutes and brace abs before pressing the bar off shoulders.',
      'Keep chin tucked as bar clears face, then move head gently through.',
      'Stack bar directly over shoulders, hips, and mid-foot at lockout.',
    ],
    cadenceCues: ['Brace and press', 'Lock overhead', 'Lower to collarbone'],
  },
  'Lateral Raises': {
    movementPattern: 'Shoulder Isolation',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Trap Shrug',
    primaryWarn: 'Neck elevated',
    primaryGood: 'Shoulders low',
    secondaryMetricLabel: 'Arm Plane',
    secondaryWarn: 'Swinging torso',
    secondaryGood: '30° Scapular',
    warnTitle: 'Relax Upper Traps',
    warnIssue: 'Shrugging your shoulders up shifts work off the side delts onto your neck.',
    goodTitle: 'Pure Side-Delt Tension',
    goodSummary: 'Smooth sweep outward slightly ahead of torso with zero hip swing.',
    steps: [
      'Raise weights slightly forward of your hips (~30° angle).',
      'Lead with elbows and stop cleanly at shoulder height.',
      'Lower slowly while maintaining gentle shoulder tension.',
    ],
    cadenceCues: ['Sweep out slowly', 'Pause shoulder height', 'Control down'],
  },
  'Dumbbell Bicep Curls': {
    movementPattern: 'Elbow Flexion',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Elbow Drift',
    primaryWarn: 'Swinging forward',
    primaryGood: 'Pinned at ribs',
    secondaryMetricLabel: 'Back Sway',
    secondaryWarn: 'Using hips',
    secondaryGood: 'Strict upright',
    warnTitle: 'Stop Swinging Weight',
    warnIssue: 'Shoulders and hips are rocking backward to heave the dumbbells up.',
    goodTitle: 'Strict Bicep Isolation',
    goodSummary: 'Upper arms pinned quietly by sides with full extension at bottom.',
    steps: [
      'Pin elbows lightly beside your ribcage throughout the curl.',
      'Curl smoothly without letting wrists collapse backward.',
      'Lower all the way down over a controlled 2-second count.',
    ],
    cadenceCues: ['Curl smoothly up', 'Squeeze peak', 'Lower slow: 2, 1'],
  },
  'Tricep Rope Pushdown': {
    movementPattern: 'Elbow Extension',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Shoulder Move',
    primaryWarn: 'Pressing down',
    primaryGood: 'Locked elbows',
    secondaryMetricLabel: 'Lockout',
    secondaryWarn: 'Partial range',
    secondaryGood: 'Full flare',
    warnTitle: 'Lock Elbows at Sides',
    warnIssue: 'Elbows are drifting forward and upward during the negative, stealing triceps load.',
    goodTitle: 'Peak Tricep Lockout',
    goodSummary: 'Fixed elbow hinge with crisp rope separation at full bottom extension.',
    steps: [
      'Keep upper arms completely still against your torso.',
      'Drive hands downward and slightly outward to fully straighten arms.',
      'Control cable up only until forearms break slightly above 90°.',
    ],
    cadenceCues: ['Extend straight down', 'Flare and squeeze', 'Slow return'],
  },
};

function getCategoryDefaults(category: MuscleCategory | 'Custom'): Omit<FormCoachingProfile, 'exerciseName' | 'category' | 'equipment' | 'setsReps' | 'useSquatDemoOverlay'> {
  switch (category) {
    case 'Chest':
      return {
        movementPattern: 'Horizontal Push',
        targetTempo: '2-1-1 s',
        primaryMetricLabel: 'Shoulder Blades',
        primaryWarn: 'Loose/Rolled',
        primaryGood: 'Pinned Back',
        secondaryMetricLabel: 'Elbow Angle',
        secondaryWarn: '80° (Wide)',
        secondaryGood: '45°–60°',
        warnTitle: 'Protect Your Shoulders',
        warnIssue: 'Elbows are flaring too wide and shoulder blades are losing tension at the bottom.',
        goodTitle: 'Strong Chest Drive',
        goodSummary: 'Stable upper back, controlled lowering phase, and clean pressing line.',
        steps: [
          'Pull shoulder blades down and back to build a stable base.',
          'Keep elbows slightly tucked below shoulder height during descent.',
          'Press smoothly without bouncing or rushing the bottom.',
        ],
        cadenceCues: ['Control down: 2, 1', 'Pause gently', 'Press strong'],
      };
    case 'Back':
      return {
        movementPattern: 'Pulling Pattern',
        targetTempo: '2-1-2 s',
        primaryMetricLabel: 'Torso Stability',
        primaryWarn: 'Swinging',
        primaryGood: 'Braced',
        secondaryMetricLabel: 'Shoulder Drop',
        secondaryWarn: 'Shrugged',
        secondaryGood: 'Packed Down',
        warnTitle: 'Lead With Your Elbows',
        warnIssue: 'Pulling with momentum and shrugging shoulders reduces mid-back and lat engagement.',
        goodTitle: 'Clean Back Squeeze',
        goodSummary: 'Controlled pull driving elbows past ribs with a steady 1-second peak hold.',
        steps: [
          'Keep chest lifted and core braced before initiating each rep.',
          'Think about pulling your elbows back, not just your hands.',
          'Control the return stretch slowly to maximize muscle tension.',
        ],
        cadenceCues: ['Pull elbows back', 'Squeeze 1 second', 'Slow release'],
      };
    case 'Shoulders':
      return {
        movementPattern: 'Overhead / Deltoid',
        targetTempo: '2-1-2 s',
        primaryMetricLabel: 'Rib Position',
        primaryWarn: 'Flared / Arch',
        primaryGood: 'Braced Flat',
        secondaryMetricLabel: 'Trap Tension',
        secondaryWarn: 'Elevated',
        secondaryGood: 'Relaxed',
        warnTitle: 'Control Overhead Path',
        warnIssue: 'Excessive lower-back arch or trap shrugging is taking tension off the deltoids.',
        goodTitle: 'Balanced Delt Control',
        goodSummary: 'Smooth joint tracking with tight core bracing and zero body swing.',
        steps: [
          'Keep ribs stacked over hips and squeeze glutes lightly.',
          'Keep neck relaxed and avoid shrugging ears toward shoulders.',
          'Move slowly through the lowering phase with steady tempo.',
        ],
        cadenceCues: ['Lift under control', 'Hold top', 'Lower smoothly'],
      };
    case 'Biceps':
      return {
        movementPattern: 'Elbow Flexion',
        targetTempo: '2-1-2 s',
        primaryMetricLabel: 'Elbow Position',
        primaryWarn: 'Drifting',
        primaryGood: 'Pinned',
        secondaryMetricLabel: 'Torso Sway',
        secondaryWarn: 'Rocking',
        secondaryGood: 'Still',
        warnTitle: 'Eliminate Momentum',
        warnIssue: 'Body swing is helping lift the weight instead of isolating the biceps.',
        goodTitle: 'Strict Arm Curl',
        goodSummary: 'Stationary elbows, neutral wrists, and controlled full-range lowering.',
        steps: [
          'Stand tall and pin upper arms quietly beside your ribs.',
          'Keep wrists straight and squeeze biceps hard at the top.',
          'Lower slowly until arms nearly straighten before next rep.',
        ],
        cadenceCues: ['Curl smooth', 'Squeeze biceps', 'Lower slow'],
      };
    case 'Triceps':
      return {
        movementPattern: 'Elbow Extension',
        targetTempo: '2-1-2 s',
        primaryMetricLabel: 'Upper Arm',
        primaryWarn: 'Moving',
        primaryGood: 'Fixed',
        secondaryMetricLabel: 'Lockout',
        secondaryWarn: 'Incomplete',
        secondaryGood: 'Full Extension',
        warnTitle: 'Keep Elbows Stationary',
        warnIssue: 'Upper arms are shifting forward and back, sharing work with shoulders and chest.',
        goodTitle: 'Crisp Tricep Extension',
        goodSummary: 'Pure elbow hinge hitting full squeeze at lockout under steady control.',
        steps: [
          'Keep shoulders locked down and elbows tucked close.',
          'Straighten arms cleanly at the bottom without slamming joints.',
          'Control the return smoothly to maintain continuous tension.',
        ],
        cadenceCues: ['Extend smoothly', 'Pause lockout', 'Slow return'],
      };
    case 'Legs':
      return {
        movementPattern: 'Lower-Body Compound',
        targetTempo: '3-1-1 s',
        primaryMetricLabel: 'Knee Tracking',
        primaryWarn: 'Caving in',
        primaryGood: 'Over toes',
        secondaryMetricLabel: 'Spine Brace',
        secondaryWarn: 'Rounding',
        secondaryGood: 'Neutral',
        warnTitle: 'Stabilize Knees & Core',
        warnIssue: 'Knees are drifting inward or lower back is losing neutral alignment under load.',
        goodTitle: 'Powerful Leg Alignment',
        goodSummary: 'Balanced foot tripod pressure, knees aligned, and braced torso throughout.',
        steps: [
          'Grip floor lightly with toes and spread pressure across full foot.',
          'Keep knees tracking cleanly over your second and third toes.',
          'Brace abs before descending and drive smoothly upward.',
        ],
        cadenceCues: ['Control down: 3, 2, 1', 'Hold strong', 'Drive up'],
      };
    default:
      return {
        movementPattern: 'Custom Movement',
        targetTempo: '2-1-2 s',
        primaryMetricLabel: 'Posture',
        primaryWarn: 'Compensating',
        primaryGood: 'Aligned',
        secondaryMetricLabel: 'Tempo',
        secondaryWarn: 'Rushed',
        secondaryGood: 'Controlled',
        warnTitle: 'Slow Down & Brace',
        warnIssue: 'Speeding through reps increases joint stress and reduces muscle engagement.',
        goodTitle: 'Smooth Controlled Form',
        goodSummary: 'Steady breathing, neutral spine, and deliberate full range of motion.',
        steps: [
          'Brace your core and keep your spine neutral before starting each rep.',
          'Exhale on the effort phase and inhale on the controlled return.',
          'Stop immediately if you notice sharp joint pain, dizziness, or imbalance.',
        ],
        cadenceCues: ['Control phase', 'Brief pause', 'Return steady'],
      };
  }
}

export function buildCoachingProfile(
  name: string,
  category: MuscleCategory | 'Custom',
  equipment = 'Bodyweight / Free Weights',
  setsReps = '3–4 sets × 10–12 reps'
): FormCoachingProfile {
  const defaults = getCategoryDefaults(category);
  const specific = SPECIFIC_COACHING[name];
  return {
    exerciseName: name,
    category,
    equipment,
    setsReps,
    movementPattern: specific?.movementPattern || defaults.movementPattern,
    targetTempo: specific?.targetTempo || defaults.targetTempo,
    primaryMetricLabel: specific?.primaryMetricLabel || defaults.primaryMetricLabel,
    primaryWarn: specific?.primaryWarn || defaults.primaryWarn,
    primaryGood: specific?.primaryGood || defaults.primaryGood,
    secondaryMetricLabel: specific?.secondaryMetricLabel || defaults.secondaryMetricLabel,
    secondaryWarn: specific?.secondaryWarn || defaults.secondaryWarn,
    secondaryGood: specific?.secondaryGood || defaults.secondaryGood,
    warnTitle: specific?.warnTitle || defaults.warnTitle,
    warnIssue: specific?.warnIssue || defaults.warnIssue,
    goodTitle: specific?.goodTitle || defaults.goodTitle,
    goodSummary: specific?.goodSummary || defaults.goodSummary,
    steps: specific?.steps || defaults.steps,
    cadenceCues: specific?.cadenceCues || defaults.cadenceCues,
    useSquatDemoOverlay: Boolean(specific?.useSquatDemoOverlay),
  };
}

export function inferCategoryFromName(name: string): MuscleCategory | 'Custom' {
  const lower = name.toLowerCase();
  if (/squat|lunge|leg|calf|rdl|deadlift|glute|hip thrust|hamstring|quad/.test(lower)) return 'Legs';
  if (/bench|push-?up|pushup|chest|fly|pec|dip/.test(lower)) return 'Chest';
  if (/row|pull-?up|pullup|lat|back|chin-?up|face pull/.test(lower)) return 'Back';
  if (/shoulder|press|delt|raise|shrug|arnold|military/.test(lower)) return 'Shoulders';
  if (/bicep|curl|hammer|preacher/.test(lower)) return 'Biceps';
  if (/tricep|pushdown|skull|extension/.test(lower)) return 'Triceps';
  return 'Custom';
}
