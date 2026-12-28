import {
  ActivityId,
  FoodCatalogItem,
  GoalId,
  ProteinComputation,
  SupplementProduct,
  UserProfile,
  WorkoutExerciseTemplate,
} from '../types';

export const ASSETS = {
  heroAthleteCable: '/src/assets/images/hero_athlete_cable_1798461453091.jpg',
  supplementWhey: '/src/assets/images/supplement_whey_1798461452991.jpg',
  supplementPlant: '/src/assets/images/supplement_plant_1798461453185.jpg',
  supplementCreatine: '/src/assets/images/supplement_creatine_1798461453131.jpg',
  programStrength: '/src/assets/images/program_strength_1798461455111.jpg',
  aiTrainerSquat: '/src/assets/images/ai_trainer_squat_1798461454851.jpg',
  formChestPress: '/src/assets/images/form_chest_press_1798468924012.jpg',
  formBackRow: '/src/assets/images/form_back_row_1798468924184.jpg',
  formShoulderPress: '/src/assets/images/form_shoulder_press_1798468924905.jpg',
  formBicepCurl: '/src/assets/images/form_bicep_curl_1798468926089.jpg',
  formTricepPushdown: '/src/assets/images/form_tricep_pushdown_1798468926028.jpg',
  formHipHinge: '/src/assets/images/form_hip_hinge_1798468926186.jpg',
  formPushups: '/src/assets/images/form_pushups_1798469228919.jpg',
  formLunges: '/src/assets/images/form_lunges_1798469229450.jpg',
  formPlank: '/src/assets/images/form_plank_1798469229039.jpg',
  formPullups: '/src/assets/images/form_pullups_1798469228808.jpg',
  formJumpingJacks: '/src/assets/images/form_jumping_jacks_1798469231909.jpg',
  formCrunches: '/src/assets/images/form_crunches_1798469230780.jpg',
  formBicycleCrunches: '/src/assets/images/form_bicycle_crunches_1798469855937.jpg',
  formBackExtension: '/src/assets/images/form_back_extension_1798469855650.jpg',
  formLateralRaises: '/src/assets/images/form_lateral_raises_1798469857112.jpg',
  formFacePulls: '/src/assets/images/form_face_pulls_1798469857752.jpg',
  formReverseCurl: '/src/assets/images/form_reverse_curl_1798469859539.jpg',
};

export const GOAL_LABELS: Record<GoalId, string> = {
  loss: 'Weight Loss',
  gain: 'Muscle Gain',
  maintain: 'Weight Maintenance',
  fitness: 'General Fitness',
  strength: 'Strength Improvement',
};

const ACTIVITY_MULTIPLIERS: Record<ActivityId, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calculateTargets(params: {
  age?: number;
  gender?: 'male' | 'female' | 'other';
  heightCm?: number;
  weightKg?: number;
  goal: GoalId;
  activity?: ActivityId;
}): ProteinComputation {
  const safeWeight = Math.max(30, Math.min(250, Number(params.weightKg) || 70));
  const safeHeight = Math.max(100, Math.min(240, Number(params.heightCm) || 172));
  const safeAge = Math.max(13, Math.min(95, Number(params.age) || 26));
  const act = params.activity || 'moderate';

  let lowFactor = 1.2;
  let highFactor = 1.6;
  let calOffset = 0;

  switch (params.goal) {
    case 'gain':
      lowFactor = 1.6;
      highFactor = 2.2;
      calOffset = 300;
      break;
    case 'loss':
      lowFactor = 1.4;
      highFactor = 1.9;
      calOffset = -400;
      break;
    case 'strength':
      lowFactor = 1.6;
      highFactor = 2.1;
      calOffset = 150;
      break;
    case 'maintain':
      lowFactor = 1.0;
      highFactor = 1.4;
      calOffset = 0;
      break;
    case 'fitness':
    default:
      lowFactor = 1.2;
      highFactor = 1.6;
      calOffset = 0;
      break;
  }

  if (act === 'sedentary') {
    lowFactor = Math.max(0.83, +(lowFactor - 0.3).toFixed(2));
    highFactor = Math.max(1.0, +(highFactor - 0.3).toFixed(2));
  } else if (act === 'athlete') {
    lowFactor = +(lowFactor + 0.1).toFixed(2);
    highFactor = +(highFactor + 0.1).toFixed(2);
  }

  const lowG = Math.round(safeWeight * lowFactor);
  const highG = Math.round(safeWeight * highFactor);
  const targetG = Math.round((lowG + highG) / 2);
  const perMealG = Math.round(targetG / 4);

  const genderOffset = params.gender === 'female' ? -161 : params.gender === 'male' ? 5 : -78;
  const bmr = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset;
  const caloriesEst = Math.max(1200, Math.round(bmr * ACTIVITY_MULTIPLIERS[act] + calOffset));
  const bmi = (safeWeight / Math.pow(safeHeight / 100, 2)).toFixed(1);

  return {
    lowG,
    highG,
    targetG,
    perMealG,
    lowFactor,
    highFactor,
    goalLabel: GOAL_LABELS[params.goal],
    caloriesEst,
    bmi,
  };
}

