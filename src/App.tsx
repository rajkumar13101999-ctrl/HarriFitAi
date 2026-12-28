import { useEffect, useState } from 'react';
import { AskHarryWidget } from './components/AskHarryWidget';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { LoginModal } from './components/LoginModal';
import { Navbar } from './components/Navbar';
import {
  computeProteinMetrics,
  INITIAL_ADMIN_USERS,
  INITIAL_EXTRA_INVENTORY,
  INITIAL_MEALS,
  INITIAL_METRICS,
  INITIAL_PRODUCTS,
  INITIAL_WEIGHT_HISTORY,
  INITIAL_WORKOUTS,
} from './data/fitnessData';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AITrainerPage } from './pages/AITrainerPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { ProteinCalculatorPage } from './pages/ProteinCalculatorPage';
import {
  AppSession,
  DietMode,
  MealItem,
  OrderRecord,
  PageId,
  SupplementProduct,
  UserMetrics,
  WeightEntry,
  WorkoutExercise,
} from './types';

const STORAGE_KEY = 'harryfit_ai_state_v1';

interface PersistedState {
  metrics: UserMetrics;
  bonusProtein: number;
  waterLiters: number;
  dietMode: DietMode;
  meals: MealItem[];
  workouts: WorkoutExercise[];
  weightHistory: WeightEntry[];
  orders: OrderRecord[];
  productStocks: Record<string, number>;
  extraInventory: { id: string; name: string; stock: number }[];
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = loadPersisted();

  const [activePage, setActivePage] = useState<PageId>('home');
  const [metrics, setMetrics] = useState<UserMetrics>(saved.metrics ?? INITIAL_METRICS);
  const [meals, setMeals] = useState<MealItem[]>(saved.meals ?? INITIAL_MEALS);
  const [bonusProtein, setBonusProtein] = useState<number>(saved.bonusProtein ?? 0);
  const [waterLiters, setWaterLiters] = useState<number>(saved.waterLiters ?? 2.4);
  const [dietMode, setDietMode] = useState<DietMode>(saved.dietMode ?? 'nonveg');
  const [workouts, setWorkouts] = useState<WorkoutExercise[]>(saved.workouts ?? INITIAL_WORKOUTS);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(
    saved.weightHistory ?? INITIAL_WEIGHT_HISTORY
  );
  const [orders, setOrders] = useState<OrderRecord[]>(saved.orders ?? []);
  const [productStocks, setProductStocks] = useState<Record<string, number>>(
    saved.productStocks ?? Object.fromEntries(INITIAL_PRODUCTS.map((p) => [p.id, p.stock]))
  );
  const [extraInventory, setExtraInventory] = useState(
    saved.extraInventory ?? INITIAL_EXTRA_INVENTORY
  );

