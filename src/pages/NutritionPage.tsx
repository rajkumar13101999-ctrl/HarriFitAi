import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Droplets, Loader2, Minus, Plus, Search, Trash2, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { calculateTargets, FOOD_CATALOG, todayDateKey } from '../data/catalog';
import {
  addNutritionEntry,
  deleteNutritionEntry,
  fetchNutritionDay,
  upsertNutritionSummary,
} from '../lib/firestoreService';
import {
  FoodCatalogItem,
  MealType,
  NutritionDaySummary,
  NutritionEntryRecord,
} from '../types';

const MEAL_TYPES: { id: MealType; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snacks' },
];

export function NutritionPage() {
  const { user, profile, isEmailVerified } = useAuth();
  const [dateKey, setDateKey] = useState(todayDateKey());
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<NutritionDaySummary>({
    ownerId: user?.uid || '',
    dateKey,
    waterLiters: 0,
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
  });
  const [entries, setEntries] = useState<NutritionEntryRecord[]>([]);
  const [mealType, setMealType] = useState<MealType>('breakfast');
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'Indian' | 'International'>('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [notice, setNotice] = useState<string | null>(null);

  // Custom meal form
  const [customName, setCustomName] = useState('');
  const [customCal, setCustomCal] = useState('');
  const [customPro, setCustomPro] = useState('');
  const [customCarb, setCustomCarb] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customVeg, setCustomVeg] = useState(true);

  const loadDay = useCallback(async () => {
    if (!user || !isEmailVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchNutritionDay(user.uid, dateKey);
      setSummary(res.summary);
      setEntries(res.entries);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load nutrition log.');
    } finally {
      setLoading(false);
    }
  }, [user, isEmailVerified, dateKey]);

  useEffect(() => {
    void loadDay();
  }, [loadDay]);

  const targets = calculateTargets({
    age: profile?.age,
    gender: profile?.gender,
    heightCm: profile?.heightCm,
    weightKg: profile?.currentWeightKg,
    goal: profile?.goal || 'fitness',
    activity: profile?.activity,
  });

  const calTarget = profile?.dailyCalorieTarget || targets.caloriesEst;
  const proTarget = profile?.dailyProteinTarget || targets.targetG;
  const waterTarget = profile?.waterTargetLiters || 3.0;

  const filteredFoods = FOOD_CATALOG.filter((f) => {
    if (regionFilter !== 'All' && f.region !== regionFilter) return false;
    if (dietFilter === 'veg' && !f.isVeg) return false;
    if (dietFilter === 'nonveg' && f.isVeg) return false;
    if (search.trim() && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleQuickAdd = async (item: FoodCatalogItem) => {
    if (!user || !isEmailVerified) {
      setNotice('Please verify your email to log meals.');
      return;
    }
    try {
      const added = await addNutritionEntry(
        user.uid,
        dateKey,
        {
          mealType,
          name: `${item.name} (${item.serving})`,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          isVeg: item.isVeg,
        },
        summary
      );
      setEntries((prev) => [...prev, added]);
      setSummary((prev) => ({
        ...prev,
        totalCalories: prev.totalCalories + added.calories,
        totalProtein: prev.totalProtein + added.protein,
        totalCarbs: prev.totalCarbs + added.carbs,
        totalFat: prev.totalFat + added.fat,
      }));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed adding food entry.');
    }
  };

  const handleCustomSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isEmailVerified || !customName.trim()) return;
    try {
      const added = await addNutritionEntry(
        user.uid,
        dateKey,
        {
          mealType,
          name: customName.trim(),
          calories: Number(customCal) || 0,
          protein: Number(customPro) || 0,
          carbs: Number(customCarb) || 0,
          fat: Number(customFat) || 0,
          isVeg: customVeg,
        },
        summary
      );
      setEntries((prev) => [...prev, added]);
      setSummary((prev) => ({
        ...prev,
        totalCalories: prev.totalCalories + added.calories,
        totalProtein: prev.totalProtein + added.protein,
        totalCarbs: prev.totalCarbs + added.carbs,
        totalFat: prev.totalFat + added.fat,
      }));
      setCustomName('');
      setCustomCal('');
      setCustomPro('');
      setCustomCarb('');
      setCustomFat('');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed adding custom meal.');
    }
  };

  const handleDelete = async (entry: NutritionEntryRecord) => {
    if (!user || !isEmailVerified) return;
    await deleteNutritionEntry(user.uid, dateKey, entry, summary);
    setEntries((prev) => prev.filter((e) => e.id !== entry.id));
    setSummary((prev) => ({
      ...prev,
      totalCalories: Math.max(0, prev.totalCalories - entry.calories),
      totalProtein: Math.max(0, prev.totalProtein - entry.protein),
      totalCarbs: Math.max(0, prev.totalCarbs - entry.carbs),
      totalFat: Math.max(0, prev.totalFat - entry.fat),
    }));
  };

  const handleWaterDelta = async (delta: number) => {
    if (!user || !isEmailVerified) return;
    const nextWater = Math.max(0, +(summary.waterLiters + delta).toFixed(2));
    await upsertNutritionSummary(user.uid, dateKey, {
      waterLiters: nextWater,
      totalCalories: summary.totalCalories,
      totalProtein: summary.totalProtein,
      totalCarbs: summary.totalCarbs,
      totalFat: summary.totalFat,
    });
    setSummary((prev) => ({ ...prev, waterLiters: nextWater }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Picker */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline font-bold text-2xl text-navy-brand">Daily Nutrition &amp; Diet Planner</h2>
          <p className="text-sm text-light-on-surface-variant">
            Log Indian &amp; international meals, track macros, and stay hydrated.
          </p>
        </div>
        <input
          type="date"
          value={dateKey}
          onChange={(e) => setDateKey(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-light-outline-variant bg-white font-mono text-sm text-navy-brand"
        />
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          {notice}
        </div>
      )}

      {/* Macro Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-navy-brand text-white rounded-2xl p-4">
          <p className="text-xs text-dark-primary">Calories</p>
          <p className="font-mono font-bold text-xl tabular-nums mt-0.5">
            {summary.totalCalories}{' '}
            <span className="text-xs text-dark-primary font-normal">/ {calTarget}</span>
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4">
          <p className="text-xs text-light-on-surface-variant">Protein</p>
          <p className="font-mono font-bold text-xl text-light-secondary tabular-nums mt-0.5">
            {summary.totalProtein}g{' '}
            <span className="text-xs text-light-on-surface-variant font-normal">/ {proTarget}g</span>
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4">
          <p className="text-xs text-light-on-surface-variant">Carbs</p>
          <p className="font-mono font-bold text-xl text-navy-brand tabular-nums mt-0.5">
            {summary.totalCarbs}g
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4">
          <p className="text-xs text-light-on-surface-variant">Fat</p>
          <p className="font-mono font-bold text-xl text-navy-brand tabular-nums mt-0.5">
            {summary.totalFat}g
          </p>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-light-on-surface-variant inline-flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-blue-600" /> Water
            </p>
            <p className="font-mono font-bold text-lg text-navy-brand tabular-nums">
              {summary.waterLiters.toFixed(2)} / {waterTarget}L
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void handleWaterDelta(-0.25)}
              aria-label="Decrease water"
              className="p-1.5 rounded-lg border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void handleWaterDelta(0.25)}
              aria-label="Increase water"
              className="p-1.5 rounded-lg bg-navy-brand text-lime-brand hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Logged Meals */}
        <section className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-light-secondary" />
            </div>
          ) : (
            MEAL_TYPES.map((mt) => {
              const items = entries.filter((e) => e.mealType === mt.id);
              const groupCal = items.reduce((a, b) => a + b.calories, 0);
              return (
                <div
                  key={mt.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-headline font-bold text-base text-navy-brand">
                      {mt.label}
                    </h3>
                    <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                      {groupCal} kcal
                    </span>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-light-on-surface-variant">
                      No items logged for {mt.label.toLowerCase()} yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-light-outline-variant">
                      {items.map((item) => (
                        <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-navy-brand">
                              {item.name}{' '}
                              <span
                                className={`inline-block w-2 h-2 rounded-full ml-1 ${
                                  item.isVeg ? 'bg-success' : 'bg-red-600'
                                }`}
                                title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                              />
                            </p>
                            <p className="text-xs font-mono text-light-on-surface-variant tabular-nums">
                              {item.calories} kcal &middot; P {item.protein}g &middot; C {item.carbs}g &middot; F {item.fat}g
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1.5 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        {/* Add Food Search & Custom Form */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline font-bold text-base text-navy-brand inline-flex items-center gap-2">
                <Utensils className="w-4 h-4 text-light-secondary" />
                Add Food Item
              </h3>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="px-2.5 py-1.5 rounded-lg border border-light-outline-variant text-xs font-label font-semibold bg-white"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-light-outline" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search paneer, dal, oats, chicken..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Indian', 'International'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`px-2.5 py-1 rounded-md text-xs font-label font-semibold cursor-pointer ${
                    regionFilter === r
                      ? 'bg-navy-brand text-lime-brand'
                      : 'bg-light-surface-container text-navy-brand'
                  }`}
                >
                  {r}
                </button>
              ))}
              {(['all', 'veg', 'nonveg'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDietFilter(d)}
                  className={`px-2.5 py-1 rounded-md text-xs font-label font-semibold capitalize cursor-pointer ${
                    dietFilter === d
                      ? 'bg-lime-brand text-on-lime-brand'
                      : 'border border-light-outline-variant bg-white text-navy-brand'
                  }`}
                >
                  {d === 'all' ? 'All Diet' : d === 'veg' ? 'Veg' : 'Non-Veg'}
                </button>
              ))}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-light-outline-variant pr-1">
              {filteredFoods.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-navy-brand">{item.name}</p>
                    <p className="text-[11px] font-mono text-light-on-surface-variant tabular-nums">
                      {item.region} &middot; {item.calories} kcal &middot; {item.protein}g P
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleQuickAdd(item)}
                    className="px-2.5 py-1.5 rounded-lg bg-navy-brand text-lime-brand text-xs font-label font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCustomSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-headline font-bold text-base text-navy-brand">Log Custom Meal</h3>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Meal name (e.g. Homemade Besan Chilla)"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                required
                min={0}
                value={customCal}
                onChange={(e) => setCustomCal(e.target.value)}
                placeholder="Calories (kcal)"
                className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs tabular-nums"
              />
              <input
                type="number"
                required
                min={0}
                value={customPro}
                onChange={(e) => setCustomPro(e.target.value)}
                placeholder="Protein (g)"
                className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={customCarb}
                onChange={(e) => setCustomCarb(e.target.value)}
                placeholder="Carbs (g)"
                className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={customFat}
                onChange={(e) => setCustomFat(e.target.value)}
                placeholder="Fat (g)"
                className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs tabular-nums"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-navy-brand">
              <input
                type="checkbox"
                checked={customVeg}
                onChange={(e) => setCustomVeg(e.target.checked)}
              />
              Vegetarian meal
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-xs hover:opacity-90 cursor-pointer"
            >
              Add Custom Meal to {MEAL_TYPES.find((m) => m.id === mealType)?.label}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
