import { FormEvent, useState } from 'react';
import { ArrowRight, Calculator, FlaskConical } from 'lucide-react';
import {
  computeProteinMetrics,
  formatInr,
} from '../data/fitnessData';
import {
  ActivityId,
  DietMode,
  GoalId,
  MealItem,
  PageId,
  SupplementProduct,
  UserMetrics,
} from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface ProteinCalculatorPageProps {
  metrics: UserMetrics;
  meals: MealItem[];
  dietMode: DietMode;
  featuredProduct: SupplementProduct;
  onSetDietMode: (mode: DietMode) => void;
  onApplyMetrics: (next: UserMetrics) => void;
  onNavigate: (page: PageId, hash?: string) => void;
  onOpenCheckout: (product: SupplementProduct) => void;
}

export function ProteinCalculatorPage({
  metrics,
  meals,
  dietMode,
  featuredProduct,
  onSetDietMode,
  onApplyMetrics,
  onNavigate,
  onOpenCheckout,
}: ProteinCalculatorPageProps) {
  const [draft, setDraft] = useState<UserMetrics>(metrics);
  const result = computeProteinMetrics(draft);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onApplyMetrics(draft);
  }

  function handleApplyAndOpenDashboard() {
    onApplyMetrics(draft);
    onNavigate('dashboard');
  }

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-8">
      {/* Page Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface">
            Daily Protein Calculator
          </h1>
          <p className="font-body text-sm md:text-base text-light-on-surface-variant max-w-prose">
            Calculate your exact daily protein requirement in grams based on your body metrics,
            training volume, and fitness goal.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-on-surface">
          <FlaskConical className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <span>Evidence-based g/kg formula</span>
        </span>
      </section>

      {/* Main Calculator Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Inputs Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-6 md:p-8 border border-light-outline-variant flex flex-col justify-between gap-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Age (years)
              </span>
              <input
                type="number"
                min={14}
                max={90}
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface font-mono text-base tabular-nums"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">Gender</span>
              <div className="grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDraft({ ...draft, gender: g })}
                    className={`py-2.5 px-4 rounded-md font-label text-sm font-semibold border transition-colors cursor-pointer capitalize ${
                      draft.gender === g
                        ? 'bg-navy-brand text-light-on-primary border-navy-brand'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Weight (kg)
              </span>
              <input
                type="number"
                min={35}
                max={200}
                value={draft.weightKg}
                onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface font-mono text-base tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Height (cm)
              </span>
              <input
                type="number"
                min={120}
                max={230}
                value={draft.heightCm}
                onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface font-mono text-base tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-sm font-semibold text-light-on-surface">
              Fitness Goal
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'gain', label: 'Muscle Gain', range: '1.6 – 2.2 g/kg' },
                  { id: 'loss', label: 'Weight Loss', range: '1.4 – 1.8 g/kg' },
                  { id: 'maintain', label: 'Maintenance', range: '1.0 – 1.4 g/kg' },
                ] as { id: GoalId; label: string; range: string }[]
              ).map((g) => {
                const active = draft.goal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, goal: g.id })}
                    className={`p-4 rounded-md border text-left flex flex-col gap-1 transition-colors cursor-pointer ${
                      active
                        ? 'bg-navy-brand text-light-on-primary border-navy-brand'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="font-label text-sm font-semibold">{g.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        active ? 'text-lime-brand' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {g.range}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-sm font-semibold text-light-on-surface">
              Activity Level
            </span>
            <select
              value={draft.activity}
              onChange={(e) => setDraft({ ...draft, activity: e.target.value as ActivityId })}
              className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-sm md:text-base"
            >
              <option value="sedentary">Sedentary (Desk job, little exercise)</option>
              <option value="light">Lightly Active (1–2 workouts / week)</option>
              <option value="moderate">Moderate (3–4 workouts / week)</option>
              <option value="active">Active (5–6 workouts / week)</option>
              <option value="athlete">Athlete (Daily intense training)</option>
            </select>
          </label>

          <div className="pt-1">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Save Daily Target</span>
            </button>
          </div>
        </form>

        {/* Right: Live Result Panel */}
        <aside className="lg:col-span-5 bg-navy-brand text-light-on-primary rounded-lg p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-lime-brand">
                Your Daily Protein Target
              </span>
              <span className="font-label text-xs font-semibold text-light-on-primary-container">
                {result.goalLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display text-4xl font-bold text-light-on-primary tabular-nums">
                {result.lowG} – {result.highG} g
              </span>
              <span className="font-body text-sm text-light-on-primary-container">/ day</span>
            </div>

            <p className="font-body text-sm text-light-on-primary-container leading-relaxed tabular-nums">
              Optimal daily midpoint:{' '}
              <strong className="text-lime-brand font-semibold">{result.targetG} g protein</strong>{' '}
              across 5 balanced meals (~{result.perMealG} g per meal).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-5 border-y border-dark-outline-variant">
            <div>
              <span className="font-label text-xs text-light-on-primary-container block mb-1">
                Per-Meal Target
              </span>
              <span className="font-mono text-2xl font-bold text-lime-brand tabular-nums">
                {result.perMealG} g
              </span>
            </div>
            <div>
              <span className="font-label text-xs text-light-on-primary-container block mb-1">
                Daily Calorie Est.
              </span>
              <span className="font-mono text-2xl font-bold text-light-on-primary tabular-nums">
                {result.caloriesEst.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="font-label text-xs text-light-on-primary-container block mb-1">
                Protein Ratio
              </span>
              <span className="font-mono text-lg font-bold text-light-on-primary tabular-nums">
                {result.lowFactor.toFixed(1)}–{result.highFactor.toFixed(1)} g/kg
              </span>
            </div>
            <div>
              <span className="font-label text-xs text-light-on-primary-container block mb-1">
                Body Mass Index
              </span>
              <span className="font-mono text-lg font-bold text-light-on-primary tabular-nums">
                {result.bmi}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleApplyAndOpenDashboard}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span>Apply Target to Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'store')}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-dark-surface-container text-light-on-primary border border-dark-outline-variant font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span>Browse Protein Supplements</span>
            </button>
          </div>
        </aside>
      </section>

      {/* Meal Distribution & Reference Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
                Suggested Daily Meal Split
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                How your {result.targetG} g target distributes across 5 meals.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-light-surface-container-low p-1 border border-light-outline-variant">
              <button
                type="button"
                onClick={() => onSetDietMode('nonveg')}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
                  dietMode === 'nonveg'
                    ? 'bg-navy-brand text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Non-Veg
              </button>
              <button
                type="button"
                onClick={() => onSetDietMode('veg')}
                className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
                  dietMode === 'veg'
                    ? 'bg-navy-brand text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Vegetarian
              </button>
            </div>
          </header>

          <div className="divide-y divide-light-surface-container-low">
            {meals.map((meal) => (
              <div key={meal.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-light-on-surface-variant">
                    {meal.time} · {meal.label}
                  </span>
                  <p className="font-body text-sm text-light-on-surface mt-0.5">
                    {dietMode === 'veg' ? meal.veg : meal.nonVeg}
                  </p>
                </div>
                <span className="font-mono text-base font-bold text-light-secondary tabular-nums whitespace-nowrap">
                  {Math.round(result.targetG * meal.splitPct)} g
                </span>
              </div>
            ))}
          </div>
        </article>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <article className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-3">
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Protein Multiplier Guide
            </h3>
            <div className="flex items-center justify-between py-2 border-b border-light-surface-container-low font-body text-sm">
              <span className="text-light-on-surface-variant">Sedentary Baseline</span>
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                0.83 – 1.0 g/kg
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-light-surface-container-low font-body text-sm">
              <span className="text-light-on-surface-variant">Weight Loss (Lean Retain)</span>
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                1.4 – 1.8 g/kg
              </span>
            </div>
            <div className="flex items-center justify-between py-2 font-body text-sm">
              <span className="text-light-on-surface-variant">Muscle Gain / Hypertrophy</span>
              <span className="font-mono text-xs font-semibold text-light-secondary tabular-nums">
                1.6 – 2.2 g/kg
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ImageWithFallback
                src={featuredProduct.image}
                alt={featuredProduct.name}
                fallbackLabel={featuredProduct.name}
                className="w-16 h-16 rounded-md object-cover bg-light-surface-container-low shrink-0"
              />
              <div>
                <span className="font-label text-xs font-semibold text-light-secondary block">
                  Close the gap
                </span>
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  Whey Isolate · 27 g
                </h3>
                <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                  {formatInr(featuredProduct.priceInr)} · Lab Verified
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckout(featuredProduct)}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Buy Now
            </button>
          </article>
        </div>
      </section>
    </div>
  );
}