export function computeProfileContext(profile: UserProfile | null, extras: {
  proteinConsumed: number;
  caloriesConsumed: number;
  waterLiters: number;
  workoutsDone: number;
}) {
  const goal = profile?.goal ?? 'fitness';
  const calc = calculateTargets({
    age: profile?.age,
    gender: profile?.gender,
    heightCm: profile?.heightCm,
    weightKg: profile?.currentWeightKg,
    goal,
    activity: profile?.activity,
  });
  return {
    fullName: profile?.fullName || 'Member',
    age: profile?.age,
    gender: profile?.gender,
    heightCm: profile?.heightCm,
    weightKg: profile?.currentWeightKg,
    targetWeightKg: profile?.targetWeightKg,
    goalLabel: calc.goalLabel,
    experience: profile?.experience,
    workoutPref: profile?.workoutPref,
    equipment: profile?.equipment,
    dietMode: profile?.dietMode,
    activity: profile?.activity,
    allergies: profile?.allergies,
    proteinTarget: profile?.dailyProteinTarget || calc.targetG,
    proteinConsumed: extras.proteinConsumed,
    calorieTarget: profile?.dailyCalorieTarget || calc.caloriesEst,
    caloriesConsumed: extras.caloriesConsumed,
    waterLiters: extras.waterLiters,
    workoutsDone: extras.workoutsDone,
  };
}

