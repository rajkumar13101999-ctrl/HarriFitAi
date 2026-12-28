import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Camera,
  CheckCircle2,
  Dumbbell,
  History,
  Loader2,
  Play,
  Square,
  Trash2,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  todayDateKey,
  WORKOUT_LIBRARY,
} from '../data/catalog';
import {
  addWorkoutSession,
  deleteWorkoutSession,
  fetchWorkouts,
} from '../lib/firestoreService';
import {
  ExperienceLevel,
  MuscleCategory,
  WorkoutPlanDay,
  WorkoutSessionRecord,
} from '../types';
import { AITrainerPage } from './AITrainerPage';
import { WeeklyPlanPanel } from '../components/WeeklyPlanPanel';

type Tab = 'library' | 'schedule' | 'history' | 'form';
const LEVELS: ('all' | ExperienceLevel)[] = ['all', 'beginner', 'intermediate', 'advanced'];
const CATEGORIES: ('All' | MuscleCategory)[] = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Cardio',
];

export function WorkoutsPage() {
  const { user, profile, isEmailVerified } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as Tab) || 'library';

  const [tab, setTab] = useState<Tab>(
    ['library', 'schedule', 'history', 'form'].includes(initialTab) ? initialTab : 'library'
  );
  const [level, setLevel] = useState<'all' | ExperienceLevel>('all');
  const [category, setCategory] = useState<'All' | MuscleCategory>('All');
  const [history, setHistory] = useState<WorkoutSessionRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Active live workout session
  const [sessionActive, setSessionActive] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (!user || !isEmailVerified) return;
    setLoadingHistory(true);
    try {
      const list = await fetchWorkouts(user.uid);
      setHistory(list);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load workout history.');
    } finally {
      setLoadingHistory(false);
    }
  }, [user, isEmailVerified]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!sessionActive) return;
    const timer = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive]);

  const filtered = WORKOUT_LIBRARY.filter((ex) => {
    if (level !== 'all' && ex.level !== level) return false;
    if (category !== 'All' && ex.category !== category) return false;
    return true;
  });

  const handleTabChange = (next: Tab) => {
    setTab(next);
    setSearchParams(next === 'library' ? {} : { tab: next });
  };

  const toggleExerciseDone = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const startSession = () => {
    setSessionActive(true);
    setSecondsElapsed(0);
    setSessionTitle(
      category === 'All'
        ? `${level === 'all' ? 'Full-Body' : level} Session`
        : `${category} Focus`
    );
    setNotice(null);
  };

  const handleStartPlanDay = (day: WorkoutPlanDay) => {
    setSessionActive(true);
    setSecondsElapsed(0);
    setSessionTitle(`${day.day}: ${day.focus}`);
    setSessionNotes(day.exercises.map((e) => `${e.name} (${e.sets}×${e.reps})`).join(', ').slice(0, 480));
    setNotice(`Started "${day.focus}" from your AI weekly plan! Track time above and save when finished.`);
  };

  const completeAndSaveSession = async () => {
    if (!user || !isEmailVerified) {
      setNotice('Please verify your email address before saving workout sessions.');
      return;
    }
    setSaving(true);
    try {
      const durationMin = Math.max(1, Math.round(secondsElapsed / 60));
      const exDone = Math.max(1, completedIds.length);
      const caloriesEst = Math.round(durationMin * 6.5);
      await addWorkoutSession(user.uid, {
        title: sessionTitle.trim() || 'Custom Workout',
        category: category === 'All' ? 'Full Body' : category,
        level: level === 'all' ? profile?.experience || 'beginner' : level,
        durationMin,
        exercisesCompleted: completedIds.length,
        totalExercises: Math.max(exDone, filtered.length),
        caloriesBurned: caloriesEst,
        notes: sessionNotes.trim(),
        performedDate: todayDateKey(),
      });
      setSessionActive(false);
      setSecondsElapsed(0);
      setCompletedIds([]);
      setSessionNotes('');
      setNotice('Workout saved to your history!');
      await loadHistory();
      handleTabChange('history');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not save workout session.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    if (!user || !isEmailVerified) return;
    await deleteWorkoutSession(user.uid, id);
    await loadHistory();
  };

  const mins = Math.floor(secondsElapsed / 60);
  const secs = secondsElapsed % 60;

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-light-surface-container border border-light-outline-variant">
          {(
            [
              ['library', 'Exercise Library', Dumbbell],
              ['schedule', 'Weekly Schedule', Calendar],
              ['history', 'History', History],
              ['form', 'AI Form Coach', Video],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleTabChange(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-navy-brand text-lime-brand'
                  : 'text-light-on-surface-variant hover:text-navy-brand'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'library' && !sessionActive && (
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-xs sm:text-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Workout Timer
          </button>
        )}
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Live Session Bar */}
      {sessionActive && (
        <div className="bg-navy-brand text-white rounded-2xl p-5 border border-lime-brand/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-label font-semibold uppercase tracking-wider text-lime-brand">
              Active Workout Session
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-lg px-3 py-1.5 text-sm font-semibold text-white"
              />
              <span className="font-mono font-bold text-xl text-lime-brand tabular-nums">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              <span className="text-xs text-dark-primary tabular-nums">
                {completedIds.length} exercises marked done
              </span>
            </div>
            <input
              type="text"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Optional session notes (weights used, energy level...)"
              className="w-full md:w-96 mt-2 bg-dark-surface-container border border-dark-outline-variant rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-dark-primary/60"
            />
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSessionActive(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-dark-outline-variant text-xs font-label font-semibold text-dark-primary hover:text-white cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void completeAndSaveSession()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand text-xs font-label font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Complete &amp; Save
            </button>
          </div>
        </div>
      )}

      {tab === 'library' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold capitalize cursor-pointer ${
                    level === lv
                      ? 'bg-navy-brand text-lime-brand'
                      : 'bg-light-surface-container text-navy-brand hover:bg-light-surface-container-high'
                  }`}
                >
                  {lv === 'all' ? 'All Levels' : lv}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer ${
                    category === cat
                      ? 'bg-lime-brand text-on-lime-brand'
                      : 'border border-light-outline-variant bg-white text-navy-brand hover:bg-light-surface-container'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((ex) => {
              const done = completedIds.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between gap-3 transition-colors ${
                    done
                      ? 'bg-green-50 border-success/50'
                      : 'bg-light-surface-container-lowest border-light-outline-variant'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-label font-semibold uppercase tracking-wide">
                      <span className="text-light-secondary">{ex.category}</span>
                      <span className="text-light-on-surface-variant capitalize">{ex.level}</span>
                    </div>
                    <h3 className="font-headline font-bold text-lg text-navy-brand mt-1">
                      {ex.name}
                    </h3>
                    <p className="text-xs font-mono text-light-on-surface-variant mt-1">
                      {ex.sets} sets &times; {ex.reps} &middot; Rest {ex.restSec}s &middot; ~{ex.durationMin} min
                    </p>
                    <p className="text-xs text-light-on-surface-variant mt-1">
                      Equipment: <strong>{ex.equipment}</strong>
                    </p>
                    <p className="text-sm text-light-on-surface-variant mt-2 leading-relaxed">
                      {ex.description}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExerciseDone(ex.id)}
                      className={`flex-1 py-2 rounded-lg font-label text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        done
                          ? 'bg-success text-white'
                          : 'bg-navy-brand text-white hover:bg-dark-surface-container'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {done ? 'Completed' : 'Mark Done'}
                    </button>
                    <Link
                      to={`/form-coach?exercise=${encodeURIComponent(ex.name)}`}
                      className="px-3 py-2 rounded-lg border border-light-outline-variant bg-white hover:bg-lime-brand hover:text-on-lime-brand hover:border-lime-brand text-navy-brand font-label text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      title={`Open AI Form Coach for ${ex.name}`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Coach Form
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'schedule' && <WeeklyPlanPanel onStartDay={handleStartPlanDay} />}

      {tab === 'history' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          {loadingHistory ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-light-on-surface-variant">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading workout history...
            </div>
          ) : history.length === 0 ? (
            <div className="py-14 px-6 text-center text-sm text-light-on-surface-variant">
              <Dumbbell className="w-8 h-8 mx-auto mb-2 text-light-outline" />
              <p>No completed workouts logged yet. Start a workout timer to save your first session!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Workout</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Exercises</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {history.map((w) => (
                    <tr key={w.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                        {w.performedDate}
                      </td>
                      <td className="py-3 px-4 font-semibold text-navy-brand">
                        {w.title}
                        {w.notes && (
                          <p className="text-xs font-normal text-light-on-surface-variant">{w.notes}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 capitalize text-xs">{w.category} &middot; {w.level}</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{w.durationMin} min</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        {w.exercisesCompleted} done
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteWorkout(w.id)}
                          aria-label={`Delete ${w.title}`}
                          className="p-1.5 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'form' && <AITrainerPage />}
    </div>
  );
}
