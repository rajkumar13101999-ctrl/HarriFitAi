import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Camera, Loader2, Plus, Trash2, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { todayDateKey } from '../data/catalog';
import {
  addProgressRecord,
  deleteProgressRecord,
  fetchProgressRecords,
  fetchWorkouts,
} from '../lib/firestoreService';
import { ProgressRecord, WorkoutSessionRecord } from '../types';

const PHOTO_STORAGE_PREFIX = 'harryfit_progress_photo_';

export function ProgressPage() {
  const { user, profile, isEmailVerified } = useAuth();
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<'week' | 'month'>('month');
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [recordedDate, setRecordedDate] = useState(todayDateKey());
  const [weightKg, setWeightKg] = useState(
    profile?.currentWeightKg ? String(profile.currentWeightKg) : ''
  );
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [armsCm, setArmsCm] = useState('');
  const [thighsCm, setThighsCm] = useState('');
  const [notes, setNotes] = useState('');
  const [photoLabel, setPhotoLabel] = useState('');
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user || !isEmailVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [p, w] = await Promise.all([
        fetchProgressRecords(user.uid),
        fetchWorkouts(user.uid),
      ]);
      setRecords(p);
      setWorkouts(w);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load progress records.');
    } finally {
      setLoading(false);
    }
  }, [user, isEmailVerified]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handlePhotoPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.2 * 1024 * 1024) {
      setNotice('Please select a photo under 1.2 MB for local preview storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingPhotoDataUrl(reader.result);
        setPhotoLabel(file.name.slice(0, 60));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isEmailVerified || !weightKg) {
      setNotice('Please verify your email and enter your weight before saving.');
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const id = await addProgressRecord(user.uid, {
        recordedDate,
        weightKg: Number(weightKg),
        ...(bodyFatPct ? { bodyFatPct: Number(bodyFatPct) } : {}),
        ...(chestCm ? { chestCm: Number(chestCm) } : {}),
        ...(waistCm ? { waistCm: Number(waistCm) } : {}),
        ...(armsCm ? { armsCm: Number(armsCm) } : {}),
        ...(thighsCm ? { thighsCm: Number(thighsCm) } : {}),
        notes,
        ...(photoLabel ? { photoLabel } : {}),
      });
      if (pendingPhotoDataUrl) {
        try {
          localStorage.setItem(`${PHOTO_STORAGE_PREFIX}${id}`, pendingPhotoDataUrl);
        } catch {
          // Local quota full; metadata still saved in Firestore
        }
      }
      setBodyFatPct('');
      setChestCm('');
      setWaistCm('');
      setArmsCm('');
      setThighsCm('');
      setNotes('');
      setPhotoLabel('');
      setPendingPhotoDataUrl(null);
      setNotice('Progress check-in saved!');
      await loadAll();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not save progress record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !isEmailVerified) return;
    await deleteProgressRecord(user.uid, id);
    localStorage.removeItem(`${PHOTO_STORAGE_PREFIX}${id}`);
    await loadAll();
  };

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (range === 'week' ? 7 : 30));
  const cutoffKey = cutoff.toISOString().slice(0, 10);

  const chartData = records
    .filter((r) => r.recordedDate >= cutoffKey)
    .map((r) => ({ date: r.recordedDate.slice(5), Weight: r.weightKg }));

  // Workout consistency chart (sessions grouped by week/day)
  const consistencyMap = new Map<string, number>();
  workouts
    .filter((w) => w.performedDate >= cutoffKey)
    .forEach((w) => {
      const k = w.performedDate.slice(5);
      consistencyMap.set(k, (consistencyMap.get(k) || 0) + 1);
    });
  const consistencyData = Array.from(consistencyMap.entries()).map(([date, sessions]) => ({
    date,
    Sessions: sessions,
  }));

  const startWeight = records[0]?.weightKg;
  const latestWeight = records[records.length - 1]?.weightKg;
  const targetWeight = profile?.targetWeightKg;
  const goalPct =
    startWeight && latestWeight && targetWeight && startWeight !== targetWeight
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (Math.abs(startWeight - latestWeight) / Math.abs(startWeight - targetWeight)) * 100
            )
          )
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline font-bold text-2xl text-navy-brand">
            Fitness Progress Tracker
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            Log weight, body measurements, workout consistency, and private progress photos.
          </p>
        </div>
        <div className="flex gap-1.5 p-1 rounded-xl bg-light-surface-container border border-light-outline-variant">
          {(['week', 'month'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-label font-semibold capitalize cursor-pointer ${
                range === r ? 'bg-navy-brand text-lime-brand' : 'text-light-on-surface-variant'
              }`}
            >
              {r === 'week' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          {notice}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <p className="text-xs font-label text-light-on-surface-variant">Latest Weight</p>
          <p className="font-mono font-bold text-2xl text-navy-brand tabular-nums mt-1">
            {latestWeight ? `${latestWeight} kg` : '—'}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <p className="text-xs font-label text-light-on-surface-variant">Target Weight</p>
          <p className="font-mono font-bold text-2xl text-light-secondary tabular-nums mt-1">
            {targetWeight ? `${targetWeight} kg` : 'Set in Profile'}
          </p>
        </div>
        <div className="bg-navy-brand text-white rounded-2xl p-5">
          <p className="text-xs font-label text-dark-primary">Goal Completion</p>
          <p className="font-mono font-bold text-2xl text-lime-brand tabular-nums mt-1">
            {goalPct}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <h3 className="font-headline font-bold text-base text-navy-brand mb-3">
            Weight Trajectory
          </h3>
          {chartData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-light-on-surface-variant border border-dashed border-light-outline-variant rounded-xl">
              <TrendingUp className="w-5 h-5 mr-2" /> No records in selected range.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E3E5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="Weight" stroke="#1DA1F2" strokeWidth={3} dot={{ r: 4, fill: '#FF7A00', stroke: '#0B0F14' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <h3 className="font-headline font-bold text-base text-navy-brand mb-3">
            Workout Consistency
          </h3>
          {consistencyData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-light-on-surface-variant border border-dashed border-light-outline-variant rounded-xl">
              No workout sessions in selected range.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={consistencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E3E5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="Sessions" fill="#FF7A00" stroke="#0B0F14" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Add Record Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 space-y-4"
      >
        <h3 className="font-headline font-bold text-lg text-navy-brand">Log Check-In</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Date</label>
            <input
              type="date"
              required
              value={recordedDate}
              onChange={(e) => setRecordedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Weight (kg) *</label>
            <input
              type="number"
              required
              min={30}
              max={300}
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Body Fat (%)</label>
            <input
              type="number"
              min={2}
              max={70}
              step="0.1"
              value={bodyFatPct}
              onChange={(e) => setBodyFatPct(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Waist (cm)</label>
            <input
              type="number"
              min={30}
              max={250}
              step="0.1"
              value={waistCm}
              onChange={(e) => setWaistCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Chest (cm)</label>
            <input
              type="number"
              min={30}
              max={250}
              step="0.1"
              value={chestCm}
              onChange={(e) => setChestCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Arms (cm)</label>
            <input
              type="number"
              min={10}
              max={100}
              step="0.1"
              value={armsCm}
              onChange={(e) => setArmsCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">Thighs (cm)</label>
            <input
              type="number"
              min={20}
              max={150}
              step="0.1"
              value={thighsCm}
              onChange={(e) => setThighsCm(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-label font-semibold mb-1">
              Progress Photo (device only)
            </label>
            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-navy-brand/40 bg-light-surface-container-low text-xs font-label font-semibold text-navy-brand cursor-pointer hover:bg-light-surface-container">
              <Camera className="w-4 h-4" />
              {photoLabel ? photoLabel.slice(0, 18) : 'Choose Image'}
              <input type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
            </label>
          </div>
        </div>
        <p className="text-[11px] text-light-on-surface-variant">
          Progress photos are kept privately on this browser for quick before/after comparison;
          only the date and optional label are synced to your cloud history.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes (sleep, energy, strength milestones)"
            className="flex-1 px-3 py-2 rounded-lg border border-light-outline-variant text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Save Check-In
          </button>
        </div>
      </form>

      {/* Historical Records + Photo Gallery */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-light-secondary" />
          </div>
        ) : records.length === 0 ? (
          <p className="py-12 text-center text-sm text-light-on-surface-variant">
            No progress records logged yet. Add your first check-in above!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Measurements</th>
                  <th className="py-3 px-4">Photo</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {records.slice().reverse().map((r) => {
                  const localPhoto = localStorage.getItem(`${PHOTO_STORAGE_PREFIX}${r.id}`);
                  return (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{r.recordedDate}</td>
                      <td className="py-3 px-4 font-mono font-bold text-navy-brand tabular-nums">
                        {r.weightKg} kg
                        {r.bodyFatPct ? (
                          <span className="text-xs font-normal text-light-on-surface-variant ml-1.5">
                            ({r.bodyFatPct}% BF)
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 text-xs text-light-on-surface-variant">
                        {[
                          r.chestCm ? `Chest ${r.chestCm}cm` : null,
                          r.waistCm ? `Waist ${r.waistCm}cm` : null,
                          r.armsCm ? `Arms ${r.armsCm}cm` : null,
                          r.thighsCm ? `Thighs ${r.thighsCm}cm` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                        {r.notes && <p className="mt-0.5 text-navy-brand/80">{r.notes}</p>}
                      </td>
                      <td className="py-3 px-4">
                        {localPhoto ? (
                          <img
                            src={localPhoto}
                            alt={r.photoLabel || 'Progress photo'}
                            className="w-12 h-12 rounded-lg object-cover border border-light-outline-variant"
                          />
                        ) : r.photoLabel ? (
                          <span className="text-xs text-light-on-surface-variant">{r.photoLabel}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDelete(r.id)}
                          aria-label={`Delete check-in ${r.recordedDate}`}
                          className="p-1.5 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