export const WORKOUT_LIBRARY: WorkoutExerciseTemplate[] = [
  // Chest
  { id: 'ch-1', name: 'Push-Ups (Standard / Knee)', category: 'Chest', level: 'beginner', sets: '3', reps: '10–12', restSec: 60, durationMin: 8, equipment: 'Bodyweight', description: 'Keep a straight line from shoulders to ankles, lower chest with control, and press through palms.' },
  { id: 'ch-2', name: 'Dumbbell Floor Press', category: 'Chest', level: 'beginner', sets: '3', reps: '12', restSec: 60, durationMin: 10, equipment: 'Dumbbells', description: 'Great joint-friendly press for building upper-body pushing strength at home or in the gym.' },
  { id: 'ch-3', name: 'Barbell Bench Press', category: 'Chest', level: 'intermediate', sets: '4', reps: '8–10', restSec: 90, durationMin: 14, equipment: 'Barbell & Bench', description: 'Plant feet flat, retract shoulder blades, lower bar to mid-chest, and drive vertically.' },
  { id: 'ch-4', name: 'Incline Dumbbell Press', category: 'Chest', level: 'intermediate', sets: '3', reps: '10–12', restSec: 75, durationMin: 10, equipment: 'Dumbbells & Bench', description: 'Targets the clavicular upper chest. Set bench to 30 degrees and control the eccentric.' },
  { id: 'ch-5', name: 'Weighted Chest Dips', category: 'Chest', level: 'advanced', sets: '4', reps: '8–10', restSec: 120, durationMin: 12, equipment: 'Dip Station', description: 'Lean torso slightly forward to load lower pectorals while avoiding excessive shoulder stretch.' },
  { id: 'ch-6', name: 'Cable Chest Flyes', category: 'Chest', level: 'intermediate', sets: '3', reps: '12–15', restSec: 60, durationMin: 8, equipment: 'Cable Machine', description: 'Maintain a soft elbow bend and squeeze hands together at chest height for peak tension.' },

  // Back
  { id: 'bk-1', name: 'Assisted Resistance Band Rows', category: 'Back', level: 'beginner', sets: '3', reps: '12–15', restSec: 60, durationMin: 8, equipment: 'Band', description: 'Anchor band solidly and pull elbows straight past ribs while keeping shoulders down.' },
  { id: 'bk-2', name: 'Single-Arm Dumbbell Row', category: 'Back', level: 'beginner', sets: '3', reps: '10 each', restSec: 60, durationMin: 10, equipment: 'Dumbbell', description: 'Brace one hand on a bench or knee, pull weight toward hip, and pause briefly at top.' },
  { id: 'bk-3', name: 'Lat Pulldown', category: 'Back', level: 'intermediate', sets: '4', reps: '10–12', restSec: 75, durationMin: 12, equipment: 'Cable Machine', description: 'Drive elbows down toward pockets to pull the bar smoothly to upper collarbone.' },
  { id: 'bk-4', name: 'Barbell Bent-Over Row', category: 'Back', level: 'advanced', sets: '4', reps: '6–8', restSec: 120, durationMin: 14, equipment: 'Barbell', description: 'Hinge at 45°, brace lumbar spine tightly, and row bar explosively into lower ribs.' },
  { id: 'bk-5', name: 'Weighted Pull-Ups', category: 'Back', level: 'advanced', sets: '4', reps: '6–10', restSec: 120, durationMin: 12, equipment: 'Pull-Up Bar', description: 'Start from a full dead hang and pull chin cleanly over bar without swinging hips.' },
  { id: 'bk-6', name: 'Superman Back Extensions', category: 'Back', level: 'beginner', sets: '3', reps: '12–15', restSec: 45, durationMin: 7, equipment: 'Bodyweight / Mat', description: 'Lift chest, arms, and straight legs slightly off the mat with a neutral spine to strengthen the lower back.' },

  // Shoulders
  { id: 'sh-1', name: 'Seated Dumbbell Overhead Press', category: 'Shoulders', level: 'beginner', sets: '3', reps: '10–12', restSec: 60, durationMin: 9, equipment: 'Dumbbells', description: 'Press dumbbells smoothly overhead keeping ribs tucked and lower back supported.' },
  { id: 'sh-2', name: 'Lateral Raises', category: 'Shoulders', level: 'beginner', sets: '3', reps: '12–15', restSec: 45, durationMin: 7, equipment: 'Dumbbells', description: 'Raise weights slightly forward of torso plane to shoulder height for side deltoid growth.' },
  { id: 'sh-3', name: 'Cable Face Pulls', category: 'Shoulders', level: 'intermediate', sets: '3', reps: '15', restSec: 60, durationMin: 8, equipment: 'Cable Machine', description: 'Pull rope toward forehead while externally rotating shoulders for posture and rear delts.' },
  { id: 'sh-4', name: 'Standing Barbell Military Press', category: 'Shoulders', level: 'advanced', sets: '4', reps: '6–8', restSec: 120, durationMin: 13, equipment: 'Barbell', description: 'Squeeze glutes and core, press straight overhead, and bring head slightly through at lockout.' },

  // Biceps
  { id: 'bi-1', name: 'Dumbbell Bicep Curls', category: 'Biceps', level: 'beginner', sets: '3', reps: '12', restSec: 60, durationMin: 8, equipment: 'Dumbbells', description: 'Keep elbows pinned at your sides and lower for a controlled 2-second count.' },
  { id: 'bi-2', name: 'Hammer Curls', category: 'Biceps', level: 'beginner', sets: '3', reps: '12', restSec: 60, durationMin: 8, equipment: 'Dumbbells', description: 'Neutral grip builds brachialis thickness and forearm strength with wrist comfort.' },
  { id: 'bi-3', name: 'Incline Dumbbell Curls', category: 'Biceps', level: 'intermediate', sets: '3', reps: '10–12', restSec: 75, durationMin: 9, equipment: 'Dumbbells & Bench', description: 'Full stretch on the long head of the bicep from an inclined seated posture.' },
  { id: 'bi-4', name: 'Barbell Preacher Curls', category: 'Biceps', level: 'advanced', sets: '4', reps: '8–10', restSec: 90, durationMin: 11, equipment: 'EZ Bar & Bench', description: 'Strict isolation eliminating momentum for maximum hypertrophy stimulus.' },
  { id: 'bi-5', name: 'Reverse Grip Curls', category: 'Biceps', level: 'beginner', sets: '3', reps: '12', restSec: 60, durationMin: 8, equipment: 'Dumbbells', description: 'Overhand grip targets brachioradialis and forearm extensors while keeping elbows pinned tight.' },

  // Triceps
  { id: 'tr-1', name: 'Bench Dips', category: 'Triceps', level: 'beginner', sets: '3', reps: '10–12', restSec: 60, durationMin: 7, equipment: 'Bodyweight / Bench', description: 'Keep hips close to the bench edge and elbows pointing straight back.' },
  { id: 'tr-2', name: 'Overhead Dumbbell Extension', category: 'Triceps', level: 'beginner', sets: '3', reps: '12', restSec: 60, durationMin: 8, equipment: 'Dumbbell', description: 'Targets the long head of the triceps; keep ribs braced and elbows tucked narrow.' },
  { id: 'tr-3', name: 'Tricep Rope Pushdown', category: 'Triceps', level: 'intermediate', sets: '3', reps: '12–15', restSec: 60, durationMin: 8, equipment: 'Cable Machine', description: 'Flare rope ends outward at bottom extension and squeeze triceps hard.' },
  { id: 'tr-4', name: 'Close-Grip Barbell Bench Press', category: 'Triceps', level: 'advanced', sets: '4', reps: '8', restSec: 90, durationMin: 12, equipment: 'Barbell & Bench', description: 'Heavy compound builder with hands shoulder-width apart to emphasize triceps drive.' },

  // Legs
  { id: 'lg-1', name: 'Bodyweight Box Squats', category: 'Legs', level: 'beginner', sets: '3', reps: '12–15', restSec: 60, durationMin: 9, equipment: 'Bodyweight', description: 'Sit hips back cleanly to touch a chair/bench, then drive through mid-foot to stand.' },
  { id: 'lg-2', name: 'Goblet Squats', category: 'Legs', level: 'beginner', sets: '3', reps: '12', restSec: 75, durationMin: 10, equipment: 'Dumbbell / Kettlebell', description: 'Hold weight at chest height to encourage upright torso and deep hip mobility.' },
  { id: 'lg-3', name: 'Barbell Back Squat', category: 'Legs', level: 'intermediate', sets: '4', reps: '8', restSec: 120, durationMin: 15, equipment: 'Barbell & Rack', description: 'Foundational lower-body lift; brace hard, descend to parallel, keep knees aligned.' },
  { id: 'lg-4', name: 'Romanian Deadlift (RDL)', category: 'Legs', level: 'intermediate', sets: '3', reps: '10', restSec: 90, durationMin: 12, equipment: 'Barbell / Dumbbells', description: 'Pure hip hinge targeting hamstrings and glutes with bar gliding close to thighs.' },
  { id: 'lg-5', name: 'Bulgarian Split Squats', category: 'Legs', level: 'advanced', sets: '4', reps: '8 each leg', restSec: 90, durationMin: 14, equipment: 'Dumbbells & Bench', description: 'Demanding unilateral leg exercise for quad symmetry, stability, and glute power.' },
  { id: 'lg-6', name: 'Lunges (Forward / Reverse)', category: 'Legs', level: 'beginner', sets: '3', reps: '10 each leg', restSec: 60, durationMin: 9, equipment: 'Bodyweight / Dumbbells', description: 'Step cleanly into a 90° lunge with an upright torso and front knee tracked over mid-foot.' },

  // Core
  { id: 'cr-1', name: 'Forearm Plank', category: 'Core', level: 'beginner', sets: '3', reps: '45–60 s hold', restSec: 45, durationMin: 6, equipment: 'Bodyweight / Mat', description: 'Hold a straight neutral line from head to heels with elbows stacked beneath shoulders.' },
  { id: 'cr-2', name: 'Bodyweight Crunches', category: 'Core', level: 'beginner', sets: '3', reps: '15–20', restSec: 45, durationMin: 7, equipment: 'Bodyweight / Mat', description: 'Lift shoulder blades off the mat using abdominal tension while keeping neck relaxed.' },
  { id: 'cr-3', name: 'Bicycle Crunches', category: 'Core', level: 'beginner', sets: '3', reps: '16–20 alternating', restSec: 45, durationMin: 7, equipment: 'Bodyweight / Mat', description: 'Alternate bringing opposite elbow toward bent knee while extending the other leg low and controlled.' },

  // Cardio
  { id: 'cd-1', name: 'Jumping Jacks', category: 'Cardio', level: 'beginner', sets: '3', reps: '30–45 s', restSec: 30, durationMin: 6, equipment: 'Bodyweight', description: 'Jump feet wide while sweeping arms overhead, landing softly on the balls of your feet.' },
];

