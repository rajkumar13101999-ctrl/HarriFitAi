import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, Save, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  calculateTargets,
  FOOD_CATALOG,
  GOAL_LABELS,
  todayDateKey,
} from '../data/catalog';
import { fetchNutritionDay } from '../lib/firestoreService';
import { ActivityId, Gender, GoalId } from '../types';

export function ProteinCalculatorPage() {
  const { user, profile, isEmailVerified, saveProfile } = useAuth();

  const [age, setAge] = useState(profile?.age ? String(profile.age) : '26');
  const [gender, setGender] = useState<Gender>(profile?.gender || 'male');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ? String(profile.heightCm) : '172');
  const [weightKg, setWeightKg] = useState(
    profile?.currentWeightKg ? String(profile.currentWeightKg) : '72'
  );
  const [goal, setGoal] = useState<GoalId>(profile?.goal || 'fitness');
  const [activity, setActivity] = useState<ActivityId>(profile?.activity || 'moderate');
  const [proteinConsumed, setProteinConsumed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isEmailVerified) return;
    void (async () => {
      try {
        const res = await fetchNutritionDay(user.uid, todayDateKey());
        setProteinConsumed(res.summary.totalProtein);
      } catch {
        // Keep 0 if not logged yet
      }
    })();
  }, [user, isEmailVerified]);

  const result = calculateTargets({
    age: Number(age),
    gender,
    heightCm: Number(heightCm),
    weightKg: Number(weightKg),
    goal,
    activity,
  });

  const remainingG = Math.max(0, result.targetG - proteinConsumed);
  const consumedPct = Math.min(100, Math.round((proteinConsumed / result.targetG) * 100));

  const userDiet = profile?.dietMode;
  const foodSuggestions = FOOD_CATALOG.filter((f) => {
    if (userDiet === 'vegan') return f.isVegan;
    if (userDiet === 'veg') return f.isVeg;
    return true;
  })
    .sort((a, b) => b.protein - a.protein)
    .slice(0, 6);

  const handleSaveTargets = async () => {
    if (!user || !isEmailVerified) {
      setSavedMsg('Sign in and verify your email to save targets to your profile.');
      return;
    }
    setSaving(true);
    setSavedMsg(null);
    try {
      await saveProfile({
        fullName: profile?.fullName || user.displayName || 'Athlete',
        goal,
        activity,
        age: Number(age) || 26,
        gender,
        heightCm: Number(heightCm) || 172,
        currentWeightKg: Number(weightKg) || 70,
        dailyProteinTarget: result.targetG,
        dailyCalorieTarget: result.caloriesEst,
        onboardingComplete: profile?.onboardingComplete ?? false,
      });
      setSavedMsg('Targets saved to your profile and synced with your Dashboard!');
    } catch (err) {
      setSavedMsg(err instanceof Error ? err.message : 'Unable to save targets.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline font-bold text-2xl sm:text-3xl text-navy-brand">
            Protein &amp; Calorie Calculator
          </h2>
          <p className="text-sm text-light-on-surface-variant mt-1">
            Estimate daily targets based on body metrics, activity, and goal — synced with today&apos;s log.
          </p>
        </div>
        {!user && (
          <Link
            to="/auth?mode=register"
            className="px-4 py-2 rounded-xl bg-navy-brand text-lime-brand font-label text-xs font-semibold"
          >
            Create Account to Save
          </Link>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-bold text-lg text-navy-brand">Your Measurements</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-label font-semibold mb-1">Age (yrs)</label>
              <input
                type="number"
                min={13}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-semibold mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-label font-semibold mb-1">Height (cm)</label>
              <input
                type="number"
                min={100}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-label font-semibold mb-1">Weight (kg)</label>
              <input
                type="number"
                min={30}
                max={250}
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-label font-semibold mb-1">Fitness Goal</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as GoalId)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
              >
                {(Object.keys(GOAL_LABELS) as GoalId[]).map((g) => (
                  <option key={g} value={g}>
                    {GOAL_LABELS[g]}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-label font-semibold mb-1">Activity Level</label>
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value as ActivityId)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly active (1–3x/week)</option>
                <option value="moderate">Moderately active (3–5x/week)</option>
                <option value="active">Very active (6–7x/week)</option>
                <option value="athlete">Athlete / heavy physical work</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveTargets()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-navy-brand text-lime-brand font-label font-bold text-sm hover:bg-dark-surface-container cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Targets to Profile'}
          </button>

          {savedMsg && (
            <p className="text-xs text-success flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {savedMsg}
            </p>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-navy-brand text-white rounded-2xl p-6 border border-dark-outline-variant space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-label font-semibold uppercase tracking-wider text-lime-brand">
                Estimated Daily Targets
              </span>
              <span className="text-xs font-mono text-dark-primary">BMI {result.bmi}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant">
                <p className="text-xs text-dark-primary">Daily Protein Target</p>
                <p className="font-mono font-bold text-3xl text-lime-brand tabular-nums mt-1">
                  {result.targetG}g
                </p>
                <p className="text-[11px] text-dark-primary mt-1 tabular-nums">
                  Range: {result.lowG}g &ndash; {result.highG}g ({result.lowFactor}&ndash;{result.highFactor} g/kg)
                </p>
              </div>
              <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant">
                <p className="text-xs text-dark-primary">Daily Calories</p>
                <p className="font-mono font-bold text-3xl text-white tabular-nums mt-1">
                  {result.caloriesEst}
                </p>
                <p className="text-[11px] text-dark-primary mt-1 tabular-nums">
                  ~{result.perMealG}g protein / meal (4 meals)
                </p>
              </div>
            </div>

            {user && (
              <div className="pt-4 border-t border-dark-outline-variant">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-dark-primary">Today&apos;s Protein Progress</span>
                  <span className="font-mono text-lime-brand font-bold tabular-nums">
                    {proteinConsumed}g consumed &middot; {remainingG}g remaining
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-dark-surface-container overflow-hidden">
                  <div
                    className="h-full bg-lime-brand rounded-full transition-all"
                    style={{ width: `${consumedPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-warning" />
            <p>
              <strong>Important Notice:</strong> These protein and calorie figures are{' '}
              <em>general estimates</em> derived from standard formulas (Mifflin-St Jeor) and can
              vary significantly depending on individual metabolism, lean mass, medical history, and
              training intensity. Consult a registered dietitian or doctor for personalized clinical
              guidance.
            </p>
          </div>
        </div>
      </div>

      {/* Food-based Protein Suggestions */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-headline font-bold text-lg text-navy-brand inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-light-secondary" />
            Top High-Protein Food Suggestions ({userDiet || 'All Options'})
          </h3>
          {profile?.allergies && (
            <span className="text-xs text-warning font-label font-medium">
              Check allergy list: {profile.allergies}
            </span>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {foodSuggestions.map((f) => (
            <div
              key={f.id}
              className="p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low/60 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-navy-brand">{f.name}</p>
                <p className="text-xs text-light-on-surface-variant">
                  {f.serving} &middot; {f.calories} kcal
                </p>
              </div>
              <span className="font-mono font-bold text-base text-light-secondary tabular-nums shrink-0">
                {f.protein}g
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
