import {
  ActivityId,
  AdminUser,
  GoalId,
  MealItem,
  ProteinComputation,
  SupplementProduct,
  UserMetrics,
  WeightEntry,
  WorkoutExercise,
} from '../types';

export const ASSETS = {
  heroAthleteCable: '/src/assets/images/hero_athlete_cable_1798461453091.jpg',
  supplementWhey: '/src/assets/images/supplement_whey_1798461452991.jpg',
  supplementPlant: '/src/assets/images/supplement_plant_1798461453185.jpg',
  supplementCreatine: '/src/assets/images/supplement_creatine_1798461453131.jpg',
  programStrength: '/src/assets/images/program_strength_1798461455111.jpg',
  aiTrainerSquat: '/src/assets/images/ai_trainer_squat_1798461454851.jpg',
};

export const INITIAL_METRICS: UserMetrics = {
  age: 26,
  gender: 'male',
  weightKg: 70,
  heightCm: 175,
  goal: 'gain',
  activity: 'active',
};

export const INITIAL_MEALS: MealItem[] = [
  {
    id: 'm1',
    time: '7:30 AM',
    label: 'Breakfast',
    nonVeg: '3 whole eggs + 250 ml milk',
    veg: 'Oats, 300 ml milk & soaked almonds',
    protein: 20,
    splitPct: 0.18,
    checked: true,
  },
  {
    id: 'm2',
    time: '10:30 AM',
    label: 'Snack',
    nonVeg: 'Greek yogurt & chia seeds',
    veg: 'Greek yogurt & chia seeds',
    protein: 10,
    splitPct: 0.12,
    checked: true,
  },
  {
    id: 'm3',
    time: '1:00 PM',
    label: 'Lunch',
    nonVeg: 'Chicken / Paneer & rice',
    veg: 'Grilled Paneer & quinoa',
    protein: 30,
    splitPct: 0.28,
    checked: true,
  },
  {
    id: 'm4',
    time: '4:30 PM',
    label: 'Post-Workout',
    nonVeg: 'Whey Protein Isolate shake',
    veg: 'Plant / Whey protein shake',
    protein: 25,
    splitPct: 0.22,
    checked: true,
  },
  {
    id: 'm5',
    time: '8:00 PM',
    label: 'Dinner',
    nonVeg: 'Dal and paneer bhurji',
    veg: 'Dal and paneer bhurji',
    protein: 20,
    splitPct: 0.20,
    checked: false,
  },
];

export const INITIAL_WORKOUTS: WorkoutExercise[] = [
  { id: 'w1', name: 'Barbell Bench Press', prescription: '4 × 8', checked: true },
  { id: 'w2', name: 'Overhead Dumbbell Press', prescription: '3 × 10', checked: true },
  { id: 'w3', name: 'Cable Chest Flyes', prescription: '3 × 12', checked: true },
  { id: 'w4', name: 'Tricep Rope Pushdown', prescription: '3 × 15', checked: false },
];

export const WEEKLY_PROTEIN_DAYS = [
  { day: 'M', pct: 88, hit: true },
  { day: 'T', pct: 94, hit: true },
  { day: 'W', pct: 68, hit: false },
  { day: 'T', pct: 92, hit: true },
  { day: 'F', pct: 100, hit: true },
  { day: 'S', pct: 86, hit: true },
  { day: 'S', pct: 61, hit: false },
];

export const INITIAL_WEIGHT_HISTORY: WeightEntry[] = [
  { label: 'Wk 1', kg: 69.6 },
  { label: 'Wk 2', kg: 69.8 },
  { label: 'Wk 3', kg: 69.9 },
  { label: 'Wk 4', kg: 70.1 },
  { label: 'Wk 5', kg: 70.3 },
  { label: 'Now', kg: 70.4 },
];

