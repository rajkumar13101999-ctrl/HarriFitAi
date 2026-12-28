import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calculator,
  Clock,
  Droplets,
  ExternalLink,
  Leaf,
  ShieldCheck,
  Verified,
} from 'lucide-react';
import {
  ASSETS,
  computeProteinMetrics,
  formatInr,
} from '../data/fitnessData';
import {
  ActivityId,
  Gender,
  GoalId,
  PageId,
  ProteinComputation,
  SupplementProduct,
  UserMetrics,
} from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface HomePageProps {
  metrics: UserMetrics;
  computed: ProteinComputation;
  consumedProtein: number;
  products: SupplementProduct[];
  onQuickAddProtein: (grams: number, label: string) => void;
  onUpdateMetrics: (next: UserMetrics) => void;
  onNavigate: (page: PageId, hash?: string) => void;
  onOpenCheckout: (product: SupplementProduct) => void;
  onOpenHarry: () => void;
}

export function HomePage({
  metrics,
  computed,
  consumedProtein,
  products,
  onQuickAddProtein,
  onUpdateMetrics,
  onNavigate,
  onOpenCheckout,
  onOpenHarry,
}: HomePageProps) {
  const [formWeight, setFormWeight] = useState(String(metrics.weightKg));
  const [formAge, setFormAge] = useState(String(metrics.age));
  const [formGender, setFormGender] = useState<Gender>(metrics.gender);
  const [formGoal, setFormGoal] = useState<GoalId>(metrics.goal);
  const [formActivity, setFormActivity] = useState<ActivityId>(metrics.activity);

  const previewMetrics = computeProteinMetrics({
    ...metrics,
    weightKg: Number(formWeight) || 70,
    age: Number(formAge) || 26,
    gender: formGender,
    goal: formGoal,
    activity: formActivity,
  });

  const remaining = Math.max(0, computed.targetG - consumedProtein);
  const pct = Math.min(100, Math.round((consumedProtein / computed.targetG) * 100));

  function handleQuickCalc(e: FormEvent) {
    e.preventDefault();
    onUpdateMetrics({
      ...metrics,
      weightKg: Math.max(35, Math.min(200, Number(formWeight) || 70)),
      age: Math.max(14, Math.min(90, Number(formAge) || 26)),
      gender: formGender,
      goal: formGoal,
      activity: formActivity,
    });
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-navy-brand text-light-on-primary overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center gap-5 md:gap-6">
            <span className="font-label text-xs font-semibold text-lime-brand tracking-wide">
              Workouts · Nutrition · AI Coach · Protein · Fitness Tracking
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight text-light-on-primary uppercase text-balance">
              Your personal AI fitness coach.
            </h1>
            <p className="font-body text-base md:text-lg text-light-on-primary-container max-w-prose">
              Track daily protein, follow AI-guided workouts, optimize your nutrition, and reach
              your fitness goals with HARRYFIT AI.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
              >
                <span>Start Your Journey</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-label text-xs font-semibold text-light-on-primary-container inline-flex items-center gap-1.5">
                <Verified className="w-4 h-4 text-lime-brand shrink-0" aria-hidden="true" />
                <span>Free gram targets · Lab-verified store</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="w-full rounded-xl overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
              <ImageWithFallback
                src={ASSETS.heroAthleteCable}
                alt="Focused athlete using cable machine at the gym"
                fallbackLabel="HARRYFIT AI Training"
                className="w-full h-64 sm:h-80 lg:h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Daily Nutrition + Recommended Store Strip */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Your Daily Nutrition Card */}
          <article className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col justify-between gap-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
                  Your daily nutrition
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                  Daily goal · {computed.goalLabel} ({metrics.weightKg} kg)
                </p>
              </div>
              <span className="font-label text-xs font-semibold px-3 py-1 rounded-full bg-lime-brand text-on-lime-brand tabular-nums whitespace-nowrap shrink-0">
                {remaining > 0 ? `${remaining} g remaining` : 'Target reached'}
              </span>
            </header>

            <div className="grid grid-cols-3 gap-4 items-end">
              <div>
                <span className="font-label text-xs font-semibold text-light-on-surface-variant block mb-1">
                  Protein target
                </span>
                <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-surface tabular-nums">
                  {computed.targetG} g
                </span>
              </div>
              <div>
                <span className="font-label text-xs font-semibold text-light-on-surface-variant block mb-1">
                  Consumed
                </span>
                <span className="font-mono text-2xl md:text-[28px] font-bold text-light-secondary tabular-nums">
                  {consumedProtein} g
                </span>
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="font-label text-sm font-semibold text-light-primary hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Open tracker</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="w-full h-3 rounded-full bg-light-surface-container-low overflow-hidden">
                <div
                  className="h-full rounded-full bg-lime-brand transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-body text-sm text-light-on-surface-variant">
                  Quick log today&apos;s intake:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickAddProtein(25, 'Protein shake')}
                    className="px-4 py-1.5 rounded-full bg-light-surface-container-low hover:bg-lime-brand text-light-on-surface font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    +25 g Shake
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAddProtein(20, 'High-protein meal')}
                    className="px-4 py-1.5 rounded-full bg-light-surface-container-low hover:bg-lime-brand text-light-on-surface font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    +20 g Meal
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Recommended For You Card */}
          <button
            type="button"
            onClick={() => onNavigate('home', 'store')}
            className="lg:col-span-5 bg-navy-brand text-light-on-primary rounded-lg p-6 flex flex-col justify-between gap-6 hover:bg-light-primary-container transition-colors text-left cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4 w-full">
              <div>
                <span className="font-label text-xs font-semibold text-lime-brand block">
                  Recommended for you
                </span>
                <h2 className="font-headline text-2xl font-bold text-light-on-primary mt-1">
                  Protein supplements
                </h2>
                <p className="font-body text-sm text-light-on-primary-container mt-1">
                  Explore lab-verified products
                </p>
              </div>
              <ImageWithFallback
                src={ASSETS.supplementWhey}
                alt="Whey protein isolate tub"
                fallbackLabel="Whey"
                className="w-16 h-16 rounded-md object-cover border border-dark-outline-variant shrink-0"
              />
            </div>

            <div className="flex items-center justify-between w-full pt-4 border-t border-dark-outline-variant">
              <span className="font-label text-sm font-semibold text-lime-brand inline-flex items-center gap-1">
                <span>Explore store</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-xs text-light-on-primary-container">
                UPI · Cards · Official Links
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Mobile AI Coach Quick Shortcut (mirrors MobileHome.html) */}
      <section className="md:hidden max-w-7xl w-full mx-auto px-4 pt-6">
        <article className="bg-light-surface-container-lowest rounded-lg p-5 border border-light-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold text-light-secondary">
              AI Coach Shortcut
            </span>
            <Bot className="w-5 h-5 text-light-primary" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-lg font-bold text-light-on-surface">
            Not feeling 100% today?
          </h2>
          <p className="font-body text-sm text-light-on-surface-variant">
            Ask Harry for a shorter 30-minute bicep &amp; arm workout you can finish without
            overtraining.
          </p>
          <button
            type="button"
            onClick={onOpenHarry}
            className="w-full py-2.5 rounded-full bg-navy-brand text-lime-brand font-label text-sm font-semibold"
          >
            Ask Harry for 30-Min Workout
          </button>
        </article>
      </section>

      {/* Interactive Protein Calculator Section */}
      <section id="protein-calculator" className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-8 md:pt-10">
        <div className="bg-light-surface-container-lowest rounded-lg p-6 md:p-8 border border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface text-balance">
              Daily Protein Calculator
            </h2>
            <p className="font-body text-sm md:text-base text-light-on-surface-variant">
              Enter your body metrics and training goal to get an evidence-based daily protein
              range in grams.
            </p>
            <div className="p-5 rounded-md bg-navy-brand text-light-on-primary flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-lime-brand">
                Estimated Daily Target
              </span>
              <span className="font-mono text-2xl md:text-[28px] font-bold text-light-on-primary tabular-nums">
                {previewMetrics.lowG} – {previewMetrics.highG} g / day
              </span>
              <span className="font-body text-sm text-light-on-primary-container tabular-nums">
                Based on {formWeight || 70} kg · {previewMetrics.goalLabel} (
                {previewMetrics.lowFactor.toFixed(1)}–{previewMetrics.highFactor.toFixed(1)} g/kg)
              </span>
            </div>
          </div>

          <form onSubmit={handleQuickCalc} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Weight (kg)
              </span>
              <input
                type="number"
                min={35}
                max={200}
                value={formWeight}
                onChange={(e) => setFormWeight(e.target.value)}
                className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-base tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Age &amp; Gender
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={14}
                  max={90}
                  aria-label="Age"
                  value={formAge}
                  onChange={(e) => setFormAge(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-base tabular-nums"
                />
                <select
                  aria-label="Gender"
                  value={formGender}
                  onChange={(e) => setFormGender(e.target.value as Gender)}
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-sm"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Fitness Goal
              </span>
              <select
                value={formGoal}
                onChange={(e) => setFormGoal(e.target.value as GoalId)}
                className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-sm"
              >
                <option value="gain">Muscle Gain</option>
                <option value="loss">Weight Loss</option>
                <option value="maintain">Maintenance</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Activity Level
              </span>
              <select
                value={formActivity}
                onChange={(e) => setFormActivity(e.target.value as ActivityId)}
                className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-sm"
              >
                <option value="moderate">Moderate (3–4x/wk)</option>
                <option value="active">Active (5–6x/wk)</option>
                <option value="sedentary">Light / Sedentary</option>
              </select>
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>Apply Protein Target</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="font-label text-sm font-semibold text-light-primary hover:underline px-2 py-2 cursor-pointer whitespace-nowrap"
              >
                Full meal breakdown →
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Programs & Daily Tips */}
      <section id="programs" className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <article className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg overflow-hidden border border-light-outline-variant grid grid-cols-1 md:grid-cols-2">
            <ImageWithFallback
              src={ASSETS.programStrength}
              alt="Strength training squat rack and dumbbells"
              fallbackLabel="Strength Program"
              className="w-full h-56 md:h-full object-cover"
            />
            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs font-semibold text-light-secondary">
                  Featured Program
                </span>
                <h3 className="font-headline text-2xl font-bold text-light-on-surface">
                  5-Day Hypertrophy Split
                </h3>
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  Structured push-pull-legs routine paired with {computed.targetG} g daily protein
                  timing for lean muscle growth.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('trainer')}
                className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-primary hover:underline cursor-pointer w-fit"
              >
                <span>Launch AI Form Coach</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col justify-between gap-4">
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Daily Fitness &amp; Nutrition Tips
            </h3>
            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  <strong className="text-light-on-surface font-semibold">
                    Distribute protein evenly:
                  </strong>{' '}
                  Aim for 20–30 g every 3–4 hours across 5 meals to maximize muscle protein
                  synthesis.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <Leaf className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  <strong className="text-light-on-surface font-semibold">Vegetarian swaps:</strong>{' '}
                  Pair dal with paneer or Greek yogurt to hit 30 g per meal without meat.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <Droplets
                  className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  <strong className="text-light-on-surface font-semibold">
                    Hydration &amp; creatine:
                  </strong>{' '}
                  Drink 3.5 L water daily to support protein metabolism and strength output.
                </p>
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* Trusted Supplement Store */}
      <section id="store" className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-10 md:pt-12 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface">
              Trusted Supplement Store
            </h2>
            <p className="font-body text-sm md:text-base text-light-on-surface-variant mt-1">
              Purchase directly via Razorpay (UPI, Cards, Net Banking) or through verified partner
              websites.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-on-surface">
            <ShieldCheck className="w-4 h-4 text-success" aria-hidden="true" />
            <span>Third-party lab tested</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {products.map((product) => (
            <article
              key={product.id}
              className="bg-light-surface-container-lowest rounded-lg p-5 border border-light-outline-variant flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-3.5">
                <ImageWithFallback
                  src={product.image}
                  alt={product.name}
                  fallbackLabel={product.name}
                  className="w-full h-52 object-cover rounded-md bg-light-surface-container-low"
                />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-label font-semibold ${
                      product.badgeTone === 'success' ? 'text-success' : 'text-light-secondary'
                    }`}
                  >
                    {product.badge}
                  </span>
                  <span className="font-mono text-light-on-surface-variant tabular-nums">
                    {product.servingMeta}
                  </span>
                </div>
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  {product.name}
                </h3>
                <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                  {product.description}
                </p>
              </div>

              <footer className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                <span className="font-mono text-lg font-bold text-light-on-surface tabular-nums">
                  {formatInr(product.priceInr)}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={product.partnerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-full border border-light-outline-variant font-label text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                  >
                    Partner ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(product)}
                    className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Buy Now
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
