import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { ADMIN_EMAIL, auth } from '../lib/firebase';
import {
  createOrUpdateUserProfile,
  fetchUserProfile,
  savePrivateAccountEmail,
} from '../lib/firestoreService';
import { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  isEmailVerified: boolean;
  refreshProfile: () => Promise<void>;
  signInGoogle: () => Promise<void>;
  loginEmail: (email: string, password: string) => Promise<void>;
  registerEmail: (fullName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (next: Partial<UserProfile> & { fullName: string; goal: UserProfile['goal']; onboardingComplete: boolean }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadUserProfile = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      return;
    }
    if (!firebaseUser.emailVerified) {
      // Unverified email accounts cannot access Firestore under hardened rules yet
      setProfile(null);
      return;
    }
    try {
      let existing = await fetchUserProfile(firebaseUser.uid);
      if (!existing) {
        await createOrUpdateUserProfile(
          firebaseUser.uid,
          {
            fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Athlete',
            goal: 'fitness',
            onboardingComplete: false,
            waterTargetLiters: 3.0,
            notificationsEnabled: true,
          },
          true
        );
        if (firebaseUser.email) {
          await savePrivateAccountEmail(firebaseUser.uid, firebaseUser.email);
        }
        existing = await fetchUserProfile(firebaseUser.uid);
      }
      setProfile(existing);
    } catch (err) {
      console.error('Failed loading user profile:', err);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      await loadUserProfile(fbUser);
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserProfile]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser } as User);
      await loadUserProfile(auth.currentUser);
    }
  }, [loadUserProfile]);

  const signInGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }, []);

  const loginEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerEmail = useCallback(async (fullName: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: fullName.trim() });
    await sendEmailVerification(cred.user);
    setUser(cred.user);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  const saveProfile = useCallback(
    async (
      next: Partial<UserProfile> & {
        fullName: string;
        goal: UserProfile['goal'];
        onboardingComplete: boolean;
      }
    ) => {
      const current = auth.currentUser;
      if (!current) throw new Error('Please sign in first.');
      if (!current.emailVerified) {
        throw new Error('Please verify your email address before saving your profile.');
      }
      const existing = await fetchUserProfile(current.uid);
      await createOrUpdateUserProfile(current.uid, next, !existing);
      const refreshed = await fetchUserProfile(current.uid);
      setProfile(refreshed);
    },
    []
  );

  const isEmailVerified = Boolean(user?.emailVerified);
  const isAdmin = Boolean(
    isEmailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        isEmailVerified,
        refreshProfile,
        signInGoogle,
        loginEmail,
        registerEmail,
        resetPassword,
        resendVerification,
        logout,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
