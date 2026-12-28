import { useState } from 'react';
import { MailCheck, RefreshCw, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function EmailVerificationBanner() {
  const { user, isEmailVerified, resendVerification, refreshProfile } = useAuth();
  const [busy, setBusy] = useState<'resend' | 'refresh' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!user || isEmailVerified) return null;

  const handleResend = async () => {
    setBusy('resend');
    setNotice(null);
    try {
      await resendVerification();
      setNotice('Verification link sent. Check your inbox and spam folder.');
    } catch {
      setNotice('Could not send right now. Please wait a minute and try again.');
    } finally {
      setBusy(null);
    }
  };

  const handleRefresh = async () => {
    setBusy('refresh');
    setNotice(null);
    try {
      await refreshProfile();
      setNotice('Status refreshed. If still locked, click the link in your email first.');
    } catch {
      setNotice('Could not refresh account status right now.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-amber-900">
          <MailCheck className="w-5 h-5 shrink-0 mt-0.5 text-warning" aria-hidden="true" />
          <div className="text-sm">
            <span className="font-semibold">Verify your email to unlock saving & syncing.</span>{' '}
            <span className="text-amber-800">
              We sent a link to <strong>{user.email}</strong>.
            </span>
            {notice && <p className="text-xs text-amber-900 mt-1">{notice}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleResend}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-amber-900 font-label text-xs font-semibold hover:bg-amber-100 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            {busy === 'resend' ? 'Sending...' : 'Resend Email'}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-brand text-white font-label text-xs font-semibold hover:bg-dark-surface-container disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy === 'refresh' ? 'animate-spin' : ''}`} aria-hidden="true" />
            I&apos;ve Verified
          </button>
        </div>
      </div>
    </div>
  );
}