export const WEEKLY_SCHEDULE_TEMPLATE = [
  { day: 'Monday', focus: 'Upper Body Push (Chest, Shoulders, Triceps)', duration: '45 min' },
  { day: 'Tuesday', focus: 'Lower Body Strength (Quads, Hamstrings, Calves)', duration: '50 min' },
  { day: 'Wednesday', focus: 'Active Recovery & Mobility Walk', duration: '25 min' },
  { day: 'Thursday', focus: 'Upper Body Pull (Back, Rear Delts, Biceps)', duration: '45 min' },
  { day: 'Friday', focus: 'Full-Body Conditioning & Core', duration: '40 min' },
  { day: 'Saturday', focus: 'Glutes, Posterior Chain & Arms', duration: '45 min' },
  { day: 'Sunday', focus: 'Rest & Meal Prep', duration: 'Rest' },
];

export const FOOD_CATALOG: FoodCatalogItem[] = [
  // Indian
  { id: 'f-paneer', name: 'Grilled Paneer Bhurji', region: 'Indian', isVeg: true, isVegan: false, serving: '150 g', calories: 330, protein: 27, carbs: 8, fat: 21 },
  { id: 'f-dal', name: 'Moong Dal Tadka (1 large bowl)', region: 'Indian', isVeg: true, isVegan: true, serving: '250 g', calories: 210, protein: 14, carbs: 32, fat: 4 },
  { id: 'f-chana', name: 'Chana Masala (Chickpeas)', region: 'Indian', isVeg: true, isVegan: true, serving: '200 g', calories: 260, protein: 12, carbs: 38, fat: 6 },
  { id: 'f-soya', name: 'Soya Chunks Curry', region: 'Indian', isVeg: true, isVegan: true, serving: '60 g dry', calories: 245, protein: 31, carbs: 20, fat: 4 },
  { id: 'f-roti', name: 'Whole Wheat Roti (2 pieces)', region: 'Indian', isVeg: true, isVegan: true, serving: '2 rotis', calories: 210, protein: 6, carbs: 42, fat: 2 },
  { id: 'f-curd', name: 'Greek Yogurt / Hung Curd Bowl', region: 'Indian', isVeg: true, isVegan: false, serving: '170 g', calories: 130, protein: 16, carbs: 7, fat: 4 },
  { id: 'f-chicken-tikka', name: 'Tandoori Chicken Breast', region: 'Indian', isVeg: false, isVegan: false, serving: '160 g', calories: 265, protein: 42, carbs: 4, fat: 9 },
  { id: 'f-egg-bhurji', name: 'Masala Egg Bhurji (3 eggs)', region: 'Indian', isVeg: false, isVegan: false, serving: '3 eggs', calories: 250, protein: 19, carbs: 5, fat: 17 },
  { id: 'f-idli', name: 'Steamed Idli (3) + Sambar', region: 'Indian', isVeg: true, isVegan: true, serving: '3 pcs', calories: 270, protein: 9, carbs: 52, fat: 3 },
  { id: 'f-rajma', name: 'Rajma Chawal (Balanced Bowl)', region: 'Indian', isVeg: true, isVegan: true, serving: '300 g', calories: 340, protein: 13, carbs: 60, fat: 5 },
  { id: 'f-tofu-tikka', name: 'Spiced Tofu Tikka', region: 'Indian', isVeg: true, isVegan: true, serving: '150 g', calories: 195, protein: 18, carbs: 7, fat: 10 },
  { id: 'f-poha', name: 'Peanuts & Sprouts Poha', region: 'Indian', isVeg: true, isVegan: true, serving: '220 g', calories: 290, protein: 10, carbs: 44, fat: 8 },
  // International
  { id: 'f-oats', name: 'Protein Oats + Chia & Berries', region: 'International', isVeg: true, isVegan: false, serving: '1 bowl', calories: 360, protein: 24, carbs: 46, fat: 9 },
  { id: 'f-chicken-rice', name: 'Grilled Chicken & Jasmine Rice', region: 'International', isVeg: false, isVegan: false, serving: '1 plate', calories: 470, protein: 44, carbs: 52, fat: 8 },
  { id: 'f-salmon', name: 'Baked Salmon & Sweet Potato', region: 'International', isVeg: false, isVegan: false, serving: '1 plate', calories: 490, protein: 36, carbs: 36, fat: 22 },
  { id: 'f-quinoa', name: 'Quinoa Black Bean Power Bowl', region: 'International', isVeg: true, isVegan: true, serving: '1 bowl', calories: 410, protein: 18, carbs: 58, fat: 11 },
  { id: 'f-eggs-toast', name: '3 Boiled Eggs + Whole Grain Toast', region: 'International', isVeg: false, isVegan: false, serving: '1 plate', calories: 340, protein: 23, carbs: 26, fat: 16 },
  { id: 'f-whey-shake', name: 'Whey Isolate Shake (water/milk)', region: 'International', isVeg: true, isVegan: false, serving: '1 scoop', calories: 120, protein: 27, carbs: 2, fat: 1 },
  { id: 'f-plant-shake', name: 'Plant Protein Blend Shake', region: 'International', isVeg: true, isVegan: true, serving: '1 scoop', calories: 135, protein: 24, carbs: 5, fat: 2 },
  { id: 'f-cottage-toast', name: 'Avocado & Cottage Cheese Toast', region: 'International', isVeg: true, isVegan: false, serving: '2 slices', calories: 320, protein: 16, carbs: 28, fat: 15 },
];

