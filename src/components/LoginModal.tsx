import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { AppSession } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  session: AppSession;
  onClose: () => void;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
}

export function LoginModal({
  isOpen,
  session,
  onClose,
  onSignIn,
  onSignOut,
  onOpenAdmin,
}: LoginModalProps) {
  const [email, setEmail] = useState(session.email || 'athlete@harryfit.ai');
  const [password, setPassword] = useState('••••••••');

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    onSignIn(email.trim());
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-navy-brand/80 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest rounded-xl p-6 md:p-8 max-w-md w-full border border-light-outline-variant flex flex-col gap-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            {session.signedIn ? 'Your Account' : 'Sign in to HARRYFIT AI'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="w-8 h-8 rounded-full hover:bg-light-surface-container-low flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {session.signedIn ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-md bg-light-surface-container-low">
              <p className="font-label text-sm font-semibold text-light-on-surface">
                {session.name}
              </p>
              <p className="font-mono text-xs text-light-on-surface-variant">{session.email}</p>
              <p className="font-body text-xs text-light-secondary mt-1">
                Role: {session.role === 'admin' ? 'Administrator' : 'Member'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="w-full py-2.5 rounded-full bg-navy-brand text-lime-brand font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              Open Admin Console
            </button>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="athlete@harryfit.ai"
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant font-body text-sm text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Password
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-md border border-light-outline-variant font-body text-sm text-light-on-surface"
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Sign In
            </button>
            <p className="text-center font-body text-xs text-light-on-surface-variant">
              Tip: Sign in with <span className="font-mono">harry.admin@harryfit.ai</span> for
              verified Admin access.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
