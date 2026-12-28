import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AICoachPage } from './pages/AICoachPage';
import { WorkoutsPage } from './pages/WorkoutsPage';
import { NutritionPage } from './pages/NutritionPage';
import { ProteinCalculatorPage } from './pages/ProteinCalculatorPage';
import { ProgressPage } from './pages/ProgressPage';
import { StorePage } from './pages/StorePage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AITrainerPage } from './pages/AITrainerPage';

function CalculatorRoute() {
  const { user } = useAuth();
  if (user) {
    return (
      <AppLayout>
        <ProteinCalculatorPage />
      </AppLayout>
    );
  }
  return (
    <div className="min-h-screen bg-light-surface">
      <header className="h-16 bg-navy-brand text-white border-b border-dark-outline-variant px-4 sm:px-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-headline font-bold text-lg">
            HARRYFIT <span className="text-lime-brand">AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xs font-label text-dark-primary hover:text-white">
            Home
          </Link>
          <Link
            to="/auth"
            className="px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label text-xs font-bold hover:opacity-90"
          >
            Sign In
          </Link>
        </div>
      </header>
      <main className="p-4 sm:p-8 max-w-6xl mx-auto">
        <ProteinCalculatorPage />
      </main>
    </div>
  );
}

function StoreRoute() {
  const { user } = useAuth();
  if (user) {
    return (
      <AppLayout>
        <StorePage />
      </AppLayout>
    );
  }
  return (
    <div className="min-h-screen bg-light-surface">
      <header className="h-16 bg-navy-brand text-white border-b border-dark-outline-variant px-4 sm:px-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-headline font-bold text-lg">
            HARRYFIT <span className="text-lime-brand">AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xs font-label text-dark-primary hover:text-white">
            Home
          </Link>
          <Link
            to="/auth"
            className="px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label text-xs font-bold hover:opacity-90"
          >
            Sign In
          </Link>
        </div>
      </header>
      <main className="p-4 sm:p-8 max-w-6xl mx-auto">
        <StorePage />
      </main>
    </div>
  );
}

function FormCoachRoute() {
  const { user } = useAuth();
  if (user) {
    return (
      <AppLayout>
        <AITrainerPage />
      </AppLayout>
    );
  }
  return (
    <div className="min-h-screen bg-light-surface">
      <header className="h-16 bg-navy-brand text-white border-b border-dark-outline-variant px-4 sm:px-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-headline font-bold text-lg">
            HARRYFIT <span className="text-lime-brand">AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xs font-label text-dark-primary hover:text-white">
            Home
          </Link>
          <Link
            to="/auth"
            className="px-4 py-2 rounded-lg bg-lime-brand text-on-lime-brand font-label text-xs font-bold hover:opacity-90"
          >
            Sign In
          </Link>
        </div>
      </header>
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <AITrainerPage />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/calculator" element={<CalculatorRoute />} />
            <Route path="/store" element={<StoreRoute />} />
            <Route path="/form-coach" element={<FormCoachRoute />} />
            <Route path="/ai-trainer" element={<FormCoachRoute />} />

            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <OnboardingPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/coach"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <AICoachPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/workouts"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <WorkoutsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/nutrition"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <NutritionPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProgressPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AppLayout>
                    <AdminDashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
