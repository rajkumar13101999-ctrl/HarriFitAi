import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type AuthMode = 'login' | 'register' | 'reset';

function mapFirebaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Incorrect email or password. Please double-check and try again.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'No account found with that email address.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password should be at least 6 characters long.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console. Please use Google Sign-In or enable Email/Password under Firebase Authentication → Sign-in method.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  return 'Authentication failed. Please check your details and try again.';
}

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get('mode') === 'register'
      ? 'register'
      : searchParams.get('mode') === 'reset'
      ? 'reset'
      : 'login';

  const { user, signInGoogle, loginEmail, registerEmail, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user && mode === 'login' && !busy) {
      navigate(from, { replace: true });
    }
  }, [user, mode, busy, navigate, from]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginEmail(email, password);
        navigate(from, { replace: true });
      } else if (mode === 'register') {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          setBusy(false);
          return;
        }
        await registerEmail(fullName, email, password);
        setSuccess(
          'Account created! We sent a verification link to your email. Please verify before accessing your dashboard.'
        );
        navigate('/onboarding', { replace: true });
      } else {
        await resetPassword(email);
        setSuccess('Password reset email sent. Check your inbox for reset instructions.');
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      await signInGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-brand text-white flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between p-12 bg-dark-surface-container-lowest border-r border-dark-outline-variant">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-9 h-9 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
            <Activity className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight">
            HARRYFIT <span className="text-lime-brand">AI</span>
          </span>
        </Link>

        <div className="space-y-5 max-w-md">
          <h1 className="font-headline font-bold text-4xl leading-tight">
            Your private <span className="text-lime-brand">AI fitness command center</span>
          </h1>
          <p className="text-sm text-dark-primary leading-relaxed">
            Every workout, macro log, progress chart, and coaching thread belongs strictly to your
            account and stays synced across desktop, tablet, and mobile.
          </p>
          <div className="flex items-start gap-3 p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant text-xs text-dark-primary">
            <ShieldCheck className="w-5 h-5 text-lime-brand shrink-0 mt-0.5" />
            <p>
              Protected by verified cloud authentication and strict per-user privacy rules. No
              payment card details are ever stored.
            </p>
          </div>
        </div>

        <p className="text-xs text-dark-primary/80">
          HARRYFIT AI &middot; Your Personal AI Fitness Coach
        </p>
      </div>

      {/* Right Auth Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-light-surface-container-lowest text-navy-brand rounded-2xl p-7 sm:p-9 shadow-2xl border border-light-outline-variant">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-headline font-bold text-lg">
              HARRYFIT <span className="text-light-secondary">AI</span>
            </span>
          </div>

          <h2 className="font-headline font-bold text-2xl text-navy-brand">
            {mode === 'login'
              ? 'Welcome back'
              : mode === 'register'
              ? 'Create your account'
              : 'Reset your password'}
          </h2>
          <p className="text-sm text-light-on-surface-variant mt-1 mb-6">
            {mode === 'login'
              ? 'Sign in to access your workouts, nutrition, and AI coach.'
              : mode === 'register'
              ? 'Start building your personalized training & macro plan.'
              : 'Enter your email and we will send you a password reset link.'}
          </p>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-light-surface-container mb-6">
            {(
              [
                ['login', 'Sign In'],
                ['register', 'Register'],
                ['reset', 'Reset'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError(null);
                  setSuccess(null);
                }}
                className={`py-2 rounded-lg font-label text-xs font-semibold cursor-pointer transition-colors ${
                  mode === id
                    ? 'bg-navy-brand text-white shadow-sm'
                    : 'text-light-on-surface-variant hover:text-navy-brand'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-light-error-container text-light-on-error-container text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-success" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-label font-semibold text-navy-brand mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-white text-sm text-navy-brand focus:border-navy-brand focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-label font-semibold text-navy-brand mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-white text-sm text-navy-brand focus:border-navy-brand focus:outline-none"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-label font-semibold text-navy-brand">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('reset')}
                      className="text-xs font-label font-medium text-light-secondary hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-white text-sm text-navy-brand focus:border-navy-brand focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-lime-brand text-on-lime-brand font-label font-bold text-sm hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          {mode !== 'reset' && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-light-outline-variant" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-light-on-surface-variant font-label">
                    Or continue with
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="w-full py-2.5 rounded-xl border border-light-outline-variant bg-white hover:bg-light-surface-container text-navy-brand font-label font-semibold text-sm flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <span className="w-5 h-5 rounded-full bg-navy-brand text-lime-brand flex items-center justify-center font-headline font-bold text-xs">
                  G
                </span>
                Continue with Google
              </button>
            </>
          )}

          <p className="text-center text-xs text-light-on-surface-variant mt-6">
            <Link to="/" className="hover:underline">
              &larr; Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
