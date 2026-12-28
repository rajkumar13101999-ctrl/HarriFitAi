import { PageId } from '../types';

interface FooterProps {
  activePage: PageId;
  onNavigate: (page: PageId, hash?: string) => void;
}

export function Footer({ activePage, onNavigate }: FooterProps) {
  return (
    <footer className="bg-navy-brand text-light-on-primary-container border-t border-dark-outline-variant mt-12 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
        <span className="font-body text-sm">
          {activePage === 'admin'
            ? 'HARRYFIT AI · Admin Control Center'
            : 'HARRYFIT AI · Your Personal AI Fitness Coach'}
        </span>

        <div className="flex flex-wrap items-center gap-6">
          <span className="font-mono text-xs">
            {activePage === 'admin'
              ? 'Role-Based Access Control · Encrypted'
              : 'Secured by Razorpay UPI · Cards · Net Banking'}
          </span>
          <button
            type="button"
            onClick={() => onNavigate(activePage === 'admin' ? 'home' : 'admin')}
            className="font-label text-xs font-semibold text-lime-brand hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activePage === 'admin' ? 'Back to Portal' : 'Admin Console'}
          </button>
        </div>
      </div>
    </footer>
  );
}
