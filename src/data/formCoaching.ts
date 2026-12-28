import { MuscleCategory } from '../types';
import { ASSETS } from './catalog';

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
  previewImage: string;
  isSplitDemo?: boolean;
  startLabel?: string;
  endLabel?: string;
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
    previewImage: ASSETS.formPushups,
    isSplitDemo: true,
    startLabel: 'Start: High Plank',
    endLabel: 'End: Bottom Hover',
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
    previewImage: ASSETS.formHipHinge,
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
    previewImage: ASSETS.formPullups,
    isSplitDemo: true,
    startLabel: 'Start: Full Reach',
    endLabel: 'End: Pulled Down',
  },
  'Weighted Pull-Ups': {
    movementPattern: 'Vertical Bodyweight Pull',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Top Height',
    primaryWarn: 'Half rep',
    primaryGood: 'Chin over bar',
    secondaryMetricLabel: 'Hip Swing',
    secondaryWarn: 'Kipping',
    secondaryGood: 'Strict dead-hang',
    warnTitle: 'Stop Kipping Reps',
    warnIssue: 'Swinging legs for momentum reduces lat strength gains and stresses shoulder joints.',
    goodTitle: 'Strict Full Pull-Up',
    goodSummary: 'Full dead-hang stretch at bottom, chest tall, and chin clearing the bar at top.',
    steps: [
      'Start from a straight-arm dead hang with shoulders packed gently down.',
      'Drive elbows down beside your ribs and lift your chest toward the bar.',
      'Lower smoothly all the way down without dropping into your shoulders.',
    ],
    cadenceCues: ['Pull chin over bar', 'Pause at top', 'Lower to hang'],
    previewImage: ASSETS.formPullups,
    isSplitDemo: true,
    startLabel: 'Start: Dead Hang',
    endLabel: 'End: Chin Over Bar',
  },
  'Lunges (Forward / Reverse)': {
    movementPattern: 'Unilateral Leg Split',
    targetTempo: '2-1-1 s',
    primaryMetricLabel: 'Front Knee',
    primaryWarn: 'Caving inward',
    primaryGood: '90° Over Mid-Foot',
    secondaryMetricLabel: 'Torso',
    secondaryWarn: 'Leaning forward',
    secondaryGood: 'Tall & Upright',
    warnTitle: 'Keep Front Knee Aligned',
    warnIssue: 'Front knee is drifting inward or torso is collapsing forward onto the lead thigh.',
    goodTitle: 'Balanced 90° Lunge',
    goodSummary: 'Upright torso, hips level, front knee stacked cleanly, and back knee hovering off floor.',
    steps: [
      'Step smoothly into a stance where both knees bend cleanly near 90°.',
      'Keep chest proud and ribs stacked directly over your hips.',
      'Drive firmly through the full front foot to return to standing.',
    ],
    cadenceCues: ['Step and lower', 'Hover back knee', 'Drive back tall'],
    previewImage: ASSETS.formLunges,
    isSplitDemo: true,
    startLabel: 'Start: Standing Tall',
    endLabel: 'End: 90° Lunge',
  },
  'Bulgarian Split Squats': {
    movementPattern: 'Rear-Foot Elevated Lunge',
    targetTempo: '3-1-1 s',
    primaryMetricLabel: 'Front Knee',
    primaryWarn: 'Valgus cave',
    primaryGood: 'Stacked straight',
    secondaryMetricLabel: 'Hip Balance',
    secondaryWarn: 'Twisting',
    secondaryGood: 'Square forward',
    warnTitle: 'Square Your Hips',
    warnIssue: 'Hips are rotating open instead of descending smoothly toward the floor.',
    goodTitle: 'Stable Split Squat',
    goodSummary: 'Front foot planted firm, controlled descent, and hips level throughout.',
    steps: [
      'Keep 80–90% of load on your front flat foot and brace your core.',
      'Lower hips straight down and slightly back until back knee nears floor.',
      'Press smoothly up through mid-foot without locking knee aggressively.',
    ],
    cadenceCues: ['Lower straight down', 'Brief pause', 'Drive front leg'],
    previewImage: ASSETS.formLunges,
    isSplitDemo: true,
    startLabel: 'Start: Set Stance',
    endLabel: 'End: Deep Split',
  },
  'Forearm Plank': {
    movementPattern: 'Isometric Core Brace',
    targetTempo: 'Steady Hold',
    primaryMetricLabel: 'Hip Line',
    primaryWarn: 'Sagging / Piking',
    primaryGood: 'Straight Neutral',
    secondaryMetricLabel: 'Shoulders',
    secondaryWarn: 'Behind elbows',
    secondaryGood: 'Stacked 90°',
    warnTitle: 'Level Your Hips',
    warnIssue: 'Hips are sagging toward the mat or lifting too high, taking tension off your abs.',
    goodTitle: 'Locked Plank Line',
    goodSummary: 'Elbows under shoulders, glutes squeezed, breathing steady with rigid torso.',
    steps: [
      'Stack elbows directly beneath shoulders with forearms flat and parallel.',
      'Tuck tailbone lightly, squeeze glutes and quads to flatten lower back.',
      'Keep gaze slightly ahead of hands and breathe evenly through the nose.',
    ],
    cadenceCues: ['Brace abs tight', 'Hold level hips', 'Steady slow breath'],
    previewImage: ASSETS.formPlank,
    isSplitDemo: false,
  },
  'Bodyweight Crunches': {
    movementPattern: 'Spinal Flexion (Core)',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Neck Strain',
    primaryWarn: 'Pulling head',
    primaryGood: 'Chin relaxed',
    secondaryMetricLabel: 'Range',
    secondaryWarn: 'Momentum swing',
    secondaryGood: 'Controlled curl',
    warnTitle: 'Relax Your Neck',
    warnIssue: 'Hands are yanking your head forward instead of curling ribs toward your pelvis.',
    goodTitle: 'Crisp Ab Contraction',
    goodSummary: 'Lower back glued gently to mat, shoulder blades lifting cleanly off the floor.',
    steps: [
      'Rest fingertips lightly behind ears without interlocking or pulling.',
      'Exhale as you curl shoulder blades upward by shortening abs.',
      'Lower back smoothly under control before initiating the next rep.',
    ],
    cadenceCues: ['Exhale, curl up', 'Squeeze abs peak', 'Lower slow: 2, 1'],
    previewImage: ASSETS.formCrunches,
    isSplitDemo: true,
    startLabel: 'Start: Flat on Mat',
    endLabel: 'End: Blades Lifted',
  },
  'Jumping Jacks': {
    movementPattern: 'Full-Body Cardio',
    targetTempo: 'Rhythmic Pace',
    primaryMetricLabel: 'Landing',
    primaryWarn: 'Flat / Heavy',
    primaryGood: 'Soft mid-foot',
    secondaryMetricLabel: 'Arm Path',
    secondaryWarn: 'Partial swing',
    secondaryGood: 'Full overhead arc',
    warnTitle: 'Land Softly',
    warnIssue: 'Heavy heel landings add avoidable impact to ankles, knees, and shins.',
    goodTitle: 'Rhythmic Full Jacks',
    goodSummary: 'Crisp wide jump out, full overhead sweep, and light quiet foot strikes.',
    steps: [
      'Start standing tall with feet together and arms resting at your sides.',
      'Hop feet wider than shoulders while sweeping straight arms overhead.',
      'Land softly on balls of feet and return smoothly to start.',
    ],
    cadenceCues: ['Jump open wide', 'Arms overhead', 'Return soft & quick'],
    previewImage: ASSETS.formJumpingJacks,
    isSplitDemo: true,
    startLabel: 'Start: Closed Stance',
    endLabel: 'End: Open Overhead',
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
    previewImage: ASSETS.formLateralRaises,
    isSplitDemo: true,
    startLabel: 'Start: Arms Down',
    endLabel: 'End: Shoulder Height',
  },
  'Cable Face Pulls': {
    movementPattern: 'Rear-Delt External Rotation',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Elbow Height',
    primaryWarn: 'Dropping low',
    primaryGood: 'High & Wide',
    secondaryMetricLabel: 'Shoulder Rotation',
    secondaryWarn: 'Internal hunch',
    secondaryGood: 'External Squeeze',
    warnTitle: 'Keep Elbows High',
    warnIssue: 'Elbows are dropping downward and shoulders are rolling forward instead of rotating back.',
    goodTitle: 'Rear-Delt & Posture Lock',
    goodSummary: 'Rope pulled beside ears with forearms vertical and shoulder blades squeezed tight.',
    steps: [
      'Hold cable rope at chest-to-face height and step back for light tension.',
      'Pull rope ends toward your ears while rotating thumbs gently backward.',
      'Pause 1 second at peak squeeze before returning smoothly forward.',
    ],
    cadenceCues: ['Pull beside ears', 'Squeeze rear delts', 'Control forward'],
    previewImage: ASSETS.formFacePulls,
    isSplitDemo: true,
    startLabel: 'Start: Arms Extended',
    endLabel: 'End: Pull to Ears',
  },
  'Superman Back Extensions': {
    movementPattern: 'Posterior Chain Extension',
    targetTempo: '2-2-2 s',
    primaryMetricLabel: 'Neck Position',
    primaryWarn: 'Cranking head up',
    primaryGood: 'Neutral Gaze',
    secondaryMetricLabel: 'Lift Height',
    secondaryWarn: 'Over-arching',
    secondaryGood: 'Controlled Squeeze',
    warnTitle: 'Keep Spine Neutral',
    warnIssue: 'Jerking the head and chest too high strains the lower back instead of bracing evenly.',
    goodTitle: 'Balanced Back Extension',
    goodSummary: 'Smooth lift of chest, straight arms, and thighs with neck long and glutes engaged.',
    steps: [
      'Lie face down with arms extended overhead and eyes gazing at the mat.',
      'Exhale gently as you lift chest, hands, and legs a few inches off the floor.',
      'Hold 2 seconds squeezing glutes and back, then lower softly down.',
    ],
    cadenceCues: ['Lift smoothly up', 'Hold 2 seconds', 'Lower flat gently'],
    previewImage: ASSETS.formBackExtension,
    isSplitDemo: true,
    startLabel: 'Start: Flat Prone',
    endLabel: 'End: Lifted Squeeze',
  },
  'Bicycle Crunches': {
    movementPattern: 'Rotational Core Control',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Torso Twist',
    primaryWarn: 'Pulling elbow only',
    primaryGood: 'Full Shoulder Rotate',
    secondaryMetricLabel: 'Lower Back',
    secondaryWarn: 'Arching off mat',
    secondaryGood: 'Anchored Flat',
    warnTitle: 'Rotate From Your Ribs',
    warnIssue: 'Tugging the neck or rushing legs turns bicycle crunches into momentum instead of oblique work.',
    goodTitle: 'Crisp Alternating Twist',
    goodSummary: 'Lower back anchored, extended leg hovering steady, shoulder rotating smoothly across.',
    steps: [
      'Keep fingertips lightly beside ears and anchor lower back to the mat.',
      'Twist opposite shoulder toward the bent knee while straightening the other leg.',
      'Pause briefly on each side before switching cleanly under control.',
    ],
    cadenceCues: ['Twist right side', 'Hold brief squeeze', 'Switch left side'],
    previewImage: ASSETS.formBicycleCrunches,
    isSplitDemo: true,
    startLabel: 'Side A: Right to Left',
    endLabel: 'Side B: Left to Right',
  },
  'Reverse Grip Curls': {
    movementPattern: 'Pronated Elbow Flexion',
    targetTempo: '2-1-2 s',
    primaryMetricLabel: 'Wrist Line',
    primaryWarn: 'Curling / Bent',
    primaryGood: 'Straight & Locked',
    secondaryMetricLabel: 'Elbow Drift',
    secondaryWarn: 'Swinging forward',
    secondaryGood: 'Pinned at Ribs',
    warnTitle: 'Lock Wrists Straight',
    warnIssue: 'Wrists are bending backward or elbows are drifting forward, reducing forearm and bicep tension.',
    goodTitle: 'Strict Overhand Curl',
    goodSummary: 'Palms facing down, upper arms quiet at ribs, controlled full-range lowering.',
    steps: [
      'Grip dumbbells overhand (palms facing thighs) with wrists straight.',
      'Keep elbows pinned lightly by your sides as you curl to chest height.',
      'Lower slowly for 2 full seconds while maintaining overhand alignment.',
    ],
    cadenceCues: ['Curl overhand up', 'Hold wrist straight', 'Lower slow: 2, 1'],
    previewImage: ASSETS.formReverseCurl,
    isSplitDemo: true,
    startLabel: 'Start: Overhand Hang',
    endLabel: 'End: Top Curl',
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

interface ResolvedImageInfo {
  previewImage: string;
  isSplitDemo: boolean;
  startLabel?: string;
  endLabel?: string;
}

/**
 * Resolves a dedicated demonstration image for every exercise.
 * IMPORTANT: The Squat image is ONLY returned for genuine squat exercises
 * and is never used as a fallback for any other workout.
 */
function resolveExerciseImage(
  name: string,
  category: MuscleCategory | 'Custom'
): ResolvedImageInfo {
  const lower = name.toLowerCase();

  // Exercise-specific matches first (highest precision)
  if (/push-?up|pushup/.test(lower)) {
    return {
      previewImage: ASSETS.formPushups,
      isSplitDemo: true,
      startLabel: 'Start: High Plank',
      endLabel: 'End: Bottom Hover',
    };
  }
  if (/lunge|split squat/.test(lower)) {
    return {
      previewImage: ASSETS.formLunges,
      isSplitDemo: true,
      startLabel: 'Start: Standing Tall',
      endLabel: 'End: 90° Lunge',
    };
  }
  if (/deadlift|rdl|hinge|hip thrust|good morning/.test(lower)) {
    return { previewImage: ASSETS.formHipHinge, isSplitDemo: false };
  }
  if (/pull-?up|pullup|chin-?up|lat pulldown/.test(lower)) {
    return {
      previewImage: ASSETS.formPullups,
      isSplitDemo: true,
      startLabel: 'Start: Dead Hang',
      endLabel: 'End: Chin Over Bar',
    };
  }
  if (/plank|hollow hold/.test(lower)) {
    return { previewImage: ASSETS.formPlank, isSplitDemo: false };
  }
  if (/bicycle/.test(lower)) {
    return {
      previewImage: ASSETS.formBicycleCrunches,
      isSplitDemo: true,
      startLabel: 'Side A: Right to Left',
      endLabel: 'Side B: Left to Right',
    };
  }
  if (/back extension|superman|hyperextension|backward extension/.test(lower)) {
    return {
      previewImage: ASSETS.formBackExtension,
      isSplitDemo: true,
      startLabel: 'Start: Flat Prone',
      endLabel: 'End: Lifted Squeeze',
    };
  }
  if (/lateral raise/.test(lower)) {
    return {
      previewImage: ASSETS.formLateralRaises,
      isSplitDemo: true,
      startLabel: 'Start: Arms Down',
      endLabel: 'End: Shoulder Height',
    };
  }
  if (/face pull/.test(lower)) {
    return {
      previewImage: ASSETS.formFacePulls,
      isSplitDemo: true,
      startLabel: 'Start: Arms Extended',
      endLabel: 'End: Pull to Ears',
    };
  }
  if (/reverse curl|backward curl|reverse grip/.test(lower)) {
    return {
      previewImage: ASSETS.formReverseCurl,
      isSplitDemo: true,
      startLabel: 'Start: Overhand Hang',
      endLabel: 'End: Top Curl',
    };
  }
  if (/crunch|sit-?up|ab roll|russian twist/.test(lower)) {
    return {
      previewImage: ASSETS.formCrunches,
      isSplitDemo: true,
      startLabel: 'Start: Flat on Mat',
      endLabel: 'End: Blades Lifted',
    };
  }
  if (/jumping jack|burpee|high knee|star jump|mountain climber/.test(lower)) {
    return {
      previewImage: ASSETS.formJumpingJacks,
      isSplitDemo: true,
      startLabel: 'Start: Closed Stance',
      endLabel: 'End: Open Overhead',
    };
  }
  if (/squat/.test(lower)) {
    return { previewImage: ASSETS.aiTrainerSquat, isSplitDemo: false };
  }
  if (/bench|floor press|chest|fly|pec|dip/.test(lower)) {
    return { previewImage: ASSETS.formChestPress, isSplitDemo: false };
  }
  if (/row/.test(lower)) {
    return { previewImage: ASSETS.formBackRow, isSplitDemo: false };
  }
  if (/shoulder|overhead|military|arnold|delt/.test(lower)) {
    return { previewImage: ASSETS.formShoulderPress, isSplitDemo: false };
  }
  if (/bicep|curl|hammer|preacher/.test(lower)) {
    return { previewImage: ASSETS.formBicepCurl, isSplitDemo: false };
  }
  if (/tricep|pushdown|skull|extension/.test(lower)) {
    return { previewImage: ASSETS.formTricepPushdown, isSplitDemo: false };
  }

  // Category fallbacks (NEVER returns the Squat image!)
  switch (category) {
    case 'Chest':
      return { previewImage: ASSETS.formChestPress, isSplitDemo: false };
    case 'Back':
      return { previewImage: ASSETS.formBackRow, isSplitDemo: false };
    case 'Shoulders':
      return { previewImage: ASSETS.formShoulderPress, isSplitDemo: false };
    case 'Biceps':
      return { previewImage: ASSETS.formBicepCurl, isSplitDemo: false };
    case 'Triceps':
      return { previewImage: ASSETS.formTricepPushdown, isSplitDemo: false };
    case 'Core':
      return { previewImage: ASSETS.formPlank, isSplitDemo: false };
    case 'Cardio':
      return {
        previewImage: ASSETS.formJumpingJacks,
        isSplitDemo: true,
        startLabel: 'Start: Closed Stance',
        endLabel: 'End: Open Overhead',
      };
    case 'Legs':
      return {
        previewImage: ASSETS.formLunges,
        isSplitDemo: true,
        startLabel: 'Start: Standing Tall',
        endLabel: 'End: 90° Lunge',
      };
    default:
      return { previewImage: ASSETS.heroAthleteCable, isSplitDemo: false };
  }
}

function getCategoryDefaults(category: MuscleCategory | 'Custom'): Omit<FormCoachingProfile, 'exerciseName' | 'category' | 'equipment' | 'setsReps' | 'useSquatDemoOverlay' | 'previewImage' | 'isSplitDemo' | 'startLabel' | 'endLabel'> {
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
    case 'Core':
      return {
        movementPattern: 'Core Stability',
        targetTempo: 'Controlled Hold',
        primaryMetricLabel: 'Spine Brace',
        primaryWarn: 'Arching back',
        primaryGood: 'Neutral brace',
        secondaryMetricLabel: 'Breathing',
        secondaryWarn: 'Breath held',
        secondaryGood: 'Steady rhythm',
        warnTitle: 'Brace Your Core',
        warnIssue: 'Lower back is losing neutral alignment during the core movement.',
        goodTitle: 'Tight Core Control',
        goodSummary: 'Ribs tucked, pelvis stable, and smooth breathing with zero neck strain.',
        steps: [
          'Gently tuck pelvis and press lower back toward neutral alignment.',
          'Exhale smoothly during the effort phase rather than holding breath.',
          'Keep movements deliberate without swinging legs or pulling neck.',
        ],
        cadenceCues: ['Brace core tight', 'Pause contraction', 'Controlled reset'],
      };
    case 'Cardio':
      return {
        movementPattern: 'Conditioning',
        targetTempo: 'Rhythmic Pace',
        primaryMetricLabel: 'Foot Strike',
        primaryWarn: 'Heavy impact',
        primaryGood: 'Light & soft',
        secondaryMetricLabel: 'Posture',
        secondaryWarn: 'Slouching',
        secondaryGood: 'Tall & braced',
        warnTitle: 'Stay Light on Feet',
        warnIssue: 'Flat heavy landings and slouched shoulders slow rhythm and increase fatigue.',
        goodTitle: 'Smooth Cardio Rhythm',
        goodSummary: 'Soft mid-foot landings, relaxed shoulders, and steady breathing pace.',
        steps: [
          'Keep chest lifted and core lightly braced through every rep.',
          'Land softly on the balls of your feet to absorb impact.',
          'Maintain a sustainable pace with steady inhales and exhales.',
        ],
        cadenceCues: ['Light quick rep', 'Breathe steady', 'Stay tall'],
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
  const resolvedImg = resolveExerciseImage(name, category);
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
    previewImage: specific?.previewImage || resolvedImg.previewImage,
    isSplitDemo: specific?.isSplitDemo ?? resolvedImg.isSplitDemo,
    startLabel: specific?.startLabel || resolvedImg.startLabel,
    endLabel: specific?.endLabel || resolvedImg.endLabel,
  };
}

export function inferCategoryFromName(name: string): MuscleCategory | 'Custom' {
  const lower = name.toLowerCase();
  if (/plank|crunch|sit-?up|hollow|ab |core|russian twist/.test(lower)) return 'Core';
  if (/jumping jack|burpee|high knee|star jump|mountain climber|cardio/.test(lower)) return 'Cardio';
  if (/squat|lunge|leg|calf|rdl|deadlift|glute|hip thrust|hamstring|quad/.test(lower)) return 'Legs';
  if (/bench|push-?up|pushup|chest|fly|pec|dip/.test(lower)) return 'Chest';
  if (/row|pull-?up|pullup|lat|back|chin-?up|face pull/.test(lower)) return 'Back';
  if (/shoulder|press|delt|raise|shrug|arnold|military/.test(lower)) return 'Shoulders';
  if (/bicep|curl|hammer|preacher/.test(lower)) return 'Biceps';
  if (/tricep|pushdown|skull|extension/.test(lower)) return 'Triceps';
  return 'Custom';
}
