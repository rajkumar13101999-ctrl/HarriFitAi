import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  computeProfileContext,
  GOAL_LABELS,
  WEEKLY_SCHEDULE_TEMPLATE,
} from '../data/catalog';
import {
  fetchWeeklyWorkoutPlan,
  saveWeeklyWorkoutPlan,
} from '../lib/firestoreService';
import { WeeklyWorkoutPlan, WorkoutPlanDay } from '../types';

interface WeeklyPlanPanelProps {
  onStartDay?: (day: WorkoutPlanDay) => void;
}

export function WeeklyPlanPanel({ onStartDay }: WeeklyPlanPanelProps) {
  const { user, profile, isEmailVerified } = useAuth();
  const [plan, setPlan] = useState<WeeklyWorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Customization options
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionDurationMin, setSessionDurationMin] = useState(45);
  const [focusNotes, setFocusNotes] = useState('');

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const [selectedDayName, setSelectedDayName] = useState(todayName);

  const loadPlan = useCallback(async () => {
    if (!user || !isEmailVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const saved = await fetchWeeklyWorkoutPlan(user.uid);
      if (saved) {
        setPlan(saved);
        setDaysPerWeek(saved.daysPerWeek || 4);
        setSessionDurationMin(saved.sessionDurationMin || 45);
        const matchToday = saved.days.find(
          (d) => d.day.toLowerCase() === todayName.toLowerCase()
        );
        setSelectedDayName(matchToday ? matchToday.day : saved.days[0]?.day || todayName);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your saved workout plan.');
    } finally {
      setLoading(false);
    }
  }, [user, isEmailVerified, todayName]);

  useEffect(() => {
    void loadPlan();
  }, [loadPlan]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const ctx = computeProfileContext(profile, {
        proteinConsumed: 0,
        caloriesConsumed: 0,
        waterLiters: 0,
        workoutsDone: 0,
      });

      const res = await fetch('/api/harry/workout-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: ctx,
          daysPerWeek,
          sessionDurationMin,
          focusNotes: focusNotes.trim(),
        }),
      });
      const data = (await res.json()) as WeeklyWorkoutPlan & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not generate your weekly plan.');

      const generatedPlan: WeeklyWorkoutPlan = {
        planName: data.planName,
        summary: data.summary,
        weeklySplitType: data.weeklySplitType,
        coachNote: data.coachNote,
        daysPerWeek: data.daysPerWeek || daysPerWeek,
        sessionDurationMin: data.sessionDurationMin || sessionDurationMin,
        days: data.days,
        generatedAt: data.generatedAt || new Date().toISOString(),
      };

      setPlan(generatedPlan);
      const matchToday = generatedPlan.days.find(
        (d) => d.day.toLowerCase() === todayName.toLowerCase()
      );
      setSelectedDayName(matchToday ? matchToday.day : generatedPlan.days[0]?.day || todayName);

      if (user && isEmailVerified) {
        await saveWeeklyWorkoutPlan(user.uid, generatedPlan);
        setNotice('Personalized weekly workout plan created and saved to your account.');
      } else {
        setNotice('Plan generated! Verify your email to save it permanently across devices.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed generating workout plan.');
    } finally {
      setGenerating(false);
    }
  };

  const activeDay =
    plan?.days.find((d) => d.day.toLowerCase() === selectedDayName.toLowerCase()) ||
    plan?.days[0];

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-navy-brand">
        <Loader2 className="w-7 h-7 animate-spin text-light-secondary" />
        <p className="text-sm font-label text-light-on-surface-variant">
          Loading your weekly workout plan...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Generator Controls Card */}
      <div className="bg-navy-brand text-white rounded-2xl p-6 border border-dark-outline-variant space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-lime-brand text-xs font-label font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Powered by Gemini AI
            </div>
            <h2 className="font-headline font-bold text-2xl">
              {plan ? plan.planName : 'Personalized Weekly Workout Plan'}
            </h2>
            <p className="text-sm text-dark-primary max-w-2xl">
              {plan
                ? plan.summary
                : `Tailored for ${GOAL_LABELS[profile?.goal || 'fitness']} · ${
                    profile?.experience || 'beginner'
                  } level · ${profile?.workoutPref || 'gym'} (${
                    profile?.equipment || 'standard equipment'
                  }).`}
            </p>
          </div>
          {plan && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-xs font-mono text-lime-brand whitespace-nowrap self-start">
              {plan.weeklySplitType}
            </span>
          )}
        </div>

        {/* Profile & Customization Row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-2 border-t border-dark-outline-variant">
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-label font-semibold text-dark-primary mb-1">
              Training Days / Week
            </label>
            <select
              value={daysPerWeek}
              onChange={(e) => setDaysPerWeek(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-sm text-white"
            >
              <option value={3}>3 days / week</option>
              <option value={4}>4 days / week</option>
              <option value={5}>5 days / week</option>
              <option value={6}>6 days / week</option>
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-label font-semibold text-dark-primary mb-1">
              Session Length
            </label>
            <select
              value={sessionDurationMin}
              onChange={(e) => setSessionDurationMin(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-sm text-white"
            >
              <option value={25}>~25 min (Quick)</option>
              <option value={40}>~40 min (Standard)</option>
              <option value={50}>~50 min (Balanced)</option>
              <option value={65}>~65 min (Extended)</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-[11px] font-label font-semibold text-dark-primary mb-1">
              Optional Focus Notes
            </label>
            <input
              type="text"
              value={focusNotes}
              onChange={(e) => setFocusNotes(e.target.value)}
              placeholder="e.g. knee-friendly, extra core, upper-body focus"
              className="w-full px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-sm text-white placeholder:text-dark-primary/50"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-2 flex items-end">
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : plan ? (
                <RefreshCw className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {generating ? 'Building...' : plan ? 'Regenerate' : 'Generate Plan'}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-dark-primary/80 flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-lime-brand shrink-0" />
          Profile synced: <strong>{GOAL_LABELS[profile?.goal || 'fitness']}</strong> &middot;{' '}
          <span className="capitalize">{profile?.experience || 'beginner'}</span> &middot;{' '}
          <span className="capitalize">{profile?.workoutPref || 'gym'}</span> &middot;{' '}
          <span>{profile?.equipment || 'standard gym equipment'}</span>. General fitness guidance only.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-light-error-container text-light-on-error-container text-xs">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Active Personalized Plan */}
      {plan ? (
        <div className="space-y-5">
          {/* 7-Day Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {plan.days.map((d) => {
              const isToday = d.day.toLowerCase() === todayName.toLowerCase();
              const isSelected = d.day.toLowerCase() === activeDay?.day.toLowerCase();
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDayName(d.day)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-navy-brand text-white border-lime-brand ring-1 ring-lime-brand'
                      : 'bg-light-surface-container-lowest text-navy-brand border-light-outline-variant hover:border-navy-brand/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-label text-xs font-bold">{d.day.slice(0, 3)}</span>
                    {isToday && (
                      <span
                        className={`text-[9px] font-label font-bold uppercase px-1.5 py-0.5 rounded ${
                          isSelected ? 'bg-lime-brand text-on-lime-brand' : 'bg-lime-brand/40 text-navy-brand'
                        }`}
                      >
                        Today
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] line-clamp-2 leading-snug ${
                      isSelected ? 'text-dark-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {d.isRestDay ? 'Recovery / Rest' : d.focus}
                  </p>
                  <span
                    className={`mt-auto inline-flex items-center gap-1 text-[10px] font-mono tabular-nums ${
                      isSelected ? 'text-lime-brand' : 'text-light-secondary'
                    }`}
                  >
                    {d.isRestDay ? <Sun className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {d.durationMin > 0 ? `${d.durationMin}m` : 'Rest'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail */}
          {activeDay && (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
                <div>
                  <div className="flex items-center gap-2 text-xs font-label font-bold uppercase tracking-wider text-light-secondary">
                    {activeDay.isRestDay ? <Sun className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
                    {activeDay.day} {activeDay.isRestDay ? '· Recovery Day' : '· Training Day'}
                  </div>
                  <h3 className="font-headline font-bold text-2xl text-navy-brand mt-1">
                    {activeDay.focus}
                  </h3>
                  <p className="text-xs font-mono text-light-on-surface-variant mt-1 tabular-nums">
                    Estimated duration: {activeDay.durationMin > 0 ? `${activeDay.durationMin} min` : 'Full Rest'} &middot;{' '}
                    {activeDay.exercises.length}{' '}
                    {activeDay.isRestDay ? 'suggested recovery activities' : 'exercises'}
                  </p>
                </div>

                {!activeDay.isRestDay && onStartDay && (
                  <button
                    type="button"
                    onClick={() => onStartDay(activeDay)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Start This Workout
                  </button>
                )}
              </div>

              {activeDay.warmup && (
                <div className="p-3.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-xs">
                  <span className="font-label font-bold text-navy-brand uppercase tracking-wide mr-1.5 inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-warning" /> Warm-up:
                  </span>
                  <span className="text-light-on-surface-variant">{activeDay.warmup}</span>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                    <tr>
                      <th className="py-2.5 px-3">Exercise</th>
                      <th className="py-2.5 px-3">Sets</th>
                      <th className="py-2.5 px-3">Reps / Time</th>
                      <th className="py-2.5 px-3">Rest</th>
                      <th className="py-2.5 px-3">Coach Cue</th>
                      <th className="py-2.5 px-3 text-right">Form</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {activeDay.exercises.map((ex, idx) => (
                      <tr key={`${ex.name}-${idx}`} className="hover:bg-light-surface-container-low/40">
                        <td className="py-3 px-3 font-semibold text-navy-brand">{ex.name}</td>
                        <td className="py-3 px-3 font-mono text-xs tabular-nums">{ex.sets}</td>
                        <td className="py-3 px-3 font-mono text-xs tabular-nums">{ex.reps}</td>
                        <td className="py-3 px-3 font-mono text-xs tabular-nums">
                          {ex.restSec > 0 ? `${ex.restSec}s` : '—'}
                        </td>
                        <td className="py-3 px-3 text-xs text-light-on-surface-variant">
                          {ex.tip || 'Move with controlled tempo and full range of motion.'}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            to={`/form-coach?exercise=${encodeURIComponent(ex.name)}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant text-[11px] font-label font-semibold text-navy-brand hover:bg-lime-brand hover:border-lime-brand whitespace-nowrap"
                          >
                            <Camera className="w-3 h-3" />
                            Coach
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {activeDay.cooldown && (
                <div className="p-3.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-xs">
                  <span className="font-label font-bold text-navy-brand uppercase tracking-wide mr-1.5">
                    Cool-down:
                  </span>
                  <span className="text-light-on-surface-variant">{activeDay.cooldown}</span>
                </div>
              )}
            </div>
          )}

          {plan.coachNote && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              <strong className="font-label uppercase tracking-wide mr-1.5">Coach Note:</strong>
              {plan.coachNote}
              {plan.generatedAt && (
                <span className="block mt-1 opacity-75">
                  Saved {new Date(plan.generatedAt).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Default Fallback Template until AI plan is generated */
        <div className="space-y-3">
          <p className="text-xs font-label font-semibold uppercase tracking-wider text-light-on-surface-variant">
            Default Starting Template (click Generate Plan above to personalize with Gemini)
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WEEKLY_SCHEDULE_TEMPLATE.map((item) => (
              <div
                key={item.day}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-base text-navy-brand">
                    {item.day}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-light-secondary font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    {item.duration}
                  </span>
                </div>
                <p className="text-sm text-light-on-surface-variant">{item.focus}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
