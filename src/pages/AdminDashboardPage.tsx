import { useState } from 'react';
import {
  Bot,
  CreditCard,
  Lock,
  Search,
  Users,
  Video,
} from 'lucide-react';
import { formatInr } from '../data/fitnessData';
import { AdminUser, OrderRecord, PageId, SupplementProduct } from '../types';

interface AdminDashboardPageProps {
  isAdminVerified: boolean;
  onToggleAdminLock: () => void;
  users: AdminUser[];
  products: SupplementProduct[];
  extraInventory: { id: string; name: string; stock: number }[];
  orders: OrderRecord[];
  onRestockProduct: (id: string, isExtra: boolean) => void;
  onNavigate: (page: PageId) => void;
}

export function AdminDashboardPage({
  isAdminVerified,
  onToggleAdminLock,
  users,
  products,
  extraInventory,
  orders,
  onRestockProduct,
  onNavigate,
}: AdminDashboardPageProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'member'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isAdminVerified) {
    return (
      <section className="flex-1 max-w-2xl w-full mx-auto px-4 md:px-6 py-20 flex flex-col items-center justify-center text-center gap-6">
        <div className="w-16 h-16 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
          <Lock className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-3xl font-bold text-light-on-surface">
          Admin Access Required
        </h1>
        <p className="font-body text-base text-light-on-surface-variant max-w-prose">
          This HARRYFIT AI control panel is restricted to authorized administrators. Standard member
          and trainer accounts cannot view user records, revenue, or inventory controls.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onToggleAdminLock}
            className="px-6 py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Switch to Admin Session
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            Return to Member Portal
          </button>
        </div>
      </section>
    );
  }

  const baseRevenue = 1840000;
  const sessionRevenue = orders.reduce((acc, o) => acc + o.amountInr, 0);
  const totalRevenueLakhs = ((baseRevenue + sessionRevenue) / 100000).toFixed(2);
  const totalOrders = 1142 + orders.length;

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const combinedInventory = [
    ...products.map((p) => ({ id: p.id, name: p.name, stock: p.stock, isExtra: false })),
    ...extraInventory.map((i) => ({ ...i, isExtra: true })),
  ];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-6 md:gap-8">
      {/* Page Header */}
      <section id="overview" className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface">
            Admin Control Center
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant mt-1">
            Signed in as harry.admin@harryfit.ai · Role-based access enforced
          </p>
        </div>
        <span className="font-label text-xs font-semibold text-success">
          Razorpay &amp; Gemini Coach active
        </span>
      </section>

      {/* 4 Admin KPI Cards */}
      <section
        aria-label="Platform KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-stretch"
      >
        <article className="bg-light-surface-container-lowest rounded-lg p-5 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-sm font-semibold text-light-on-surface-variant">
              Active Members
            </span>
            <Users className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </div>
          <span className="font-mono text-[28px] font-bold text-light-on-surface tabular-nums">
            12,480
          </span>
          <span className="font-label text-xs font-semibold text-light-secondary tabular-nums">
            +8.4% this month
          </span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg p-5 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-sm font-semibold text-light-on-surface-variant">
              Store Revenue (MTD)
            </span>
            <CreditCard className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          </div>
          <span className="font-mono text-[28px] font-bold text-light-on-surface tabular-nums">
            ₹{totalRevenueLakhs}L
          </span>
          <span className="font-label text-xs text-light-on-surface-variant tabular-nums">
            {totalOrders.toLocaleString()} Razorpay orders
          </span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg p-5 md:p-6 border border-light-outline-variant flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-sm font-semibold text-light-on-surface-variant">
              AI Camera Sessions
            </span>
            <Video className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </div>
          <span className="font-mono text-[28px] font-bold text-light-on-surface tabular-nums">
            3,920
          </span>
          <span className="font-label text-xs font-semibold text-light-secondary tabular-nums">
            94.2% form accuracy
          </span>
        </article>

        <article className="bg-navy-brand text-light-on-primary rounded-lg p-5 md:p-6 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-sm font-semibold text-light-on-primary-container">
              Ask Harry Chats
            </span>
            <Bot className="w-4 h-4 text-lime-brand" aria-hidden="true" />
          </div>
          <span className="font-mono text-[28px] font-bold text-light-on-primary tabular-nums">
            1,640
          </span>
          <span className="font-label text-xs text-lime-brand">
            Top query: 30-min workouts
          </span>
        </article>
      </section>

      {/* User & Role Management + Inventory */}
      <section id="users" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-5">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
                User &amp; Role Management
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Filter accounts by access role or search by name.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search user..."
                  className="pl-9 pr-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant font-body text-xs text-light-on-surface"
                />
              </div>
              <div
                className="inline-flex rounded-full bg-light-surface-container-low p-1 border border-light-outline-variant"
                role="group"
                aria-label="Filter users by role"
              >
                {(['all', 'admin', 'member'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`px-3.5 py-1 rounded-full font-label text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      roleFilter === r
                        ? 'bg-navy-brand text-light-on-primary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-semibold">
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Platform</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container-low font-body text-sm">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-light-on-surface-variant">
                      No accounts match &ldquo;{searchQuery}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                      <td className="py-3.5 pr-4">
                        <span className="font-label text-sm font-semibold text-light-on-surface block">
                          {u.name}
                        </span>
                        <span className="font-mono text-xs text-light-on-surface-variant">
                          {u.email}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-label text-xs font-semibold text-light-on-surface capitalize">
                        {u.role}
                      </td>
                      <td className="py-3.5 pr-4 text-light-on-surface-variant text-xs">
                        {u.platform}
                      </td>
                      <td
                        className={`py-3.5 text-right font-label text-xs font-semibold whitespace-nowrap ${
                          u.status === 'Active' ? 'text-success' : 'text-warning'
                        }`}
                      >
                        {u.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* Supplement Inventory */}
        <article
          id="inventory"
          className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4"
        >
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Supplement Inventory
            </h2>
            <span className="font-mono text-xs text-light-secondary tabular-nums">
              {combinedInventory.length} SKUs
            </span>
          </header>

          <div className="divide-y divide-light-surface-container-low font-body text-sm">
            {combinedInventory.map((item) => {
              const low = item.stock < 25;
              return (
                <div key={item.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-light-on-surface block">{item.name}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        low ? 'text-warning font-semibold' : 'text-light-secondary'
                      }`}
                    >
                      {item.stock} {low ? 'low stock' : 'in stock'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestockProduct(item.id, item.isExtra)}
                    className="px-3 py-1 rounded-full bg-light-surface-container-low hover:bg-lime-brand text-light-on-surface font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    +10
                  </button>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Recent Session Orders */}
      {orders.length > 0 && (
        <section className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-lg font-bold text-light-on-surface">
            Recent Checkout Orders
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-semibold">
                  <th className="py-2 pr-4">Order ID</th>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Method</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container-low font-body text-sm">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-light-on-surface-variant">
                      {ord.id}
                    </td>
                    <td className="py-2.5 pr-4 text-light-on-surface">{ord.productName}</td>
                    <td className="py-2.5 pr-4 text-light-on-surface-variant text-xs">
                      {ord.method}
                    </td>
                    <td className="py-2.5 text-right font-mono text-sm font-bold text-light-on-surface tabular-nums">
                      {formatInr(ord.amountInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