  const [session, setSession] = useState<AppSession>({
    signedIn: false,
    name: 'Guest Athlete',
    email: '',
    role: 'member',
  });
  const [isAdminVerified, setIsAdminVerified] = useState(true);
  const [isHarryOpen, setIsHarryOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<SupplementProduct | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const computed = computeProteinMetrics(metrics);
  const mealProteinSum = meals.reduce((sum, m) => (m.checked ? sum + m.protein : sum), 0);
  const consumedProtein = mealProteinSum + bonusProtein;
  const doneWorkouts = workouts.filter((w) => w.checked).length;

  const products: SupplementProduct[] = INITIAL_PRODUCTS.map((p) => ({
    ...p,
    stock: productStocks[p.id] ?? p.stock,
  }));

  useEffect(() => {
    try {
      const payload: PersistedState = {
        metrics,
        bonusProtein,
        waterLiters,
        dietMode,
        meals,
        workouts,
        weightHistory,
        orders,
        productStocks,
        extraInventory,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    metrics,
    bonusProtein,
    waterLiters,
    dietMode,
    meals,
    workouts,
    weightHistory,
    orders,
    productStocks,
    extraInventory,
  ]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  function handleNavigate(page: PageId, hash?: string) {
    setActivePage(page);
    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleQuickAddProtein(grams: number, label: string) {
    setBonusProtein((prev) => prev + grams);
    showToast(`Logged +${grams} g protein (${label})`);
  }

  function handleToggleMeal(id: string) {
    setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, checked: !m.checked } : m)));
  }

  function handleAddWater() {
    setWaterLiters((prev) => {
      const next = Math.min(5, +(prev + 0.25).toFixed(2));
      showToast(`Water updated to ${next.toFixed(2)} L`);
      return next;
    });
  }

  function handleToggleWorkout(id: string) {
    setWorkouts((prev) => prev.map((w) => (w.id === id ? { ...w, checked: !w.checked } : w)));
  }

  function handleLogWeight(kg: number) {
    setWeightHistory((prev) => [...prev.slice(-5), { label: 'Today', kg }]);
    setMetrics((prev) => ({ ...prev, weightKg: Math.round(kg) }));
    showToast(`Weight logged: ${kg.toFixed(1)} kg`);
  }

  function handleUpdateMetrics(next: UserMetrics) {
    setMetrics(next);
    const updated = computeProteinMetrics(next);
    showToast(`Daily protein target updated to ${updated.targetG} g`);
  }

  function handleConfirmOrder(
    product: SupplementProduct,
    method: 'UPI' | 'Card' | 'Net Banking'
  ) {
    const newOrder: OrderRecord = {
      id: `HF-${Math.floor(10000 + Math.random() * 90000)}`,
      productName: product.name,
      amountInr: product.priceInr,
      method,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setProductStocks((prev) => ({
      ...prev,
      [product.id]: Math.max(0, (prev[product.id] ?? product.stock) - 1),
    }));
  }

  function handleRestockProduct(id: string, isExtra: boolean) {
    if (isExtra) {
      setExtraInventory((prev) =>
        prev.map((item) => (item.id === id ? { ...item, stock: item.stock + 10 } : item))
      );
    } else {
      setProductStocks((prev) => ({
        ...prev,
        [id]: (prev[id] ?? 0) + 10,
      }));
    }
    showToast('Added +10 units to inventory');
  }

  function handleSignIn(email: string) {
    const isAdmin = email.toLowerCase() === 'harry.admin@harryfit.ai';
    setSession({
      signedIn: true,
      name: isAdmin ? 'Harry Sharma' : email.split('@')[0],
      email,
      role: isAdmin ? 'admin' : 'member',
    });
    if (isAdmin) {
      setIsAdminVerified(true);
      showToast('Signed in as Admin');
    } else {
      showToast(`Signed in as ${email}`);
    }
  }

  function handleSignOut() {
    setSession({
      signedIn: false,
      name: 'Guest Athlete',
      email: '',
      role: 'member',
    });
    showToast('Signed out');
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        session={session}
        goalLabel={computed.goalLabel}
        weightKg={metrics.weightKg}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenHarry={() => setIsHarryOpen((o) => !o)}
        onToggleAdminLock={() => setIsAdminVerified((v) => !v)}
        isAdminVerified={isAdminVerified}
      />

      <main className="flex-1 flex flex-col">
        {activePage === 'home' && (
          <HomePage
            metrics={metrics}
            computed={computed}
            consumedProtein={consumedProtein}
            products={products}
            onQuickAddProtein={handleQuickAddProtein}
            onUpdateMetrics={handleUpdateMetrics}
            onNavigate={handleNavigate}
            onOpenCheckout={setCheckoutProduct}
            onOpenHarry={() => setIsHarryOpen(true)}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            computed={computed}
            consumedProtein={consumedProtein}
            waterLiters={waterLiters}
            meals={meals}
            dietMode={dietMode}
            workouts={workouts}
            weightHistory={weightHistory}
            featuredProduct={products[0]}
            onToggleMeal={handleToggleMeal}
            onSetDietMode={setDietMode}
            onQuickAddProtein={handleQuickAddProtein}
            onAddWater={handleAddWater}
            onToggleWorkout={handleToggleWorkout}
            onLogWeight={handleLogWeight}
            onNavigate={handleNavigate}
            onOpenCheckout={setCheckoutProduct}
          />
        )}

        {activePage === 'calculator' && (
          <ProteinCalculatorPage
            metrics={metrics}
            meals={meals}
            dietMode={dietMode}
            featuredProduct={products[0]}
            onSetDietMode={setDietMode}
            onApplyMetrics={handleUpdateMetrics}
            onNavigate={handleNavigate}
            onOpenCheckout={setCheckoutProduct}
          />
        )}

        {activePage === 'trainer' && <AITrainerPage />}

        {activePage === 'admin' && (
          <AdminDashboardPage
            isAdminVerified={isAdminVerified}
            onToggleAdminLock={() => setIsAdminVerified((v) => !v)}
            users={INITIAL_ADMIN_USERS}
            products={products}
            extraInventory={extraInventory}
            orders={orders}
            onRestockProduct={handleRestockProduct}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer activePage={activePage} onNavigate={handleNavigate} />

      {activePage !== 'admin' && (
        <AskHarryWidget
          isOpen={isHarryOpen}
          onToggle={() => setIsHarryOpen((o) => !o)}
          onClose={() => setIsHarryOpen(false)}
          fitnessContext={{
            weightKg: metrics.weightKg,
            goalLabel: computed.goalLabel,
            proteinTarget: computed.targetG,
            proteinConsumed: consumedProtein,
            waterLiters,
            dietMode,
            workoutsDone: doneWorkouts,
            workoutsTotal: workouts.length,
          }}
        />
      )}

      <CheckoutModal
        product={checkoutProduct}
        onClose={() => setCheckoutProduct(null)}
        onConfirmOrder={handleConfirmOrder}
      />

      <LoginModal
        isOpen={isLoginOpen}
        session={session}
        onClose={() => setIsLoginOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenAdmin={() => handleNavigate('admin')}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 md:bottom-6 md:left-6 md:translate-x-0 z-50 px-5 py-2.5 rounded-full bg-navy-brand text-lime-brand border border-dark-outline-variant font-label text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