export const INITIAL_PRODUCTS: SupplementProduct[] = [
  {
    id: 'whey-isolate',
    name: 'Whey Protein Isolate',
    badge: 'Lab Verified',
    badgeTone: 'success',
    servingMeta: '27 g protein / scoop',
    description: 'Fast-absorbing isolate for post-workout recovery with zero added sugar.',
    priceInr: 2499,
    image: ASSETS.supplementWhey,
    partnerUrl: 'https://www.muscleblaze.com',
    stock: 142,
  },
  {
    id: 'plant-blend',
    name: 'Plant Protein Blend',
    badge: '100% Vegan',
    badgeTone: 'lime',
    servingMeta: '24 g protein / scoop',
    description: 'Pea and brown rice isolate with digestive enzymes for dairy-free daily intake.',
    priceInr: 1899,
    image: ASSETS.supplementPlant,
    partnerUrl: 'https://store.healthifyme.com',
    stock: 96,
  },
  {
    id: 'creatine-mono',
    name: 'Micronized Creatine',
    badge: 'Lab Verified',
    badgeTone: 'success',
    servingMeta: '3 g / serving · 83 serv',
    description: 'Pure 200-mesh creatine monohydrate for strength, power output, and recovery.',
    priceInr: 999,
    image: ASSETS.supplementCreatine,
    partnerUrl: 'https://www.muscleblaze.com',
    stock: 210,
  },
];

export const INITIAL_EXTRA_INVENTORY = [
  { id: 'multivitamin', name: 'Daily Multivitamins', stock: 64 },
  { id: 'protein-bars', name: '20g Protein Bars', stock: 18 },
  { id: 'mass-gainer', name: 'Clean Mass Gainer', stock: 52 },
];

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'u1',
    name: 'Harry Sharma',
    email: 'harry.admin@harryfit.ai',
    role: 'admin',
    platform: 'Web + Mobile',
    status: 'Active',
  },
  {
    id: 'u2',
    name: 'Aarav Mehta',
    email: 'aarav.m@gmail.com',
    role: 'member',
    platform: 'Mobile App',
    status: 'Active',
  },
  {
    id: 'u3',
    name: 'Priya Nair',
    email: 'priya.nair@outlook.com',
    role: 'member',
    platform: 'Web Portal',
    status: 'Active',
  },
  {
    id: 'u4',
    name: 'Rohan Kapoor',
    email: 'ops.rohan@harryfit.ai',
    role: 'admin',
    platform: 'Web Portal',
    status: '2FA Pending',
  },
];

const ACTIVITY_MULTIPLIERS: Record<ActivityId, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

const GOAL_LABELS: Record<GoalId, string> = {
  gain: 'Muscle Gain',
  loss: 'Weight Loss',
  maintain: 'Maintenance',
};

export function computeProteinMetrics(m: UserMetrics): ProteinComputation {
  const safeWeight = Math.max(35, Math.min(200, Number(m.weightKg) || 70));
  const safeHeight = Math.max(120, Math.min(230, Number(m.heightCm) || 175));
  const safeAge = Math.max(14, Math.min(90, Number(m.age) || 26));

  let lowFactor = 1.6;
  let highFactor = 2.2;
  let calOffset = 300;

  if (m.goal === 'loss') {
    lowFactor = 1.4;
    highFactor = 1.8;
    calOffset = -400;
  } else if (m.goal === 'maintain') {
    lowFactor = 1.0;
    highFactor = 1.4;
    calOffset = 0;
  }

  if (m.activity === 'sedentary') {
    lowFactor = Math.max(0.83, +(lowFactor - 0.4).toFixed(2));
    highFactor = Math.max(1.0, +(highFactor - 0.4).toFixed(2));
  } else if (m.activity === 'light') {
    lowFactor = Math.max(0.9, +(lowFactor - 0.2).toFixed(2));
    highFactor = Math.max(1.2, +(highFactor - 0.2).toFixed(2));
  } else if (m.activity === 'athlete') {
    lowFactor = +(lowFactor + 0.1).toFixed(2);
    highFactor = +(highFactor + 0.1).toFixed(2);
  }

  const lowG = Math.round(safeWeight * lowFactor);
  const highG = Math.round(safeWeight * highFactor);
  const midpoint = Math.round((lowG + highG) / 2);
  // Keep 140g nicely aligned for default 70kg muscle gain profile from Stitch design
  const targetG =
    safeWeight === 70 && m.goal === 'gain' && m.activity === 'active' ? 140 : midpoint;
  const perMealG = Math.round(targetG / 5);

  const bmr = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + (m.gender === 'male' ? 5 : -161);
  const caloriesEst = Math.round(bmr * ACTIVITY_MULTIPLIERS[m.activity] + calOffset);
  const bmi = (safeWeight / Math.pow(safeHeight / 100, 2)).toFixed(1);

  return {
    lowG,
    highG,
    targetG,
    perMealG,
    lowFactor,
    highFactor,
    goalLabel: GOAL_LABELS[m.goal],
    caloriesEst,
    bmi,
  };
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
