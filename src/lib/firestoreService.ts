import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  CartItemRecord,
  ConversationMessage,
  ConversationThread,
  NutritionDaySummary,
  NutritionEntryRecord,
  OrderRecord,
  ProgressRecord,
  SubscriptionRecord,
  UserProfile,
  WeeklyWorkoutPlan,
  WorkoutPlanDay,
  WorkoutSessionRecord,
} from '../types';

const cleanId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);

// ---- User Profile & Private PII ----
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function createOrUpdateUserProfile(
  uid: string,
  data: Partial<UserProfile> & { fullName: string; goal: UserProfile['goal']; onboardingComplete: boolean },
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}`;
  const safeData = {
    fullName: data.fullName.trim().slice(0, 100) || 'Athlete',
    goal: data.goal,
    onboardingComplete: data.onboardingComplete,
    ...(data.age !== undefined ? { age: Math.max(13, Math.min(100, Number(data.age))) } : {}),
    ...(data.gender ? { gender: data.gender } : {}),
    ...(data.heightCm !== undefined ? { heightCm: Math.max(100, Math.min(250, Number(data.heightCm))) } : {}),
    ...(data.currentWeightKg !== undefined
      ? { currentWeightKg: Math.max(30, Math.min(300, Number(data.currentWeightKg))) }
      : {}),
    ...(data.targetWeightKg !== undefined
      ? { targetWeightKg: Math.max(30, Math.min(300, Number(data.targetWeightKg))) }
      : {}),
    ...(data.experience ? { experience: data.experience } : {}),
    ...(data.workoutPref ? { workoutPref: data.workoutPref } : {}),
    ...(data.equipment !== undefined ? { equipment: data.equipment.trim().slice(0, 300) } : {}),
    ...(data.dietMode ? { dietMode: data.dietMode } : {}),
    ...(data.activity ? { activity: data.activity } : {}),
    ...(data.allergies !== undefined ? { allergies: data.allergies.trim().slice(0, 300) } : {}),
    ...(data.dailyCalorieTarget !== undefined
      ? { dailyCalorieTarget: Math.max(800, Math.min(8000, Math.round(data.dailyCalorieTarget))) }
      : {}),
    ...(data.dailyProteinTarget !== undefined
      ? { dailyProteinTarget: Math.max(30, Math.min(500, Math.round(data.dailyProteinTarget))) }
      : {}),
    ...(data.waterTargetLiters !== undefined
      ? { waterTargetLiters: Math.max(1, Math.min(10, Number(data.waterTargetLiters))) }
      : {}),
    ...(data.notificationsEnabled !== undefined
      ? { notificationsEnabled: Boolean(data.notificationsEnabled) }
      : {}),
    ...(data.subscriptionTier ? { subscriptionTier: data.subscriptionTier } : {}),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        ownerId: uid,
        ...safeData,
        subscriptionTier: 'free',
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), safeData);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function savePrivateAccountEmail(uid: string, email: string): Promise<void> {
  const path = `users/${uid}/private/account`;
  try {
    const ref = doc(db, 'users', uid, 'private', 'account');
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        email: email.trim().slice(0, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- Workout History ----
export async function fetchWorkouts(uid: string): Promise<WorkoutSessionRecord[]> {
  const path = `users/${uid}/workouts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'workouts'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutSessionRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addWorkoutSession(
  uid: string,
  payload: Omit<WorkoutSessionRecord, 'id' | 'ownerId' | 'createdAt'>
): Promise<string> {
  const path = `users/${uid}/workouts`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'workouts'), {
      ownerId: uid,
      title: payload.title.trim().slice(0, 120),
      category: payload.category.trim().slice(0, 40),
      level: payload.level,
      durationMin: Math.max(1, Math.min(600, Math.round(payload.durationMin))),
      exercisesCompleted: Math.max(0, Math.min(100, Math.round(payload.exercisesCompleted))),
      totalExercises: Math.max(1, Math.min(100, Math.round(payload.totalExercises))),
      caloriesBurned: Math.max(0, Math.min(5000, Math.round(payload.caloriesBurned ?? 0))),
      notes: (payload.notes ?? '').trim().slice(0, 500),
      performedDate: payload.performedDate,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteWorkoutSession(uid: string, sessionId: string): Promise<void> {
  const path = `users/${uid}/workouts/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workouts', cleanId(sessionId)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- Nutrition ----
export async function fetchNutritionDay(
  uid: string,
  dateKey: string
): Promise<{ summary: NutritionDaySummary; entries: NutritionEntryRecord[] }> {
  const dayPath = `users/${uid}/nutrition/${dateKey}`;
  try {
    const daySnap = await getDoc(doc(db, 'users', uid, 'nutrition', dateKey));
    const entriesQ = query(
      collection(db, 'users', uid, 'nutrition', dateKey, 'entries'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(60)
    );
    const entriesSnap = await getDocs(entriesQ);
    const entries: NutritionEntryRecord[] = entriesSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<NutritionEntryRecord, 'id'>),
    }));

    const summary: NutritionDaySummary = daySnap.exists()
      ? (daySnap.data() as NutritionDaySummary)
      : {
          ownerId: uid,
          dateKey,
          waterLiters: 0,
          totalCalories: 0,
          totalProtein: 0,
          totalCarbs: 0,
          totalFat: 0,
        };

    return { summary, entries };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, dayPath);
  }
}

export async function fetchRecentNutritionDays(uid: string): Promise<NutritionDaySummary[]> {
  const path = `users/${uid}/nutrition`;
  try {
    const q = query(
      collection(db, 'users', uid, 'nutrition'),
      where('ownerId', '==', uid),
      orderBy('dateKey', 'desc'),
      limit(14)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NutritionDaySummary).reverse();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function upsertNutritionSummary(
  uid: string,
  dateKey: string,
  totals: {
    waterLiters: number;
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
  }
): Promise<void> {
  const path = `users/${uid}/nutrition/${dateKey}`;
  try {
    const ref = doc(db, 'users', uid, 'nutrition', dateKey);
    const snap = await getDoc(ref);
    const safeTotals = {
      waterLiters: Math.max(0, Math.min(15, +Number(totals.waterLiters).toFixed(2))),
      totalCalories: Math.max(0, Math.min(20000, Math.round(totals.totalCalories))),
      totalProtein: Math.max(0, Math.min(1500, Math.round(totals.totalProtein))),
      totalCarbs: Math.max(0, Math.min(3000, Math.round(totals.totalCarbs))),
      totalFat: Math.max(0, Math.min(1000, Math.round(totals.totalFat))),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, safeTotals);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        dateKey,
        ...safeTotals,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function addNutritionEntry(
  uid: string,
  dateKey: string,
  entry: Omit<NutritionEntryRecord, 'id' | 'ownerId'>,
  currentSummary: NutritionDaySummary
): Promise<NutritionEntryRecord> {
  const path = `users/${uid}/nutrition/${dateKey}/entries`;
  try {
    const payload = {
      ownerId: uid,
      mealType: entry.mealType,
      name: entry.name.trim().slice(0, 120),
      calories: Math.max(0, Math.min(5000, Math.round(entry.calories))),
      protein: Math.max(0, Math.min(300, Math.round(entry.protein))),
      carbs: Math.max(0, Math.min(500, Math.round(entry.carbs))),
      fat: Math.max(0, Math.min(300, Math.round(entry.fat))),
      isVeg: Boolean(entry.isVeg),
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'users', uid, 'nutrition', dateKey, 'entries'), payload);
    await upsertNutritionSummary(uid, dateKey, {
      waterLiters: currentSummary.waterLiters,
      totalCalories: currentSummary.totalCalories + payload.calories,
      totalProtein: currentSummary.totalProtein + payload.protein,
      totalCarbs: currentSummary.totalCarbs + payload.carbs,
      totalFat: currentSummary.totalFat + payload.fat,
    });
    return {
      id: docRef.id,
      ownerId: uid,
      mealType: payload.mealType,
      name: payload.name,
      calories: payload.calories,
      protein: payload.protein,
      carbs: payload.carbs,
      fat: payload.fat,
      isVeg: payload.isVeg,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteNutritionEntry(
  uid: string,
  dateKey: string,
  entry: NutritionEntryRecord,
  currentSummary: NutritionDaySummary
): Promise<void> {
  const path = `users/${uid}/nutrition/${dateKey}/entries/${entry.id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'nutrition', dateKey, 'entries', cleanId(entry.id)));
    await upsertNutritionSummary(uid, dateKey, {
      waterLiters: currentSummary.waterLiters,
      totalCalories: Math.max(0, currentSummary.totalCalories - entry.calories),
      totalProtein: Math.max(0, currentSummary.totalProtein - entry.protein),
      totalCarbs: Math.max(0, currentSummary.totalCarbs - entry.carbs),
      totalFat: Math.max(0, currentSummary.totalFat - entry.fat),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- Progress Records ----
export async function fetchProgressRecords(uid: string): Promise<ProgressRecord[]> {
  const path = `users/${uid}/progress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'progress'),
      where('ownerId', '==', uid),
      orderBy('recordedDate', 'asc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProgressRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addProgressRecord(
  uid: string,
  payload: Omit<ProgressRecord, 'id' | 'ownerId'>
): Promise<string> {
  const path = `users/${uid}/progress`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'progress'), {
      ownerId: uid,
      recordedDate: payload.recordedDate,
      weightKg: Math.max(30, Math.min(300, Number(payload.weightKg))),
      ...(payload.bodyFatPct !== undefined
        ? { bodyFatPct: Math.max(2, Math.min(70, Number(payload.bodyFatPct))) }
        : {}),
      ...(payload.chestCm !== undefined
        ? { chestCm: Math.max(30, Math.min(250, Number(payload.chestCm))) }
        : {}),
      ...(payload.waistCm !== undefined
        ? { waistCm: Math.max(30, Math.min(250, Number(payload.waistCm))) }
        : {}),
      ...(payload.armsCm !== undefined
        ? { armsCm: Math.max(10, Math.min(100, Number(payload.armsCm))) }
        : {}),
      ...(payload.thighsCm !== undefined
        ? { thighsCm: Math.max(20, Math.min(150, Number(payload.thighsCm))) }
        : {}),
      notes: (payload.notes ?? '').trim().slice(0, 300),
      ...(payload.photoLabel ? { photoLabel: payload.photoLabel.trim().slice(0, 80) } : {}),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteProgressRecord(uid: string, recordId: string): Promise<void> {
  const path = `users/${uid}/progress/${recordId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'progress', cleanId(recordId)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- AI Conversations ----
export async function fetchConversations(uid: string): Promise<ConversationThread[]> {
  const path = `users/${uid}/conversations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConversationThread, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createConversation(uid: string, title: string): Promise<string> {
  const path = `users/${uid}/conversations`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'conversations'), {
      ownerId: uid,
      title: title.trim().slice(0, 100) || 'Coaching Session',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteConversation(uid: string, conversationId: string): Promise<void> {
  const path = `users/${uid}/conversations/${conversationId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'conversations', cleanId(conversationId)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchMessages(
  uid: string,
  conversationId: string
): Promise<ConversationMessage[]> {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conversations', cleanId(conversationId), 'messages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConversationMessage, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addConversationMessage(
  uid: string,
  conversationId: string,
  role: 'user' | 'assistant',
  text: string
): Promise<string> {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  try {
    const ref = await addDoc(
      collection(db, 'users', uid, 'conversations', cleanId(conversationId), 'messages'),
      {
        ownerId: uid,
        role,
        text: text.trim().slice(0, 8000),
        createdAt: serverTimestamp(),
      }
    );
    await updateDoc(doc(db, 'users', uid, 'conversations', cleanId(conversationId)), {
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// ---- Cart & Orders ----
export async function fetchCart(uid: string): Promise<CartItemRecord[]> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(
      collection(db, 'users', uid, 'cart'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CartItemRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCartItem(uid: string, item: CartItemRecord): Promise<void> {
  const safeId = cleanId(item.productId);
  const path = `users/${uid}/cart/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'cart', safeId);
    const snap = await getDoc(ref);
    const qty = Math.max(1, Math.min(20, Math.round(item.qty)));
    if (snap.exists()) {
      await updateDoc(ref, { qty, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        productId: safeId,
        name: item.name.trim().slice(0, 100),
        priceInr: Math.max(1, Math.min(100000, Math.round(item.priceInr))),
        qty,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCartItem(uid: string, productId: string): Promise<void> {
  const safeId = cleanId(productId);
  const path = `users/${uid}/cart/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cart', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchOrders(uid: string): Promise<OrderRecord[]> {
  const path = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function recordOrder(
  uid: string,
  payload: Omit<OrderRecord, 'id' | 'createdAt'>
): Promise<string> {
  const path = `users/${uid}/orders`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'orders'), {
      ownerId: uid,
      orderNumber: payload.orderNumber.slice(0, 40),
      itemsSummary: payload.itemsSummary.slice(0, 400),
      itemsCount: Math.max(1, Math.min(100, Math.round(payload.itemsCount))),
      totalInr: Math.max(1, Math.min(500000, Math.round(payload.totalInr))),
      paymentMethod: payload.paymentMethod,
      paymentMode: payload.paymentMode,
      status: payload.status === 'paid' ? 'pending' : payload.status,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// ---- Subscription ----
export async function fetchSubscription(uid: string): Promise<SubscriptionRecord | null> {
  const path = `users/${uid}/subscriptions/current`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'subscriptions', 'current'));
    return snap.exists() ? (snap.data() as SubscriptionRecord) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveSubscription(
  uid: string,
  plan: 'free' | 'pro',
  status: 'active' | 'cancelled'
): Promise<void> {
  const path = `users/${uid}/subscriptions/current`;
  try {
    const ref = doc(db, 'users', uid, 'subscriptions', 'current');
    const snap = await getDoc(ref);
    const priceInr = plan === 'pro' ? 499 : 0;
    if (snap.exists()) {
      await updateDoc(ref, { plan, status, priceInr, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        plan,
        status,
        priceInr,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await updateDoc(doc(db, 'users', uid), {
      subscriptionTier: plan,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- Active AI Weekly Workout Plan ----
export async function fetchWeeklyWorkoutPlan(uid: string): Promise<WeeklyWorkoutPlan | null> {
  const path = `users/${uid}/workoutPlans/current`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'workoutPlans', 'current'));
    if (!snap.exists()) return null;
    const raw = snap.data() as {
      planName: string;
      summary: string;
      weeklySplitType: string;
      coachNote: string;
      daysPerWeek: number;
      sessionDurationMin: number;
      daysJson: string;
      generatedAt?: string;
    };
    const days = JSON.parse(raw.daysJson || '[]') as WorkoutPlanDay[];
    if (!Array.isArray(days)) return null;
    return {
      planName: raw.planName,
      summary: raw.summary,
      weeklySplitType: raw.weeklySplitType,
      coachNote: raw.coachNote,
      daysPerWeek: raw.daysPerWeek,
      sessionDurationMin: raw.sessionDurationMin,
      days,
      generatedAt: raw.generatedAt,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveWeeklyWorkoutPlan(uid: string, plan: WeeklyWorkoutPlan): Promise<void> {
  const path = `users/${uid}/workoutPlans/current`;
  try {
    const ref = doc(db, 'users', uid, 'workoutPlans', 'current');
    const snap = await getDoc(ref);
    const sanitizedDays: WorkoutPlanDay[] = plan.days.slice(0, 7).map((d) => ({
      day: String(d.day || '').slice(0, 20),
      focus: String(d.focus || '').slice(0, 120),
      isRestDay: Boolean(d.isRestDay),
      durationMin: Math.max(0, Math.min(180, Math.round(Number(d.durationMin) || 0))),
      warmup: d.warmup ? String(d.warmup).slice(0, 220) : '',
      exercises: (Array.isArray(d.exercises) ? d.exercises : []).slice(0, 10).map((ex) => ({
        name: String(ex.name || '').slice(0, 90),
        sets: String(ex.sets || '1').slice(0, 20),
        reps: String(ex.reps || '').slice(0, 30),
        restSec: Math.max(0, Math.min(300, Math.round(Number(ex.restSec) || 60))),
        tip: ex.tip ? String(ex.tip).slice(0, 160) : '',
      })),
      cooldown: d.cooldown ? String(d.cooldown).slice(0, 220) : '',
    }));
    const daysJson = JSON.stringify(sanitizedDays);
    if (daysJson.length > 25000) {
      throw new Error('Workout plan exceeded maximum storage size. Please regenerate a shorter plan.');
    }
    const payload = {
      planName: plan.planName.trim().slice(0, 120) || 'Personalized Weekly Plan',
      summary: (plan.summary || '').trim().slice(0, 600),
      weeklySplitType: (plan.weeklySplitType || 'Balanced Split').trim().slice(0, 80),
      coachNote: (plan.coachNote || '').trim().slice(0, 600),
      daysPerWeek: Math.max(3, Math.min(6, Math.round(plan.daysPerWeek || 4))),
      sessionDurationMin: Math.max(20, Math.min(90, Math.round(plan.sessionDurationMin || 45))),
      daysJson,
      generatedAt: (plan.generatedAt || new Date().toISOString()).slice(0, 40),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Admin cross-user read (enforced by isAdmin() in firestore.rules)
export async function fetchAllUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
