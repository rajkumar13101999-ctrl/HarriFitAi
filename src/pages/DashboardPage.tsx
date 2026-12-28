import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Droplets,
  Dumbbell,
  Flame,
  Loader2,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import {
  calculateTargets,
  GOAL_LABELS,
  todayDateKey,
  WEEKLY_SCHEDULE_TEMPLATE,
} from '../data/catalog';
import {
  fetchNutritionDay,
  fetchProgressRecords,
  fetchRecentNutritionDays,
  fetchWeeklyWorkoutPlan,
  fetchWorkouts,
  upsertNutritionSummary,
} from '../lib/firestoreService';
import {
  NutritionDaySummary,
  ProgressRecord,
  WeeklyWorkoutPlan,
  WorkoutSessionRecord,
} from '../types';

export function DashboardPage() {
  const { user, profile, isEmailVerified } = useAuth();
  const dateKey = todayDateKey();

  const [loading, setLoading] = useState(true);
  const [waterBusy, setWaterBusy] = useState(false);
  const [todaySummary, setTodaySummary] = useState<NutritionDaySummary>({
    ownerId: user?.uid || '',
    dateKey,
    waterLiters: 0,
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
  });
  const [recentDays, setRecentDays] = useState<NutritionDaySummary[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSessionRecord[]>([]);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [activePlan, setActivePlan] = useState<WeeklyWorkoutPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user || !isEmailVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [todayRes, daysRes, wRes, pRes, planRes] = await Promise.all([
        fetchNutritionDay(user.uid, dateKey),
        fetchRecentNutritionDays(user.uid),
        fetchWorkouts(user.uid),
        fetchProgressRecords(user.uid),
        fetchWeeklyWorkoutPlan(user.uid),
      ]);
      setTodaySummary(todayRes.summary);
      setRecentDays(daysRes);
      setWorkouts(wRes);
      setProgress(pRes);
      setActivePlan(planRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard records.');
    } finally {
      setLoading(false);
    }
  }, [user, isEmailVerified, dateKey]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const targets = calculateTargets({
    age: profile?.age,
    gender: profile?.gender,
    heightCm: profile?.heightCm,
    weightKg: profile?.currentWeightKg,
    goal: profile?.goal || 'fitness',
    activity: profile?.activity,
  });

  const calorieTarget = profile?.dailyCalorieTarget || targets.caloriesEst;
  const proteinTarget = profile?.dailyProteinTarget || targets.targetG;
  const waterTarget = profile?.waterTargetLiters || 3.0;

  const calPct = Math.min(100, Math.round((todaySummary.totalCalories / calorieTarget) * 100));
  const proPct = Math.min(100, Math.round((todaySummary.totalProtein / proteinTarget) * 100));
  const waterPct = Math.min(100, Math.round((todaySummary.waterLiters / waterTarget) * 100));

  const todayWeekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const savedToday = activePlan?.days.find(
    (d) => d.day.toLowerCase() === todayWeekday.toLowerCase()
  );
  const fallbackWorkout =
    WEEKLY_SCHEDULE_TEMPLATE.find((d) => d.day === todayWeekday) || WEEKLY_SCHEDULE_TEMPLATE[0];
  const plannedWorkout = savedToday
    ? {
        day: savedToday.day,
        focus: savedToday.focus,
        duration: savedToday.durationMin > 0 ? `${savedToday.durationMin} min` : 'Rest',
        isPersonalized: true,
        exerciseCount: savedToday.exercises.length,
        isRestDay: savedToday.isRestDay,
      }
    : {
        day: fallbackWorkout.day,
        focus: fallbackWorkout.focus,
        duration: fallbackWorkout.duration,
        isPersonalized: false,
        exerciseCount: 0,
        isRestDay: fallbackWorkout.duration === 'Rest',
      };

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const weekCutoff = sevenDaysAgo.toISOString().slice(0, 10);
  const weeklyWorkouts = workouts.filter((w) => w.performedDate >= weekCutoff);
  const weeklyMinutes = weeklyWorkouts.reduce((acc, w) => acc + (w.durationMin || 0), 0);
  const goalCompletionPct = Math.round((calPct + proPct + waterPct + Math.min(100, weeklyWorkouts.length * 25)) / 4);

  const handleAddWater = async () => {
    if (!user || !isEmailVerified || waterBusy) return;
    setWaterBusy(true);
    try {
      const nextWater = +(todaySummary.waterLiters + 0.25).toFixed(2);
      await upsertNutritionSummary(user.uid, dateKey, {
        waterLiters: nextWater,
        totalCalories: todaySummary.totalCalories,
        totalProtein: todaySummary.totalProtein,
        totalCarbs: todaySummary.totalCarbs,
        totalFat: todaySummary.totalFat,
      });
      setTodaySummary((prev) => ({ ...prev, waterLiters: nextWater }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed updating water intake.');
    } finally {
      setWaterBusy(false);
    }
  };

  const nutritionChartData = recentDays.slice(-7).map((d) => ({
    day: d.dateKey.slice(5),
    Calories: d.totalCalories,
    Protein: d.totalProtein,
  }));

  const weightChartData = progress.slice(-10).map((p) => ({
    date: p.recordedDate.slice(5),
    Weight: p.weightKg,
  }));

  const latestWeight = progress.length > 0 ? progress[progress.length - 1].weightKg : profile?.currentWeightKg;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-navy-brand">
        <Loader2 className="w-8 h-8 animate-spin text-light-secondary" />
        <p className="text-sm font-label text-light-on-surface-variant">
          Loading your personal records...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-navy-brand text-white rounded-2xl p-6 sm:p-7 border border-dark-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-label font-semibold uppercase tracking-wider text-lime-brand">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2 className="font-headline font-bold text-2xl sm:text-3xl mt-1">
            Welcome back, {profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Athlete'}
          </h2>
          <p className="text-sm text-dark-primary mt-1">
            Active Goal:{' '}
            <span className="text-white font-semibold">
              {GOAL_LABELS[profile?.goal || 'fitness']}
            </span>{' '}
            &middot; Overall Daily Readiness:{' '}
            <span className="text-lime-brand font-mono font-bold tabular-nums">
              {goalCompletionPct}%
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!profile?.onboardingComplete && (
            <Link
              to="/onboarding"
              className="px-4 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-xs sm:text-sm hover:opacity-90 whitespace-nowrap"
            >
              Finish Onboarding
            </Link>
          )}
          <Link
            to="/form-coach"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-xs sm:text-sm hover:opacity-90 whitespace-nowrap"
          >
            <Camera className="w-4 h-4" />
            Camera Form Coach
          </Link>
          <Link
            to="/coach"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dark-surface-container border border-dark-outline-variant text-white font-label font-semibold text-xs sm:text-sm hover:bg-dark-surface-container-high whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-lime-brand" />
            Ask AI Coach
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-light-error-container text-light-on-error-container text-xs">
          {error}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label font-semibold text-light-on-surface-variant mb-2">
            <span>Daily Calories</span>
            <Flame className="w-4 h-4 text-warning" />
          </div>
          <p className="font-mono font-bold text-2xl text-navy-brand tabular-nums">
            {todaySummary.totalCalories}{' '}
            <span className="text-xs font-normal text-light-on-surface-variant">
              / {calorieTarget} kcal
            </span>
          </p>
          <div className="w-full h-2 bg-light-surface-container rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-warning rounded-full" style={{ width: `${calPct}%` }} />
          </div>
          <p className="text-[11px] text-light-on-surface-variant mt-2 tabular-nums">
            {Math.max(0, calorieTarget - todaySummary.totalCalories)} kcal remaining today
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label font-semibold text-light-on-surface-variant mb-2">
            <span>Daily Protein</span>
            <Target className="w-4 h-4 text-light-secondary" />
          </div>
          <p className="font-mono font-bold text-2xl text-navy-brand tabular-nums">
            {todaySummary.totalProtein}g{' '}
            <span className="text-xs font-normal text-light-on-surface-variant">
              / {proteinTarget}g
            </span>
          </p>
          <div className="w-full h-2 bg-light-surface-container rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-lime-brand rounded-full" style={{ width: `${proPct}%` }} />
          </div>
          <p className="text-[11px] text-light-on-surface-variant mt-2 tabular-nums">
            {Math.max(0, proteinTarget - todaySummary.totalProtein)}g protein remaining
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label font-semibold text-light-on-surface-variant mb-2">
            <span>Water Intake</span>
            <Droplets className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-end justify-between gap-2">
            <p className="font-mono font-bold text-2xl text-navy-brand tabular-nums">
              {todaySummary.waterLiters.toFixed(2)}L{' '}
              <span className="text-xs font-normal text-light-on-surface-variant">
                / {waterTarget}L
              </span>
            </p>
            <button
              type="button"
              disabled={!isEmailVerified || waterBusy}
              onClick={handleAddWater}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-brand text-lime-brand font-label text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              250ml
            </button>
          </div>
          <div className="w-full h-2 bg-light-surface-container rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${waterPct}%` }} />
          </div>
          <p className="text-[11px] text-light-on-surface-variant mt-2 tabular-nums">
            {waterPct}% of daily hydration target
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label font-semibold text-light-on-surface-variant mb-2">
            <span>Weekly Activity</span>
            <Dumbbell className="w-4 h-4 text-navy-brand" />
          </div>
          <p className="font-mono font-bold text-2xl text-navy-brand tabular-nums">
            {weeklyWorkouts.length}{' '}
            <span className="text-xs font-normal text-light-on-surface-variant">
              sessions / 7d
            </span>
          </p>
          <p className="text-xs text-light-on-surface-variant mt-2 tabular-nums">
            {weeklyMinutes} total minutes logged this week
          </p>
          <Link
            to="/workouts"
            className="inline-flex items-center gap-1 text-xs font-label font-semibold text-light-secondary hover:underline mt-3"
          >
            Log workout <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Today's Plan + AI Coach Summary */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-label font-bold uppercase tracking-wider text-light-secondary">
              {plannedWorkout.isPersonalized ? 'AI Weekly Plan' : 'Suggested Today'} &middot;{' '}
              {plannedWorkout.day}
            </p>
            <h3 className="font-headline font-bold text-xl text-navy-brand mt-1">
              {plannedWorkout.focus}
            </h3>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Target duration: <strong>{plannedWorkout.duration}</strong> &middot;{' '}
              {plannedWorkout.isPersonalized
                ? `${plannedWorkout.exerciseCount} planned ${
                    plannedWorkout.isRestDay ? 'recovery steps' : 'exercises'
                  }`
                : `Mode: ${profile?.workoutPref || 'Gym'}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/workouts?tab=schedule"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-brand text-white font-label text-xs font-semibold hover:bg-dark-surface-container"
            >
              <Dumbbell className="w-4 h-4 text-lime-brand" />
              {plannedWorkout.isPersonalized ? 'View Weekly Plan' : 'Generate AI Plan'}
            </Link>
            <Link
              to="/nutrition"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-light-outline-variant text-navy-brand font-label text-xs font-semibold hover:bg-light-surface-container"
            >
              <Utensils className="w-4 h-4" />
              Log Meals
            </Link>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-light-secondary text-xs font-label font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              AI Coach Insight
            </div>
            <h3 className="font-headline font-bold text-xl text-navy-brand mt-1">
              {todaySummary.totalProtein < proteinTarget * 0.5
                ? 'Prioritize protein in your next meal'
                : todaySummary.waterLiters < waterTarget * 0.5
                ? 'Catch up on hydration before training'
                : 'Solid consistency — keep building momentum'}
            </h3>
            <p className="text-sm text-light-on-surface-variant mt-1.5 leading-relaxed">
              {todaySummary.totalProtein < proteinTarget * 0.5
                ? `You still need ${Math.max(0, proteinTarget - todaySummary.totalProtein)}g of protein today. Ask Harry for a ${profile?.dietMode || 'balanced'} high-protein meal respecting your preferences.`
                : `Current logged weight: ${latestWeight ? `${latestWeight} kg` : 'Not recorded yet'}. Target: ${profile?.targetWeightKg ? `${profile.targetWeightKg} kg` : 'Set in Profile'}.`}
            </p>
          </div>
          <Link
            to="/coach"
            className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-navy-brand hover:text-light-secondary"
          >
            Generate Custom Meal or Workout Plan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline font-bold text-lg text-navy-brand">
              Recent Calorie &amp; Protein Log
            </h3>
            <Link to="/nutrition" className="text-xs font-label font-semibold text-light-secondary hover:underline">
              View log
            </Link>
          </div>
          {nutritionChartData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center text-sm text-light-on-surface-variant border border-dashed border-light-outline-variant rounded-xl p-6">
              <Utensils className="w-7 h-7 mb-2 text-light-outline" />
              <p>No nutrition days recorded yet. Log your first meal to see real charts here.</p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nutritionChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E3E5" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="Calories" fill="#101C2D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline font-bold text-lg text-navy-brand">
              Weight Progress Trend
            </h3>
            <Link to="/progress" className="text-xs font-label font-semibold text-light-secondary hover:underline">
              Log weight
            </Link>
          </div>
          {weightChartData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center text-sm text-light-on-surface-variant border border-dashed border-light-outline-variant rounded-xl p-6">
              <TrendingUp className="w-7 h-7 mb-2 text-light-outline" />
              <p>No weight entries logged yet. Add a check-in inside Progress Tracker.</p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E3E5" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="Weight"
                    stroke="#426900"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#B9F36A', stroke: '#101C2D' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
