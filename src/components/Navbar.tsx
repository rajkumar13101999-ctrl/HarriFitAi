import {
  Activity,
  Home,
  ShieldCheck,
  Store,
  Video,
  Zap,
} from 'lucide-react';
import { AppSession, PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, hash?: string) => void;
  session: AppSession;
  goalLabel: string;
  weightKg: number;
  onOpenLogin: () => void;
  onOpenHarry: () => void;
  onToggleAdminLock: () => void;
  isAdminVerified: boolean;
}

export function Navbar({
  activePage,
  onNavigate,
  session,
  goalLabel,
  weightKg,
  onOpenLogin,
  onOpenHarry,
  onToggleAdminLock,
  isAdminVerified,
}: NavbarProps) {
  const navItems: { id: PageId; label: string; hash?: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'calculator', label: 'Nutrition' },
    { id: 'trainer', label: 'Workouts' },
    { id: 'home', label: 'Store', hash: 'store' },
  ];

  const isNavActive = (item: { id: PageId; hash?: string }) => {
    if (item.hash === 'store') return false;
    return activePage === item.id;
  };

  return (
    <>
      {/* Desktop & Mobile Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-navy-brand text-light-on-primary border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-md bg-lime-brand text-on-lime-brand">
              <Zap className="w-4 h-4 md:w-5 md:h-5 fill-current" aria-hidden="true" />
            </span>
            <span className="font-headline text-base md:text-lg font-bold tracking-tight text-light-on-primary">
              HARRYFIT AI
            </span>
          </button>

          {/* Zone 2: Primary Desktop Nav Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            {activePage === 'admin' ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('admin', 'overview')}
                  className="font-label text-sm font-semibold text-lime-brand border-b-2 border-lime-brand py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin', 'users')}
                  className="font-label text-sm font-semibold text-light-on-primary-container hover:text-light-on-primary transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Users
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin', 'inventory')}
                  className="font-label text-sm font-semibold text-light-on-primary-container hover:text-light-on-primary transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Supplements
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="font-label text-sm font-semibold text-light-on-primary-container hover:text-light-on-primary transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Web Portal
                </button>
              </>
            ) : (
              navItems.map((item) => {
                const active = isNavActive(item);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigate(item.id, item.hash)}
                    className={`font-label text-sm font-semibold py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-lime-brand border-b-2 border-lime-brand'
                        : 'text-light-on-primary-container hover:text-light-on-primary border-b-2 border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })
            )}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {activePage === 'admin' ? (
              <button
                type="button"
                onClick={onToggleAdminLock}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-dark-surface-container text-light-on-primary border border-dark-outline-variant font-label text-xs font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-lime-brand" aria-hidden="true" />
                <span>{isAdminVerified ? 'Admin: Verified' : 'Role: Member'}</span>
              </button>
            ) : activePage === 'dashboard' ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-dark-surface-container text-light-on-primary font-label text-xs font-semibold border border-dark-outline-variant whitespace-nowrap shrink-0 tabular-nums">
                  {goalLabel} · {weightKg} kg
                </span>
                <button
                  type="button"
                  onClick={onOpenHarry}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-lime-brand font-label text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Ask Harry
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hidden md:inline-flex items-center justify-center px-5 py-2 rounded-full bg-dark-surface-container text-light-on-primary border border-dark-outline-variant font-label text-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {session.signedIn ? session.name.split(' ')[0] : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={onOpenHarry}
                  className="md:hidden inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-lime-brand font-label text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Ask Harry
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Fixed Mobile Bottom Tab Bar (matches MobileHome, MobileDashboard, MobileAITrainer) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-navy-brand text-light-on-primary border-t border-dark-outline-variant h-16 px-2 grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
            activePage === 'home' ? 'text-lime-brand' : 'text-light-on-primary-container'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
            activePage === 'dashboard' || activePage === 'calculator'
              ? 'text-lime-brand'
              : 'text-light-on-primary-container'
          }`}
        >
          <Activity className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Tracker</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('trainer')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
            activePage === 'trainer' ? 'text-lime-brand' : 'text-light-on-primary-container'
          }`}
        >
          <Video className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">AI Coach</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home', 'store')}
          className="flex flex-col items-center justify-center gap-1 min-h-[44px] text-light-on-primary-container"
        >
          <Store className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-semibold">Store</span>
        </button>
      </nav>
    </>
  );
}
