import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Loader2,
  MessageSquarePlus,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { computeProfileContext, todayDateKey } from '../data/catalog';
import { Link } from 'react-router-dom';
import {
  addConversationMessage,
  addNutritionEntry,
  createConversation,
  deleteConversation,
  fetchConversations,
  fetchMessages,
  fetchNutritionDay,
  fetchWorkouts,
  saveWeeklyWorkoutPlan,
} from '../lib/firestoreService';
import {
  ConversationMessage,
  ConversationThread,
  MealType,
  WeeklyWorkoutPlan,
} from '../types';

const SUGGESTED_PROMPTS = [
  'Create my weekly workout plan.',
  'Calculate my daily protein requirement.',
  'Suggest a diet for muscle gain.',
  'Help me lose weight safely.',
  'What should I eat after a workout?',
];

interface MealPlanItem {
  mealType: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isVeg: boolean;
}

export function AICoachPage() {
  const { user, profile, isEmailVerified } = useAuth();
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState<'workout' | 'meal' | null>(null);
  const [workoutPlan, setWorkoutPlan] = useState<WeeklyWorkoutPlan | null>(null);
  const [planSaved, setPlanSaved] = useState(false);
  const [mealPlan, setMealPlan] = useState<MealPlanItem[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [stats, setStats] = useState({
    proteinConsumed: 0,
    caloriesConsumed: 0,
    waterLiters: 0,
    workoutsDone: 0,
  });

  const endRef = useRef<HTMLDivElement | null>(null);

  const loadContextAndThreads = useCallback(async () => {
    if (!user || !isEmailVerified) return;
    try {
      const [convList, todayNut, wList] = await Promise.all([
        fetchConversations(user.uid),
        fetchNutritionDay(user.uid, todayDateKey()),
        fetchWorkouts(user.uid),
      ]);
      setStats({
        proteinConsumed: todayNut.summary.totalProtein,
        caloriesConsumed: todayNut.summary.totalCalories,
        waterLiters: todayNut.summary.waterLiters,
        workoutsDone: wList.length,
      });
      setThreads(convList);
      if (convList.length > 0 && !activeId) {
        setActiveId(convList[0].id);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load coaching history.');
    }
  }, [user, isEmailVerified, activeId]);

  useEffect(() => {
    void loadContextAndThreads();
  }, [loadContextAndThreads]);

  useEffect(() => {
    if (!user || !isEmailVerified || !activeId) {
      setMessages([]);
      return;
    }
    void (async () => {
      try {
        const list = await fetchMessages(user.uid, activeId);
        setMessages(list);
      } catch (err) {
        setNotice(err instanceof Error ? err.message : 'Could not load conversation messages.');
      }
    })();
  }, [user, isEmailVerified, activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleNewThread = async () => {
    if (!user || !isEmailVerified) return;
    const id = await createConversation(user.uid, `Session ${new Date().toLocaleDateString('en-IN')}`);
    const list = await fetchConversations(user.uid);
    setThreads(list);
    setActiveId(id);
    setMessages([]);
    setWorkoutPlan(null);
    setMealPlan(null);
  };

  const handleDeleteThread = async (id: string) => {
    if (!user || !isEmailVerified) return;
    await deleteConversation(user.uid, id);
    const list = await fetchConversations(user.uid);
    setThreads(list);
    if (activeId === id) {
      setActiveId(list[0]?.id || null);
      setMessages([]);
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setNotice(null);
    setSending(true);
    setInput('');

    let currentThreadId = activeId;
    try {
      if (user && isEmailVerified && !currentThreadId) {
        currentThreadId = await createConversation(user.uid, trimmed.slice(0, 48));
        setActiveId(currentThreadId);
        const list = await fetchConversations(user.uid);
        setThreads(list);
      }

      const tempUserMsg: ConversationMessage = {
        id: `temp-u-${Date.now()}`,
        ownerId: user?.uid || 'guest',
        role: 'user',
        text: trimmed,
      };
      const updated = [...messages, tempUserMsg];
      setMessages(updated);

      if (user && isEmailVerified && currentThreadId) {
        await addConversationMessage(user.uid, currentThreadId, 'user', trimmed);
      }

      const ctx = computeProfileContext(profile, stats);
      const res = await fetch('/api/harry/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updated.slice(-10).map((m) => ({ role: m.role, text: m.text })),
          context: ctx,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'AI Coach is temporarily unavailable.');

      const replyText = data.reply || 'Stay consistent with progressive training and balanced whole foods!';
      if (user && isEmailVerified && currentThreadId) {
        await addConversationMessage(user.uid, currentThreadId, 'assistant', replyText);
        const freshMsgs = await fetchMessages(user.uid, currentThreadId);
        setMessages(freshMsgs);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `temp-a-${Date.now()}`, ownerId: 'guest', role: 'assistant', text: replyText },
        ]);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed communicating with AI Coach.');
    } finally {
      setSending(false);
    }
  };

  const generateWorkoutPlan = async () => {
    setGenerating('workout');
    setNotice(null);
    setMealPlan(null);
    setPlanSaved(false);
    try {
      const ctx = computeProfileContext(profile, stats);
      const res = await fetch('/api/harry/workout-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: ctx, daysPerWeek: 4, sessionDurationMin: 45 }),
      });
      const data = (await res.json()) as WeeklyWorkoutPlan & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not generate workout plan.');
      if (!Array.isArray(data.days) || data.days.length === 0) {
        throw new Error('Incomplete plan returned. Please try again.');
      }
      setWorkoutPlan(data);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed generating workout plan.');
    } finally {
      setGenerating(null);
    }
  };

  const handleSaveActivePlan = async () => {
    if (!user || !isEmailVerified || !workoutPlan) {
      setNotice('Please verify your email to save this plan to your Weekly Schedule.');
      return;
    }
    try {
      await saveWeeklyWorkoutPlan(user.uid, workoutPlan);
      setPlanSaved(true);
      setNotice('Saved as your active weekly plan! View it anytime in Workouts → Weekly Schedule.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not save workout plan.');
    }
  };

  const generateMealPlan = async () => {
    setGenerating('meal');
    setNotice(null);
    setWorkoutPlan(null);
    try {
      const ctx = computeProfileContext(profile, stats);
      const res = await fetch('/api/harry/meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: ctx }),
      });
      const data = (await res.json()) as { meals?: MealPlanItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not generate meal plan.');
      setMealPlan(data.meals || []);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed generating meal plan.');
    } finally {
      setGenerating(null);
    }
  };

  const handleLogMealFromPlan = async (meal: MealPlanItem) => {
    if (!user || !isEmailVerified) {
      setNotice('Please verify your email to log meals to your Nutrition Tracker.');
      return;
    }
    try {
      const dateKey = todayDateKey();
      const { summary } = await fetchNutritionDay(user.uid, dateKey);
      await addNutritionEntry(
        user.uid,
        dateKey,
        {
          mealType: meal.mealType || 'lunch',
          name: meal.name,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fat: meal.fat,
          isVeg: meal.isVeg,
        },
        summary
      );
      setNotice(`Added "${meal.name}" to today's Nutrition Log!`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not add meal to log.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 min-h-[calc(100vh-11rem)]">
      {/* Threads Sidebar */}
      <aside className="lg:col-span-3 bg-navy-brand text-white rounded-2xl border border-dark-outline-variant p-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleNewThread}
          disabled={!isEmailVerified}
          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" />
          New Coaching Chat
        </button>

        <div className="space-y-1.5 flex-1 overflow-y-auto max-h-64 lg:max-h-none">
          {threads.length === 0 ? (
            <p className="text-xs text-dark-primary/70 p-2 text-center">
              Your saved coaching chats will appear here.
            </p>
          ) : (
            threads.map((t) => (
              <div
                key={t.id}
                className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                  activeId === t.id
                    ? 'bg-dark-surface-container-high text-lime-brand font-semibold'
                    : 'text-dark-primary hover:bg-dark-surface-container'
                }`}
                onClick={() => setActiveId(t.id)}
              >
                <span className="truncate">{t.title}</span>
                <button
                  type="button"
                  aria-label={`Delete ${t.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleDeleteThread(t.id);
                  }}
                  className="opacity-60 hover:opacity-100 text-dark-primary hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* One-Click Structured Plan Generators */}
        <div className="pt-3 border-t border-dark-outline-variant space-y-2">
          <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-dark-primary">
            Instant Generators
          </p>
          <button
            type="button"
            disabled={generating !== null}
            onClick={generateWorkoutPlan}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-xs font-label font-semibold hover:bg-dark-surface-container-high disabled:opacity-50 cursor-pointer"
          >
            {generating === 'workout' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-brand" />
            ) : (
              <Calendar className="w-3.5 h-3.5 text-lime-brand" />
            )}
            7-Day Workout Plan
          </button>
          <button
            type="button"
            disabled={generating !== null}
            onClick={generateMealPlan}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-xs font-label font-semibold hover:bg-dark-surface-container-high disabled:opacity-50 cursor-pointer"
          >
            {generating === 'meal' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-brand" />
            ) : (
              <Utensils className="w-3.5 h-3.5 text-lime-brand" />
            )}
            Daily Meal Plan
          </button>
        </div>
      </aside>

      {/* Main Coaching Area */}
      <section className="lg:col-span-9 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-navy-brand text-lime-brand flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-headline font-bold text-base text-navy-brand">
                Harry &mdash; AI Personal Fitness Coach
              </h2>
              <p className="text-[11px] text-light-on-surface-variant">
                Context-aware: {profile?.dietMode || 'balanced'} diet &middot;{' '}
                {profile?.workoutPref || 'home/gym'} &middot; allergies:{' '}
                {profile?.allergies || 'none listed'}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-warning font-label font-medium">
            <ShieldAlert className="w-3.5 h-3.5" />
            General fitness guidance only &mdash; not medical advice
          </div>
        </div>

        {notice && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Structured Generated Cards */}
        {workoutPlan && workoutPlan.days.length > 0 && (
          <div className="m-5 mb-0 p-4 rounded-xl bg-navy-brand text-white border border-dark-outline-variant max-h-72 overflow-y-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-headline font-bold text-sm text-lime-brand">
                  {workoutPlan.planName}
                </h3>
                <p className="text-[11px] text-dark-primary">{workoutPlan.weeklySplitType}</p>
              </div>
              <div className="flex items-center gap-2">
                {planSaved ? (
                  <Link
                    to="/workouts?tab=schedule"
                    className="px-3 py-1.5 rounded-lg bg-lime-brand text-on-lime-brand text-[11px] font-label font-bold hover:opacity-90"
                  >
                    Open Schedule &rarr;
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSaveActivePlan()}
                    className="px-3 py-1.5 rounded-lg bg-lime-brand text-on-lime-brand text-[11px] font-label font-bold hover:opacity-90 cursor-pointer"
                  >
                    Save as Active Plan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setWorkoutPlan(null)}
                  className="text-xs text-dark-primary hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {workoutPlan.days.map((d) => (
                <div
                  key={d.day}
                  className="p-3 rounded-lg bg-dark-surface-container border border-dark-outline-variant"
                >
                  <p className="font-bold text-white">
                    {d.day}: {d.focus}{' '}
                    <span className="text-lime-brand font-mono">
                      ({d.durationMin > 0 ? `${d.durationMin}m` : 'Rest'})
                    </span>
                  </p>
                  <ul className="mt-1.5 space-y-1 text-dark-primary">
                    {d.exercises.map((ex, i) => (
                      <li key={i}>
                        &bull; {ex.name} &mdash; {ex.sets}&times;{ex.reps}
                        {ex.restSec > 0 ? ` (rest ${ex.restSec}s)` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {mealPlan && mealPlan.length > 0 && (
          <div className="m-5 mb-0 p-4 rounded-xl bg-navy-brand text-white border border-dark-outline-variant max-h-64 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-headline font-bold text-sm text-lime-brand">
                Personalized Daily Meal Plan
              </h3>
              <button
                type="button"
                onClick={() => setMealPlan(null)}
                className="text-xs text-dark-primary hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {mealPlan.map((meal, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between gap-2">
                  <div>
                    <p className="uppercase text-[10px] text-lime-brand font-bold">{meal.mealType}</p>
                    <p className="font-semibold text-white mt-0.5">{meal.name}</p>
                    <p className="text-dark-primary mt-1 tabular-nums">
                      {meal.calories} kcal &middot; P {meal.protein}g &middot; C {meal.carbs}g &middot; F {meal.fat}g
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleLogMealFromPlan(meal)}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-lime-brand text-on-lime-brand font-label font-bold text-[11px] hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Add Meal to Today&apos;s Log
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8 gap-4">
              <div className="w-12 h-12 rounded-2xl bg-navy-brand text-lime-brand flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-headline font-bold text-xl text-navy-brand">
                Ask Harry anything about training &amp; nutrition
              </h3>
              <p className="text-sm text-light-on-surface-variant">
                Every reply accounts for your fitness goal, experience, equipment, dietary mode,
                and food allergies.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => void sendMessage(p)}
                    className="px-3.5 py-2 rounded-xl border border-light-outline-variant bg-white hover:bg-navy-brand hover:text-lime-brand text-xs font-label font-semibold transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-navy-brand text-white'
                    : 'bg-light-surface-container text-navy-brand border border-light-outline-variant'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-light-on-surface-variant">
              <Loader2 className="w-4 h-4 animate-spin text-light-secondary" />
              Harry is crafting your personalized guidance...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-light-outline-variant bg-white flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about workouts, meals, protein, or recovery..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-light-outline-variant text-sm focus:border-navy-brand focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
