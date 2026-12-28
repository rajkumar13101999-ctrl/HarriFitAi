import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Dumbbell,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ASSETS, formatInr, STORE_PRODUCTS } from '../data/catalog';
import { ImageWithFallback } from '../components/ImageWithFallback';

const FEATURE_CARDS = [
  {
    icon: Sparkles,
    title: 'AI Fitness Coach',
    description:
      'Personalized workout plans, Indian & global meal recommendations, and recovery guidance powered by your real fitness profile.',
  },
  {
    icon: Dumbbell,
    title: 'Structured Workouts',
    description:
      'Beginner to advanced splits across Chest, Back, Shoulders, Biceps, Triceps & Legs with live session timers and AI form guidance.',
  },
  {
    icon: Utensils,
    title: 'Nutrition & Macro Planner',
    description:
      'Searchable veg, non-veg, Indian & international food log tracking daily calories, protein, carbs, fats, and water intake.',
  },
  {
    icon: TrendingUp,
    title: 'Progress & Consistency',
    description:
      'Visual weight charts, body measurement history, goal completion metrics, and private before/after photo tracking.',
  },
];

export function HomePage() {
  const { user } = useAuth();
  const featuredProducts = STORE_PRODUCTS.slice(0, 3);

  return (
    <div className="min-h-screen bg-light-surface text-navy-brand flex flex-col">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-30 bg-navy-brand/95 backdrop-blur border-b border-dark-outline-variant text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
            <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
              <Activity className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tight">
              HARRYFIT <span className="text-lime-brand">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-label font-medium text-dark-primary">
            <a href="#features" className="hover:text-white whitespace-nowrap transition-colors">
              Features
            </a>
            <a href="#store" className="hover:text-white whitespace-nowrap transition-colors">
              Supplements
            </a>
            <Link to="/form-coach" className="hover:text-white whitespace-nowrap transition-colors">
              Form Coach
            </Link>
            <Link to="/calculator" className="hover:text-white whitespace-nowrap transition-colors">
              Calculator
            </Link>
            <Link to="/dashboard" className="hover:text-white whitespace-nowrap transition-colors">
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label font-semibold text-sm hover:opacity-90 whitespace-nowrap"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-3.5 py-2 rounded-lg text-sm font-label font-semibold text-white hover:bg-dark-surface-container whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label font-semibold text-sm hover:opacity-90 whitespace-nowrap"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section (Stitch Dark Navy + Lime Accent) */}
      <section className="relative bg-navy-brand text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-surface-container border border-dark-outline-variant text-lime-brand text-xs font-label font-semibold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Your Personal AI Fitness Coach
            </div>

            <h1 className="font-headline font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-balance">
              Train Smarter.{' '}
              <span className="text-lime-brand">Fuel Precisely.</span>{' '}
              Track Every Rep.
            </h1>

            <p className="text-base sm:text-lg text-dark-primary max-w-xl leading-relaxed">
              HARRYFIT AI unites structured strength training, Indian &amp; international meal
              planning, live form coaching, and Gemini-powered personalization inside one unified
              platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={user ? '/dashboard' : '/auth?mode=register'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {user ? 'Go to My Workspace' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/calculator"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-dark-outline-variant bg-dark-surface-container text-white font-label font-semibold text-sm hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 text-lime-brand" />
                Protein Calculator
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-dark-primary font-label">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-brand" />
                Private per-user cloud data
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-brand" />
                Allergy &amp; diet-aware AI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-brand" />
                Mobile-ready PWA design
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-dark-outline-variant shadow-2xl aspect-[16/11] bg-dark-surface-container">
              <ImageWithFallback
                src={ASSETS.heroAthleteCable}
                alt="Athlete performing cable strength training"
                className="w-full h-full object-cover"
                fallbackLabel="HARRYFIT AI Performance"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-brand/80 via-navy-brand/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 bg-navy-brand/90 backdrop-blur border border-dark-outline-variant rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-label text-lime-brand font-semibold uppercase tracking-wide">
                    Live Coaching Preview
                  </p>
                  <p className="text-sm font-medium text-white mt-0.5">
                    Custom weekly split + macro target tailored to your goals
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono font-bold text-xl text-lime-brand tabular-nums">145g</p>
                  <p className="text-[11px] text-dark-primary">Sample Protein</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 w-full">
        <div className="max-w-2xl mb-12">
          <p className="font-label text-xs font-bold uppercase tracking-wider text-light-secondary mb-2">
            Built For Real Consistency
          </p>
          <h2 className="font-headline font-bold text-3xl sm:text-4xl text-navy-brand">
            Everything your training &amp; nutrition need in one workspace
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3 hover:border-navy-brand/30 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-navy-brand text-lime-brand flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline font-bold text-lg text-navy-brand">{card.title}</h3>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Supplement Store Preview */}
      <section id="store" className="bg-light-surface-container-low border-y border-light-outline-variant py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-label text-xs font-bold uppercase tracking-wider text-light-secondary mb-2">
                Curated Nutrition Essentials
              </p>
              <h2 className="font-headline font-bold text-3xl text-navy-brand">
                HARRYFIT Supplement Store
              </h2>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-2 font-label font-semibold text-sm text-navy-brand hover:text-light-secondary whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Full Store
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-navy-brand overflow-hidden">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={product.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-label font-semibold uppercase tracking-wide text-light-secondary">
                      {product.category}
                    </span>
                    <span className="text-[11px] font-label font-semibold text-success">
                      {product.badge}
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-navy-brand">{product.name}</h3>
                  <p className="text-xs font-mono text-light-on-surface-variant mt-1">
                    {product.servingMeta}
                  </p>
                  <p className="text-sm text-light-on-surface-variant mt-2.5 flex-1">
                    {product.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-mono font-bold text-lg text-navy-brand tabular-nums">
                      {formatInr(product.priceInr)}
                    </span>
                    <Link
                      to="/store"
                      className="px-3.5 py-2 rounded-lg bg-navy-brand text-white font-label text-xs font-semibold hover:bg-dark-surface-container"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Form Coach Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 w-full">
        <div className="bg-navy-brand text-white rounded-3xl overflow-hidden grid lg:grid-cols-12 border border-dark-outline-variant">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center gap-5">
            <div className="inline-flex items-center gap-2 text-lime-brand text-xs font-label font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Form &amp; Safety Guidance
            </div>
            <h2 className="font-headline font-bold text-3xl sm:text-4xl leading-tight">
              Train with confidence using the AI Form Coach
            </h2>
            <p className="text-sm sm:text-base text-dark-primary leading-relaxed">
              Launch the interactive Squat, Push-Up, and Deadlift posture studio with real-time
              camera preview, joint cue overlays, rep cadence timers, and coaching tips tailored
              to your experience level.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/form-coach"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90"
              >
                Launch Camera Form Coach
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative min-h-[280px]">
            <ImageWithFallback
              src={ASSETS.aiTrainerSquat}
              alt="Athlete squat posture analysis preview"
              className="w-full h-full object-cover"
              fallbackLabel="AI Form Coach"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-navy-brand text-dark-primary border-t border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-7 h-7 rounded-md bg-lime-brand text-on-lime-brand flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-headline font-bold text-base">
              HARRYFIT <span className="text-lime-brand">AI</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed max-w-xl">
            HARRYFIT AI provides general fitness, workout, and nutrition estimates for educational
            purposes only. It is not medical advice, diagnosis, or treatment. Consult a qualified
            healthcare professional before beginning any new exercise or nutrition program.
          </p>
        </div>
      </footer>
    </div>
  );
}
