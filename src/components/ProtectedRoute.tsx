import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
  allowUnverified?: boolean;
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
  allowUnverified = true,
}: ProtectedRouteProps) {
  const { user, authReady, isAdmin, isEmailVerified } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center gap-3 text-navy-brand">
        <Loader2 className="w-8 h-8 animate-spin text-light-secondary" aria-hidden="true" />
        <p className="font-label text-sm text-light-on-surface-variant">Loading your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (!allowUnverified && !isEmailVerified) {
    return <Navigate to="/profile" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
