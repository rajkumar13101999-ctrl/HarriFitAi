import { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, ShoppingBag, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatInr, GOAL_LABELS, STORE_PRODUCTS } from '../data/catalog';
import { fetchAllUsersForAdmin } from '../lib/firestoreService';
import { UserProfile } from '../types';

export function AdminDashboardPage() {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    void (async () => {
      try {
        const list = await fetchAllUsersForAdmin();
        setUsers(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load registered member directory.');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-10 text-center max-w-lg mx-auto">
        <ShieldCheck className="w-10 h-10 mx-auto text-light-outline mb-3" />
        <h2 className="font-headline font-bold text-xl text-navy-brand">Admin Access Restricted</h2>
        <p className="text-sm text-light-on-surface-variant mt-2">
          This console is restricted to verified platform administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-navy-brand text-white rounded-2xl p-6 border border-dark-outline-variant flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-label font-semibold uppercase tracking-wider text-lime-brand">
            Platform Administration
          </p>
          <h2 className="font-headline font-bold text-2xl mt-1">HARRYFIT AI Admin Console</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-xs font-label text-lime-brand">
          <ShieldCheck className="w-4 h-4" /> Verified Admin Session
        </span>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-light-error-container text-light-on-error-container text-xs">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label text-light-on-surface-variant">
            <span>Registered Members</span>
            <Users className="w-4 h-4 text-light-secondary" />
          </div>
          <p className="font-mono font-bold text-3xl text-navy-brand tabular-nums mt-2">
            {users.length}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label text-light-on-surface-variant">
            <span>Onboarded Profiles</span>
            <ShieldCheck className="w-4 h-4 text-success" />
          </div>
          <p className="font-mono font-bold text-3xl text-navy-brand tabular-nums mt-2">
            {users.filter((u) => u.onboardingComplete).length}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-label text-light-on-surface-variant">
            <span>Active Store SKUs</span>
            <ShoppingBag className="w-4 h-4 text-navy-brand" />
          </div>
          <p className="font-mono font-bold text-3xl text-navy-brand tabular-nums mt-2">
            {STORE_PRODUCTS.length}
          </p>
        </div>
      </div>

      {/* Member Directory */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant">
          <h3 className="font-headline font-bold text-base text-navy-brand">Member Profiles</h3>
        </div>
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-light-secondary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Goal</th>
                  <th className="py-3 px-4">Diet</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Onboarding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {users.map((u) => (
                  <tr key={u.ownerId}>
                    <td className="py-3 px-4 font-semibold text-navy-brand">{u.fullName}</td>
                    <td className="py-3 px-4 text-xs">{GOAL_LABELS[u.goal] || u.goal}</td>
                    <td className="py-3 px-4 text-xs capitalize">{u.dietMode || '—'}</td>
                    <td className="py-3 px-4 text-xs uppercase font-mono">
                      {u.subscriptionTier || 'free'}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {u.onboardingComplete ? 'Complete' : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Store Inventory */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant">
          <h3 className="font-headline font-bold text-base text-navy-brand">Supplement Inventory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-label uppercase text-light-on-surface-variant">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4 text-right">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {STORE_PRODUCTS.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-semibold text-navy-brand">{p.name}</td>
                  <td className="py-3 px-4 text-xs">{p.category}</td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">
                    {formatInr(p.priceInr)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
