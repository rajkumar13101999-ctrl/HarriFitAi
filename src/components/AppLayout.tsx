import { ReactNode, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Calculator,
  Camera,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EmailVerificationBanner } from './EmailVerificationBanner';
import { AskHarryWidget } from './AskHarryWidget';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

const SIDEBAR_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/coach', label: 'AI Coach', icon: Sparkles },
  { to: '/form-coach', label: 'AI Form Coach', icon: Camera },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Nutrition', icon: Utensils },
  { to: '/calculator', label: 'Protein Calculator', icon: Calculator },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/store', label: 'Supplement Store', icon: ShoppingBag },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/admin', label: 'Admin Console', icon: ShieldCheck, adminOnly: true },
];

const MOBILE_TABS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/coach', label: 'AI Coach', icon: Sparkles },
  { to: '/nutrition', label: 'Nutrition', icon: Utensils },
  { to: '/profile', label: 'Profile', icon: User },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleItems = SIDEBAR_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const currentTitle =
    visibleItems.find((i) => location.pathname.startsWith(i.to))?.label || 'HARRYFIT AI';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Member';
  const tierLabel = profile?.subscriptionTier === 'pro' ? 'Pro Plan' : 'Free Plan';

  return (
    <div className="min-h-screen bg-light-surface flex">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-navy-brand text-white border-r border-dark-outline-variant sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-dark-outline-variant">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
            <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
              <Activity className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tight">
              HARRYFIT <span className="text-lime-brand">AI</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-label text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-lime-brand text-on-lime-brand font-semibold'
                      : 'text-dark-primary hover:bg-dark-surface-container hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-dark-outline-variant bg-dark-surface-container-lowest">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center font-headline font-bold text-sm text-lime-brand shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{displayName}</p>
              <p className="text-xs text-dark-primary truncate">{tierLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dark-outline-variant text-xs font-label font-semibold text-dark-primary hover:text-white hover:bg-dark-surface-container cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] bg-navy-brand text-white flex flex-col h-full shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-dark-outline-variant">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <span className="font-headline font-bold text-base">
                  HARRYFIT <span className="text-lime-brand">AI</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-dark-primary hover:bg-dark-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-label text-sm font-medium ${
                        isActive
                          ? 'bg-lime-brand text-on-lime-brand font-semibold'
                          : 'text-dark-primary hover:bg-dark-surface-container hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-dark-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  void handleLogout();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-dark-outline-variant text-xs font-label font-semibold text-white hover:bg-dark-surface-container"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-navy-brand hover:bg-light-surface-container"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-headline font-bold text-lg text-navy-brand truncate">
              {currentTitle}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!profile?.onboardingComplete && location.pathname !== '/onboarding' && (
              <Link
                to="/onboarding"
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg bg-lime-brand text-on-lime-brand font-label text-xs font-semibold hover:opacity-90 whitespace-nowrap"
              >
                Complete Setup
              </Link>
            )}
            <Link
              to="/calculator"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant text-navy-brand font-label text-xs font-semibold hover:bg-light-surface-container whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" />
              Targets
            </Link>
            <Link
              to="/store"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant text-navy-brand font-label text-xs font-semibold hover:bg-light-surface-container whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Store
            </Link>
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-navy-brand text-lime-brand flex items-center justify-center font-headline font-bold text-xs shrink-0"
              title={displayName}
            >
              {displayName.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <EmailVerificationBanner />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile 5-Tab Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-navy-brand border-t border-dark-outline-variant flex items-center justify-around z-30"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 flex-1 h-full text-[11px] font-label transition-colors ${
                  isActive ? 'text-lime-brand font-semibold' : 'text-dark-primary'
                }`
              }
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Hide floating widget on full-screen AI Coach page */}
      {!location.pathname.startsWith('/coach') && <AskHarryWidget />}
    </div>
  );
}
