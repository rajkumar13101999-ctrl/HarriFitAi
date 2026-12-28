import { FormEvent, useState } from 'react';
import {
  Dumbbell,
  Flame,
  Plus,
  Utensils,
} from 'lucide-react';
import {
  formatInr,
  WEEKLY_PROTEIN_DAYS,
} from '../data/fitnessData';
import {
  DietMode,
  MealItem,
  PageId,
  ProteinComputation,
  SupplementProduct,
  WeightEntry,
  WorkoutExercise,
} from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface DashboardPageProps {
  computed: ProteinComputation;
  consumedProtein: number;
  waterLiters: number;
  meals: MealItem[];
  dietMode: DietMode;
  workouts: WorkoutExercise[];
  weightHistory: WeightEntry[];
  featuredProduct: SupplementProduct;
  onToggleMeal: (id: string) => void;
  onSetDietMode: (mode: DietMode) => void;
  onQuickAddProtein: (grams: number, label: string) => void;
  onAddWater: () => void;
  onToggleWorkout: (id: string) => void;
  onLogWeight: (kg: number) => void;
  onNavigate: (page: PageId, hash?: string) => void;
  onOpenCheckout: (product: SupplementProduct) => void;
}

export function DashboardPage({
  computed,
  consumedProtein,
  waterLiters,
  meals,
  dietMode,
  workouts,
  weightHistory,
  featuredProduct,
  onToggleMeal,
  onSetDietMode,
  onQuickAddProtein,
  onAddWater,
  onToggleWorkout,
  onLogWeight,
  onNavigate,
  onOpenCheckout,
}: DashboardPageProps) {
  const [newWeight, setNewWeight] = useState('');

  const proteinRemaining = Math.max(0, computed.targetG - consumedProtein);
  const proteinPct = Math.min(100, Math.round((consumedProtein / computed.targetG) * 100));

  const caloriesConsumed = Math.round(computed.caloriesEst * 0.75);
  const caloriesRemaining = Math.max(0, computed.caloriesEst - caloriesConsumed);

  const waterTarget = 3.5;
  const waterPct = Math.min(100, Math.round((waterLiters / waterTarget) * 100));

  const doneWorkouts = workouts.filter((w) => w.checked).length;
  const workoutPct = Math.round((doneWorkouts / workouts.length) * 100);

  // Build SVG polyline coordinates dynamically from weightHistory
  const minW = Math.min(...weightHistory.map((w) => w.kg)) - 0.3;
  const maxW = Math.max(...weightHistory.map((w) => w.kg)) + 0.3;
  const rangeW = Math.max(0.5, maxW - minW);
  const chartPoints = weightHistory.map((entry, idx) => {
    const x = 14 + (idx / Math.max(1, weightHistory.length - 1)) * 272;
    const y = 60 - ((entry.kg - minW) / rangeW) * 46;
    return { x, y, kg: entry.kg };
  });
  const polylineStr = chartPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const lastPoint = chartPoints[chartPoints.length - 1];
  const firstWeight = weightHistory[0]?.kg ?? 69.6;
  const currentWeight = weightHistory[weightHistory.length - 1]?.kg ?? 70.4;
  const weightDelta = currentWeight - firstWeight;

  function handleWeightSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(newWeight);
    if (Number.isFinite(parsed) && parsed >= 35 && parsed <= 200) {
      onLogWeight(+parsed.toFixed(1));
      setNewWeight('');
    }
  }

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-6 md:gap-8">
      {/* Title Row */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface">
            Fitness &amp; Protein Dashboard
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant mt-1 tabular-nums">
            {todayFormatted} · Target range: {computed.lowG}–{computed.highG} g protein/day
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            Recalculate Target
          </button>
          <button
            type="button"
            onClick={() => onQuickAddProtein(25, 'Whey shake')}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Log 25 g Shake</span>
          </button>
        </div>
      </section>

      {/* Top 4 Glanceable Metric Cards (2x2 on mobile matching MobileDashboard) */}
      <section
        aria-label="Daily Metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-stretch"
      >
        <article className="bg-light-surface-container-lowest rounded-lg p-4 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs md:text-sm font-semibold text-light-on-surface-variant">
              Daily Protein
            </span>
            <Utensils className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-surface tabular-nums">
              {consumedProtein} g
            </span>
            <span className="font-body text-xs md:text-sm text-light-on-surface-variant tabular-nums">
              / {computed.targetG} g
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div
                className="h-full rounded-full bg-lime-brand transition-all duration-200"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
            <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
              {proteinRemaining > 0 ? `${proteinRemaining} g remaining today` : 'Daily goal reached'}
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg p-4 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs md:text-sm font-semibold text-light-on-surface-variant">
              Calorie Intake
            </span>
            <Flame className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-surface tabular-nums">
              {caloriesConsumed.toLocaleString()}
            </span>
            <span className="font-body text-xs md:text-sm text-light-on-surface-variant tabular-nums">
              / {computed.caloriesEst.toLocaleString()} kcal
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div className="h-full rounded-full bg-light-primary" style={{ width: '75%' }} />
            </div>
            <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
              {caloriesRemaining.toLocaleString()} kcal remaining
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg p-4 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs md:text-sm font-semibold text-light-on-surface-variant">
              Water Intake
            </span>
            <button
              type="button"
              onClick={onAddWater}
              aria-label="Add 250 ml water"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low hover:bg-lime-brand text-light-on-surface transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-surface tabular-nums">
              {waterLiters.toFixed(1)} L
            </span>
            <span className="font-body text-xs md:text-sm text-light-on-surface-variant tabular-nums">
              / {waterTarget.toFixed(1)} L
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary transition-all duration-200"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <span className="font-label text-xs text-light-on-surface-variant">
              Tap + to log 250 ml glass
            </span>
          </div>
        </article>

        <article className="bg-navy-brand text-light-on-primary rounded-lg p-4 md:p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs md:text-sm font-semibold text-light-on-primary-container">
              Workout Completion
            </span>
            <Dumbbell className="w-4 h-4 text-lime-brand shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-primary tabular-nums">
              {doneWorkouts} / {workouts.length}
            </span>
            <span className="font-body text-xs md:text-sm text-light-on-primary-container">
              exercises
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2.5 rounded-full bg-dark-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-lime-brand transition-all duration-200"
                style={{ width: `${workoutPct}%` }}
              />
            </div>
            <span className="font-label text-xs text-lime-brand tabular-nums">
              Upper Body Push · {workoutPct}% complete
            </span>
          </div>
        </article>
      </section>

      {/* Main Workspace: Daily Meal Routine + Weekly Progress & Weight */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Protein Routine */}
        <article
          id="meal-routine"
          className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-5 md:p-6 border border-light-outline-variant flex flex-col gap-5"
        >
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
                Daily Protein Routine
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant mt-0.5">
                Check off meals as you eat to update your daily protein total.
              </p>
            </div>
            <div
              className="inline-flex rounded-full bg-light-surface-container-low p-1 border border-light-outline-variant"
              role="group"
              aria-label="Dietary preference"
            >
              <button
                type="button"
                onClick={() => onSetDietMode('nonveg')}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dietMode === 'nonveg'
                    ? 'bg-navy-brand text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Non-Veg
              </button>
              <button
                type="button"
                onClick={() => onSetDietMode('veg')}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dietMode === 'veg'
                    ? 'bg-navy-brand text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Vegetarian
              </button>
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-semibold">
                  <th className="py-2.5 pr-3">Done</th>
                  <th className="py-2.5 pr-3">Time</th>
                  <th className="py-2.5 pr-3">Meal</th>
                  <th className="py-2.5 text-right">Protein</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container-low font-body text-sm">
                {meals.map((meal) => (
                  <tr key={meal.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                    <td className="py-3.5 pr-3">
                      <input
                        type="checkbox"
                        checked={meal.checked}
                        onChange={() => onToggleMeal(meal.id)}
                        aria-label={`Mark ${meal.label} eaten`}
                        className="w-5 h-5 rounded accent-light-secondary cursor-pointer"
                      />
                    </td>
                    <td className="py-3.5 pr-3 font-mono text-xs text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {meal.time}
                    </td>
                    <td
                      className={`py-3.5 pr-3 ${
                        meal.checked
                          ? 'text-light-on-surface font-medium'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {dietMode === 'veg' ? meal.veg : meal.nonVeg}
                    </td>
                    <td className="py-3.5 text-right font-mono text-sm font-bold text-light-secondary tabular-nums whitespace-nowrap">
                      {meal.protein} g
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* Right Column: Weekly Progress & Weight Tracking */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Weekly Protein Consistency */}
          <article className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Weekly Protein Progress
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  5 of 7 days on target ({computed.targetG} g)
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-light-secondary tabular-nums whitespace-nowrap">
                +12% vs last wk
              </span>
            </header>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
              {WEEKLY_PROTEIN_DAYS.map((d, i) => {
                const isToday = i === WEEKLY_PROTEIN_DAYS.length - 1;
                const barHeight = isToday ? Math.max(12, proteinPct) : d.pct;
                return (
                  <div key={`${d.day}-${i}`} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      title={`${barHeight}% of target`}
                      className={`w-full rounded-sm transition-all duration-200 ${
                        isToday
                          ? 'bg-navy-brand'
                          : d.hit
                            ? 'bg-lime-brand'
                            : 'bg-light-surface-container-high'
                      }`}
                      style={{ height: `${barHeight}%` }}
                    />
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isToday
                          ? 'text-light-on-surface font-bold'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Weight Tracking */}
          <article className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Weight Tracking
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  Goal: {(firstWeight + 3.4).toFixed(1)} kg lean mass
                </p>
              </div>
              <span className="font-mono text-2xl font-bold text-light-on-surface tabular-nums">
                {currentWeight.toFixed(1)} kg
              </span>
            </header>

            <svg
              viewBox="0 0 300 72"
              className="w-full h-16 overflow-visible"
              aria-label="Weight trend chart"
            >
              <polyline
                fill="none"
                stroke="#101C2D"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />
              {lastPoint && (
                <circle
                  cx={lastPoint.x}
                  cy={lastPoint.y}
                  r="5"
                  fill="#B9F36A"
                  stroke="#101C2D"
                  strokeWidth="2"
                />
              )}
            </svg>

            <div className="flex items-center justify-between font-mono text-xs text-light-on-surface-variant tabular-nums">
              <span>Start: {firstWeight.toFixed(1)} kg</span>
              <span className="text-light-secondary">
                {weightDelta >= 0 ? `+${weightDelta.toFixed(1)}` : weightDelta.toFixed(1)} kg trend
              </span>
            </div>

            <form onSubmit={handleWeightSubmit} className="flex items-center gap-2 pt-2 border-t border-light-surface-container-low">
              <input
                type="number"
                step="0.1"
                min="35"
                max="200"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="Log weight (kg)"
                className="flex-1 px-3 py-1.5 rounded-md border border-light-outline-variant font-mono text-xs text-light-on-surface tabular-nums"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-navy-brand text-lime-brand font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                Log
              </button>
            </form>
          </article>
        </div>
      </section>

      {/* Today's Workout Routine + Supplement Quick Restock */}
      <section id="workout-routine" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
                Today&apos;s Workout Routine
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Upper Body Push · 45 min
              </p>
            </div>
            <span className="font-label text-xs font-semibold text-light-on-surface-variant tabular-nums">
              Day 1 of 5
            </span>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {workouts.map((ex) => (
              <label
                key={ex.id}
                className="flex items-center justify-between p-4 rounded-md bg-light-surface-container-low cursor-pointer hover:bg-light-surface-container transition-colors"
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={ex.checked}
                    onChange={() => onToggleWorkout(ex.id)}
                    className="w-5 h-5 rounded accent-light-secondary cursor-pointer"
                  />
                  <span
                    className={`font-label text-sm font-semibold ${
                      ex.checked ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {ex.name}
                  </span>
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant tabular-nums whitespace-nowrap">
                  {ex.prescription}
                </span>
              </label>
            ))}
          </div>
        </article>

        <article className="lg:col-span-4 bg-navy-brand text-light-on-primary rounded-lg p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <ImageWithFallback
              src={featuredProduct.image}
              alt={featuredProduct.name}
              fallbackLabel={featuredProduct.name}
              className="w-20 h-20 rounded-md object-cover border border-dark-outline-variant shrink-0"
            />
            <div>
              <span className="font-label text-xs font-semibold text-lime-brand block">
                Post-Workout Fuel
              </span>
              <h3 className="font-headline text-lg font-bold text-light-on-primary mt-1">
                {featuredProduct.name}
              </h3>
              <p className="font-mono text-xs text-light-on-primary-container mt-1 tabular-nums">
                27 g protein · {formatInr(featuredProduct.priceInr)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant">
            <button
              type="button"
              onClick={() => onNavigate('home', 'store')}
              className="font-label text-sm font-semibold text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
            >
              View store
            </button>
            <button
              type="button"
              onClick={() => onOpenCheckout(featuredProduct)}
              className="px-4 py-2 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              Buy via UPI
            </button>
          </div>
        </article>
      </section>
    </div>
  );
}
