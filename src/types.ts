export type GoalId = 'loss' | 'gain' | 'maintain' | 'fitness' | 'strength';
export type ActivityId = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type DietMode = 'veg' | 'nonveg' | 'vegan' | 'eggetarian';
export type Gender = 'male' | 'female' | 'other';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutPref = 'home' | 'gym' | 'both';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MuscleCategory = 'Chest' | 'Back' | 'Shoulders' | 'Biceps' | 'Triceps' | 'Legs' | 'Core' | 'Cardio';
export type ExerciseFormId = 'squat' | 'pushup' | 'deadlift';

export interface UserProfile {
  ownerId: string;
  fullName: string;
  age?: number;
  gender?: Gender;
  heightCm?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  goal: GoalId;
  experience?: ExperienceLevel;
  workoutPref?: WorkoutPref;
  equipment?: string;
  dietMode?: DietMode;
  activity?: ActivityId;
  allergies?: string;
  dailyCalorieTarget?: number;
  dailyProteinTarget?: number;
  waterTargetLiters?: number;
  notificationsEnabled?: boolean;
  onboardingComplete: boolean;
  subscriptionTier?: 'free' | 'pro';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WorkoutSessionRecord {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  level: ExperienceLevel;
  durationMin: number;
  exercisesCompleted: number;
  totalExercises: number;
  caloriesBurned?: number;
  notes?: string;
  performedDate: string;
  createdAt?: unknown;
}

export interface NutritionDaySummary {
  ownerId: string;
  dateKey: string;
  waterLiters: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface NutritionEntryRecord {
  id: string;
  ownerId: string;
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isVeg: boolean;
}

export interface ProgressRecord {
  id: string;
  ownerId: string;
  recordedDate: string;
  weightKg: number;
  bodyFatPct?: number;
  chestCm?: number;
  waistCm?: number;
  armsCm?: number;
  thighsCm?: number;
  notes?: string;
  photoLabel?: string;
}

export interface ConversationThread {
  id: string;
  ownerId: string;
  title: string;
  updatedAt?: unknown;
}

export interface ConversationMessage {
  id: string;
  ownerId: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface CartItemRecord {
  productId: string;
  name: string;
  priceInr: number;
  qty: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  itemsSummary: string;
  itemsCount: number;
  totalInr: number;
  paymentMethod: 'UPI' | 'Card' | 'Net Banking';
  paymentMode: 'sandbox' | 'live';
  status: 'recorded_sandbox' | 'paid' | 'pending';
  createdAt?: unknown;
}

export interface SubscriptionRecord {
  plan: 'free' | 'pro';
  status: 'active' | 'cancelled';
  priceInr: number;
}

export interface WorkoutExerciseTemplate {
  id: string;
  name: string;
  category: MuscleCategory;
  level: ExperienceLevel;
  sets: string;
  reps: string;
  restSec: number;
  durationMin: number;
  equipment: string;
  description: string;
}

export interface PlanExercise {
  name: string;
  sets: string;
  reps: string;
  restSec: number;
  tip?: string;
}

export interface WorkoutPlanDay {
  day: string;
  focus: string;
  isRestDay: boolean;
  durationMin: number;
  warmup?: string;
  exercises: PlanExercise[];
  cooldown?: string;
}

export interface WeeklyWorkoutPlan {
  planName: string;
  summary: string;
  weeklySplitType: string;
  coachNote: string;
  daysPerWeek: number;
  sessionDurationMin: number;
  days: WorkoutPlanDay[];
  generatedAt?: string;
}

export interface FoodCatalogItem {
  id: string;
  name: string;
  region: 'Indian' | 'International';
  isVeg: boolean;
  isVegan: boolean;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SupplementProduct {
  id: string;
  name: string;
  category: 'Protein' | 'Strength' | 'Vitamins' | 'Snacks';
  badge: string;
  badgeTone: 'success' | 'lime';
  servingMeta: string;
  description: string;
  ingredients: string[];
  nutritionFacts: { label: string; value: string }[];
  priceInr: number;
  image: string;
  partnerUrl: string;
  stock: number;
}

export interface ProteinComputation {
  lowG: number;
  highG: number;
  targetG: number;
  perMealG: number;
  lowFactor: number;
  highFactor: number;
  goalLabel: string;
  caloriesEst: number;
  bmi: string;
}
