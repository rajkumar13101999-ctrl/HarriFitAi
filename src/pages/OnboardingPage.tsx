import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { calculateTargets, GOAL_LABELS, todayDateKey } from '../data/catalog';
import { addProgressRecord } from '../lib/firestoreService';
import { ActivityId, DietMode, ExperienceLevel, Gender, GoalId, WorkoutPref } from '../types';

export function OnboardingPage() {
  const { user, profile, isEmailVerified, saveProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(
    profile?.fullName || user?.displayName || ''
  );
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '26');
  const [gender, setGender] = useState<Gender>(profile?.gender || 'male');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ? String(profile.heightCm) : '172');
  const [currentWeightKg, setCurrentWeightKg] = useState(
    profile?.currentWeightKg ? String(profile.currentWeightKg) : '72'
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    profile?.targetWeightKg ? String(profile.targetWeightKg) : '68'
  );
  const [goal, setGoal] = useState<GoalId>(profile?.goal || 'fitness');
  const [experience, setExperience] = useState<ExperienceLevel>(
    profile?.experience || 'beginner'
  );
  const [workoutPref, setWorkoutPref] = useState<WorkoutPref>(profile?.workoutPref || 'gym');
  const [equipment, setEquipment] = useState(
    profile?.equipment || 'Dumbbells, Barbell, Pull-up bar'
  );
  const [dietMode, setDietMode] = useState<DietMode>(profile?.dietMode || 'nonveg');
  const [activity, setActivity] = useState<ActivityId>(profile?.activity || 'moderate');
  const [allergies, setAllergies] = useState(profile?.allergies || '');

  const previewTargets = calculateTargets({
    age: Number(age),
    gender,
    heightCm: Number(heightCm),
    weightKg: Number(currentWeightKg),
    goal,
    activity,
  });

  const handleFinish = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isEmailVerified) {
      setError('Please verify your email address using the banner above before saving your profile.');
      return;
    }
    setSaving(true);
    try {
      const weight = Number(currentWeightKg) || 70;
      await saveProfile({
        fullName: fullName.trim() || 'Athlete',
        age: Number(age) || 26,
        gender,
        heightCm: Number(heightCm) || 172,
        currentWeightKg: weight,
        targetWeightKg: Number(targetWeightKg) || weight,
        goal,
        experience,
        workoutPref,
        equipment: equipment.trim(),
        dietMode,
        activity,
        allergies: allergies.trim(),
        dailyCalorieTarget: previewTargets.caloriesEst,
        dailyProteinTarget: previewTargets.targetG,
        waterTargetLiters: 3.0,
        notificationsEnabled: true,
        onboardingComplete: true,
      });
      if (user) {
        await addProgressRecord(user.uid, {
          recordedDate: todayDateKey(),
          weightKg: weight,
          notes: 'Starting weight from onboarding',
        });
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-label font-semibold uppercase tracking-wider text-light-secondary">
              Personalization Step {step} of 3
            </p>
            <h2 className="font-headline font-bold text-2xl text-navy-brand mt-1">
              {step === 1
                ? 'Tell us about your body'
                : step === 2
                ? 'Training goals & equipment'
                : 'Nutrition, activity & allergies'}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s <= step ? 'w-8 bg-lime-brand' : 'w-4 bg-light-surface-container-high'
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-light-error-container text-light-on-error-container text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleFinish} className="space-y-5">
          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-label font-semibold mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">Age (years)</label>
                <input
                  type="number"
                  min={13}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  min={30}
                  max={300}
                  step="0.1"
                  required
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-label font-semibold mb-1.5">
                  Target Weight (kg)
                </label>
                <input
                  type="number"
                  min={30}
                  max={300}
                  step="0.1"
                  required
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm tabular-nums"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-label font-semibold mb-2">
                  Primary Fitness Goal
                </label>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(Object.keys(GOAL_LABELS) as GoalId[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`p-3 rounded-xl border text-left font-label text-sm font-semibold cursor-pointer transition-colors ${
                        goal === g
                          ? 'bg-navy-brand text-lime-brand border-navy-brand'
                          : 'bg-white text-navy-brand border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {GOAL_LABELS[g]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label font-semibold mb-1.5">
                    Fitness Experience
                  </label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
                  >
                    <option value="beginner">Beginner (0–6 months)</option>
                    <option value="intermediate">Intermediate (6–24 months)</option>
                    <option value="advanced">Advanced (2+ years)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-label font-semibold mb-1.5">
                    Workout Preference
                  </label>
                  <select
                    value={workoutPref}
                    onChange={(e) => setWorkoutPref(e.target.value as WorkoutPref)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
                  >
                    <option value="home">Home Workouts</option>
                    <option value="gym">Gym Training</option>
                    <option value="both">Both Home &amp; Gym</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">
                  Available Equipment
                </label>
                <input
                  type="text"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="e.g. Bodyweight only, Dumbbells, Resistance bands, Full gym"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label font-semibold mb-1.5">
                    Dietary Preference
                  </label>
                  <select
                    value={dietMode}
                    onChange={(e) => setDietMode(e.target.value as DietMode)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="nonveg">Non-Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-label font-semibold mb-1.5">
                    Daily Activity Level
                  </label>
                  <select
                    value={activity}
                    onChange={(e) => setActivity(e.target.value as ActivityId)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm bg-white"
                  >
                    <option value="sedentary">Sedentary (desk job, minimal exercise)</option>
                    <option value="light">Lightly active (1–3 days/week)</option>
                    <option value="moderate">Moderately active (3–5 days/week)</option>
                    <option value="active">Very active (6–7 days/week)</option>
                    <option value="athlete">Athlete / heavy physical work</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-label font-semibold mb-1.5">
                  Food Allergies &amp; Restrictions (optional)
                </label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g. Peanuts, Lactose intolerance, Gluten-free"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant text-sm"
                />
              </div>

              {/* Estimated Targets Preview */}
              <div className="p-5 rounded-2xl bg-navy-brand text-white border border-dark-outline-variant">
                <div className="flex items-center gap-2 text-lime-brand text-xs font-label font-semibold mb-3">
                  <Sparkles className="w-4 h-4" />
                  Estimated Starting Targets (Mifflin-St Jeor estimate)
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-dark-primary">Daily Calories</p>
                    <p className="font-mono font-bold text-xl tabular-nums mt-0.5">
                      {previewTargets.caloriesEst}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-dark-primary">Daily Protein</p>
                    <p className="font-mono font-bold text-xl text-lime-brand tabular-nums mt-0.5">
                      {previewTargets.targetG}g
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-dark-primary">BMI Estimate</p>
                    <p className="font-mono font-bold text-xl tabular-nums mt-0.5">
                      {previewTargets.bmi}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-dark-primary mt-3">
                  These are general estimates and can be adjusted anytime inside your Profile or
                  Protein Calculator.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-light-outline-variant">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant text-sm font-label font-semibold hover:bg-light-surface-container cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="text-xs font-label font-medium text-light-on-surface-variant hover:underline cursor-pointer"
              >
                Skip for now
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-brand text-white text-sm font-label font-semibold hover:bg-dark-surface-container cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-lime-brand text-on-lime-brand text-sm font-label font-bold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Save &amp; Launch Dashboard
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
