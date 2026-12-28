export type PageId = 'home' | 'dashboard' | 'calculator' | 'trainer' | 'admin';

export type GoalId = 'gain' | 'loss' | 'maintain';
export type ActivityId = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type DietMode = 'nonveg' | 'veg';
export type Gender = 'male' | 'female';
export type ExerciseId = 'squat' | 'pushup' | 'deadlift';

export interface MealItem {
  id: string;
  time: string;
  label: string;
  nonVeg: string;
  veg: string;
  protein: number;
  splitPct: number;
  checked: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  prescription: string;
  checked: boolean;
}

export interface SupplementProduct {
  id: string;
  name: string;
  badge: string;
  badgeTone: 'success' | 'lime';
  servingMeta: string;
  description: string;
  priceInr: number;
  image: string;
  partnerUrl: string;
  stock: number;
}

export interface OrderRecord {
  id: string;
  productName: string;
  amountInr: number;
  method: 'UPI' | 'Card' | 'Net Banking';
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  platform: string;
  status: 'Active' | '2FA Pending';
}

export interface WeightEntry {
  label: string;
  kg: number;
}

export interface HarryMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
}

export interface UserMetrics {
  age: number;
  gender: Gender;
  weightKg: number;
  heightCm: number;
  goal: GoalId;
  activity: ActivityId;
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

export interface AppSession {
  signedIn: boolean;
  name: string;
  email: string;
  role: 'member' | 'admin';
}
