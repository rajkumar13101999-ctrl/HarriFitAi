import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Crown,
  Download,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { calculateTargets, GOAL_LABELS } from '../data/catalog';
import {
  fetchProgressRecords,
  fetchSubscription,
  fetchWorkouts,
  saveSubscription,
} from '../lib/firestoreService';
import {
  ActivityId,
  DietMode,
  ExperienceLevel,
  Gender,
  GoalId,
  WorkoutPref,
} from '../types';

export function ProfilePage() {
  const { user, profile, isEmailVerified, saveProfile, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [gender, setGender] = useState<Gender>(profile?.gender || 'male');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ? String(profile.heightCm) : '');
  const [currentWeightKg, setCurrentWeightKg] = useState(
    profile?.currentWeightKg ? String(profile.currentWeightKg) : ''
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    profile?.targetWeightKg ? String(profile.targetWeightKg) : ''
  );
  const [goal, setGoal] = useState<GoalId>(profile?.goal || 'fitness');
  const [experience, setExperience] = useState<ExperienceLevel>(
    profile?.experience || 'beginner'
  );
  const [workoutPref, setWorkoutPref] = useState<WorkoutPref>(profile?.workoutPref || 'gym');
  const [equipment, setEquipment] = useState(profile?.equipment || '');
  const [dietMode, setDietMode] = useState<DietMode>(profile?.dietMode || 'nonveg');
  const [activity, setActivity] = useState<ActivityId>(profile?.activity || 'moderate');
  const [allergies, setAllergies] = useState(profile?.allergies || '');
  const [waterTargetLiters, setWaterTargetLiters] = useState(
    String(profile?.waterTargetLiters || 3.0)
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.notificationsEnabled ?? true
  );
  const [plan, setPlan] = useState<'free' | 'pro'>(profile?.subscriptionTier || 'free');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isEmailVerified) return;
    void (async () => {
      try {
        const sub = await fetchSubscription(user.uid);
        if (sub?.plan) setPlan(sub.plan);
      } catch {
        // Default stays free
      }
    })();
  }, [user, isEmailVerified]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmailVerified) {
      setNotice('Please verify your email address before saving profile updates.');
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const calc = calculateTargets({
        age: Number(age) || 26,
        gender,
        heightCm: Number(heightCm) || 172,
        weightKg: Number(currentWeightKg) || 70,
        goal,
        activity,
      });
      await saveProfile({
        fullName: fullName.trim() || 'Athlete',
        age: age ? Number(age) : undefined,
        gender,
        heightCm: heightCm ? Number(heightCm) : undefined,
        currentWeightKg: currentWeightKg ? Number(currentWeightKg) : undefined,
        targetWeightKg: targetWeightKg ? Number(targetWeightKg) : undefined,
        goal,
        experience,
        workoutPref,
        equipment,
        dietMode,
        activity,
        allergies,
        waterTargetLiters: Number(waterTargetLiters) || 3.0,
        dailyCalorieTarget: calc.caloriesEst,
        dailyProteinTarget: calc.targetG,
        notificationsEnabled,
        onboardingComplete: true,
      });
      setNotice('Profile saved and daily targets recalculated!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchPlan = async (nextPlan: 'free' | 'pro') => {
    if (!user || !isEmailVerified) return;
    setNotice(null);
    try {
      await saveSubscription(user.uid, nextPlan, 'active');
      setPlan(nextPlan);
      await refreshProfile();
      setNotice(
        nextPlan === 'pro'
          ? 'Upgraded preview to HARRYFIT Pro (no billing collected).'
          : 'Switched back to Free plan.'
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not update subscription.');
    }
  };

  const handleExportJson = async () => {
    if (!user || !isEmailVerified) return;
    setExporting(true);
    try {
      const [workouts, progress] = await Promise.all([
        fetchWorkouts(user.uid),
        fetchProgressRecords(user.uid),
      ]);
      const payload = {
        exportedAt: new Date().toISOString(),
        profile,
        workouts,
        progress,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `harryfit-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not export your data.');
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Card */}
      <div className="bg-navy-brand text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-dark-outline-variant">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-lime-brand text-on-lime-brand flex items-center justify-center font-headline font-bold text-2xl">
            {(profile?.fullName || user?.email || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl">
              {profile?.fullName || user?.displayName || 'HARRYFIT Member'}
            </h2>
            <p className="text-xs text-dark-primary">{user?.email}</p>
            <p className="text-[11px] mt-1 inline-flex items-center gap-1.5 text-lime-brand font-label font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isEmailVerified ? 'Email Verified' : 'Pending Email Verification'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dark-outline-variant text-xs font-label font-semibold text-white hover:bg-dark-surface-container cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          {notice}
        </div>
      )}

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 space-y-5"
      >
        <h3 className="font-headline font-bold text-lg text-navy-brand">
          Fitness Profile &amp; Preferences
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-label font-semibold mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Age</label>
            <input
              type="number"
              min={13}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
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
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Current Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={currentWeightKg}
              onChange={(e) => setCurrentWeightKg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Target Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as GoalId)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
            >
              {(Object.keys(GOAL_LABELS) as GoalId[]).map((g) => (
                <option key={g} value={g}>
                  {GOAL_LABELS[g]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Experience</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Workout Preference</label>
            <select
              value={workoutPref}
              onChange={(e) => setWorkoutPref(e.target.value as WorkoutPref)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
            >
              <option value="home">Home</option>
              <option value="gym">Gym</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Diet Mode</label>
            <select
              value={dietMode}
              onChange={(e) => setDietMode(e.target.value as DietMode)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
            >
              <option value="veg">Vegetarian</option>
              <option value="nonveg">Non-Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="vegan">Vegan</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Activity Level</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityId)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm bg-white"
            >
              <option value="sedentary">Sedentary</option>
              <option value="light">Lightly active</option>
              <option value="moderate">Moderately active</option>
              <option value="active">Very active</option>
              <option value="athlete">Athlete</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Water Goal (L/day)</label>
            <input
              type="number"
              step="0.25"
              min={1}
              max={10}
              value={waterTargetLiters}
              onChange={(e) => setWaterTargetLiters(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-label font-semibold mb-1">Available Equipment</label>
            <input
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-label font-semibold mb-1">
              Food Allergies &amp; Restrictions
            </label>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g. Peanuts, Lactose intolerance, Gluten-free"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-navy-brand">
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => setNotificationsEnabled(e.target.checked)}
          />
          Enable daily workout &amp; hydration reminder preferences
        </label>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </form>

      {/* Subscription Tier */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div
          className={`rounded-2xl p-6 border ${
            plan === 'free'
              ? 'bg-navy-brand text-white border-lime-brand'
              : 'bg-light-surface-container-lowest border-light-outline-variant'
          }`}
        >
          <p className="font-headline font-bold text-lg">Free Plan</p>
          <p className="font-mono font-bold text-2xl mt-1">₹0 / month</p>
          <p className="text-xs opacity-80 mt-2">
            Workouts, nutrition log, protein calculator, progress charts, and AI coaching.
          </p>
          <button
            type="button"
            disabled={plan === 'free'}
            onClick={() => void handleSwitchPlan('free')}
            className="mt-4 px-4 py-2 rounded-lg border border-current text-xs font-label font-semibold disabled:opacity-60 cursor-pointer"
          >
            {plan === 'free' ? 'Current Plan' : 'Switch to Free'}
          </button>
        </div>

        <div
          className={`rounded-2xl p-6 border ${
            plan === 'pro'
              ? 'bg-navy-brand text-white border-lime-brand'
              : 'bg-light-surface-container-lowest border-light-outline-variant'
          }`}
        >
          <p className="font-headline font-bold text-lg inline-flex items-center gap-2">
            <Crown className="w-4 h-4 text-lime-brand" /> HARRYFIT Pro
          </p>
          <p className="font-mono font-bold text-2xl mt-1">₹499 / month</p>
          <p className="text-xs opacity-80 mt-2">
            Preview tier with priority custom plan exports and extended AI coaching history. (No
            live billing collected in sandbox.)
          </p>
          <button
            type="button"
            disabled={plan === 'pro'}
            onClick={() => void handleSwitchPlan('pro')}
            className="mt-4 px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand text-xs font-label font-bold disabled:opacity-60 cursor-pointer"
          >
            {plan === 'pro' ? 'Current Plan' : 'Preview Pro Plan'}
          </button>
        </div>
      </div>

      {/* Privacy & Data Export */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-headline font-bold text-base text-navy-brand">
            Privacy &amp; Data Export
          </h3>
          <p className="text-xs text-light-on-surface-variant mt-1">
            Download a JSON backup of your profile, workout sessions, and progress records.
          </p>
        </div>
        <button
          type="button"
          disabled={exporting || !isEmailVerified}
          onClick={() => void handleExportJson()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-brand text-white text-xs font-label font-semibold hover:bg-dark-surface-container disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-lime-brand" />
          {exporting ? 'Exporting...' : 'Export My Data (JSON)'}
        </button>
      </div>
    </div>
  );
}