export const STORE_PRODUCTS: SupplementProduct[] = [
  {
    id: 'whey-isolate',
    name: 'Whey Protein Isolate',
    category: 'Protein',
    badge: 'Lab Verified',
    badgeTone: 'success',
    servingMeta: '27 g protein / scoop',
    description: 'Fast-absorbing cross-flow filtered isolate with zero added sugar for post-workout recovery.',
    ingredients: ['Whey Protein Isolate (92%)', 'Natural Cocoa / Vanilla Flavor', 'Sunflower Lecithin', 'Digestive Enzyme Blend (Protease, Bromelain)'],
    nutritionFacts: [
      { label: 'Energy', value: '120 kcal' },
      { label: 'Protein', value: '27 g' },
      { label: 'Carbohydrates', value: '1.8 g' },
      { label: 'Total Fat', value: '0.6 g' },
      { label: 'Added Sugar', value: '0 g' },
    ],
    priceInr: 2499,
    image: ASSETS.supplementWhey,
    partnerUrl: 'https://www.muscleblaze.com',
    stock: 142,
  },
  {
    id: 'plant-blend',
    name: 'Plant Protein Blend',
    category: 'Protein',
    badge: '100% Vegan',
    badgeTone: 'lime',
    servingMeta: '24 g protein / scoop',
    description: 'Complete amino-acid pea and brown rice isolate fortified with digestive enzymes.',
    ingredients: ['Yellow Pea Protein Isolate', 'Organic Brown Rice Protein', 'Chicory Root Fiber', 'Papain & Bromelain Enzymes'],
    nutritionFacts: [
      { label: 'Energy', value: '135 kcal' },
      { label: 'Protein', value: '24 g' },
      { label: 'Carbohydrates', value: '4.5 g' },
      { label: 'Total Fat', value: '2.0 g' },
      { label: 'Dairy / Soy', value: 'None' },
    ],
    priceInr: 1899,
    image: ASSETS.supplementPlant,
    partnerUrl: 'https://store.healthifyme.com',
    stock: 96,
  },
  {
    id: 'creatine-mono',
    name: 'Micronized Creatine',
    category: 'Strength',
    badge: 'Lab Verified',
    badgeTone: 'success',
    servingMeta: '3 g / serving · 83 serv',
    description: 'Pure 200-mesh unflavored creatine monohydrate for power output and lean mass support.',
    ingredients: ['100% Pure Micronized Creatine Monohydrate'],
    nutritionFacts: [
      { label: 'Serving Size', value: '3 g (1 scoop)' },
      { label: 'Creatine Monohydrate', value: '3,000 mg' },
      { label: 'Calories', value: '0 kcal' },
      { label: 'Servings / Tub', value: '83' },
    ],
    priceInr: 999,
    image: ASSETS.supplementCreatine,
    partnerUrl: 'https://www.muscleblaze.com',
    stock: 210,
  },
  {
    id: 'daily-multi',
    name: 'Daily Multivitamins',
    category: 'Vitamins',
    badge: 'Third-Party Tested',
    badgeTone: 'success',
    servingMeta: '60 tablets · 2 months',
    description: 'Broad-spectrum daily micronutrients including Vitamin D3, B-Complex, Zinc, and Magnesium.',
    ingredients: ['Vitamin D3 (600 IU)', 'Vitamin B12', 'Zinc Citrate', 'Magnesium Glycinate', 'Iron & Folic Acid'],
    nutritionFacts: [
      { label: 'Vitamin D3', value: '100% RDA' },
      { label: 'Vitamin B12', value: '100% RDA' },
      { label: 'Zinc', value: '12 mg' },
      { label: 'Magnesium', value: '240 mg' },
    ],
    priceInr: 699,
    image: ASSETS.supplementCreatine,
    partnerUrl: 'https://www.healthkart.com',
    stock: 64,
  },
  {
    id: 'protein-bars',
    name: '20g Protein Bars (Box of 6)',
    category: 'Snacks',
    badge: 'Low Sugar',
    badgeTone: 'lime',
    servingMeta: '20 g protein / bar',
    description: 'On-the-go high-protein snack bars crafted with roasted almonds, cocoa, and zero palm oil.',
    ingredients: ['Milk Protein Blend', 'Chicory Fiber', 'Roasted Almonds', 'Dark Cocoa Mass', 'Sea Salt'],
    nutritionFacts: [
      { label: 'Energy', value: '215 kcal' },
      { label: 'Protein', value: '20 g' },
      { label: 'Fiber', value: '7 g' },
      { label: 'Net Carbs', value: '11 g' },
    ],
    priceInr: 599,
    image: ASSETS.supplementPlant,
    partnerUrl: 'https://www.muscleblaze.com',
    stock: 18,
  },
  {
    id: 'mass-gainer',
    name: 'Clean Mass Gainer',
    category: 'Protein',
    badge: 'Whole Oats Base',
    badgeTone: 'success',
    servingMeta: '32 g protein · 540 kcal',
    description: 'Complex carbohydrate oat and whey blend tailored for high-metabolism lean bulking.',
    ingredients: ['Whey Protein Concentrate & Isolate', 'Whole Rolled Oat Flour', 'MCT Oil Powder', 'Natural Flavor'],
    nutritionFacts: [
      { label: 'Energy', value: '540 kcal' },
      { label: 'Protein', value: '32 g' },
      { label: 'Carbohydrates', value: '82 g' },
      { label: 'Total Fat', value: '7 g' },
    ],
    priceInr: 2299,
    image: ASSETS.supplementWhey,
    partnerUrl: 'https://www.healthkart.com',
    stock: 52,
  },
];
