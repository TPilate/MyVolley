import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  SUPERADMIN_EMAIL,
} from '../lib/firebase';
import { fullPermissions, observerCoachPermissions } from '../lib/volleyball';
import type { CoachPermissions, CoachProfile } from '../types/models';

interface AuthContextValue {
  user: User | null;
  coach: CoachProfile | null;
  loading: boolean;
  authError: string | null;
  needsExternalBrowser: boolean;
  isSuperAdmin: boolean;
  isActiveCoach: boolean;
  can: <K extends keyof CoachPermissions>(
    module: K,
    action: keyof CoachPermissions[K]
  ) => boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [coach, setCoach] = useState<CoachProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);

  useEffect(() => {
    // Normalize 127.0.0.1 -> localhost so Firebase Auth authorized domains match
    if (window.location.hostname === '127.0.0.1') {
      const normalized = new URL(window.location.href);
      normalized.hostname = 'localhost';
      window.location.replace(normalized.toString());
      return;
    }
    if (window.self !== window.top) {
      setNeedsExternalBrowser(true);
    }

    let unsubCoach: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      unsubCoach?.();
      unsubCoach = null;
      setUser(fbUser);

      if (!fbUser) {
        setCoach(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setAuthError(null);
      const coachRef = doc(db, 'coaches', fbUser.uid);
      const privateRef = doc(db, 'coaches_private', fbUser.uid);

      try {
        const snap = await getDoc(coachRef);
        const now = new Date().toISOString();
        const isBootstrapAdmin =
          fbUser.emailVerified &&
          (fbUser.email || '').toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();

        if (!snap.exists()) {
          const initialCoach = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Coach',
            photoURL: fbUser.photoURL || '',
            role: isBootstrapAdmin ? 'superadmin' : 'coach',
            status: isBootstrapAdmin ? 'active' : 'pending',
            permissions: isBootstrapAdmin ? fullPermissions() : observerCoachPermissions(),
            createdAt: now,
            updatedAt: now,
          };
          await setDoc(coachRef, initialCoach);
          await setDoc(privateRef, {
            uid: fbUser.uid,
            email: fbUser.email || '',
            updatedAt: now,
          });
        } else {
          // Keep private email doc in sync for admin approval queue
          await setDoc(
            privateRef,
            {
              uid: fbUser.uid,
              email: fbUser.email || '',
              updatedAt: now,
            },
            { merge: true }
          );
        }

        unsubCoach = onSnapshot(
          coachRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setCoach({
                uid: fbUser.uid,
                email: fbUser.email || '',
                displayName: data.displayName || fbUser.displayName || 'Coach',
                photoURL: data.photoURL || fbUser.photoURL || '',
                role: data.role,
                status: data.status,
                permissions: data.permissions,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
              });
            } else {
              setCoach(null);
            }
            setLoading(false);
          },
          (err) => {
            setLoading(false);
            handleFirestoreError(err, OperationType.GET, `coaches/${fbUser.uid}`);
          }
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('the client is offline')) {
          setAuthError('Firestore appears offline. Check your connection or Firebase setup.');
        } else {
          setAuthError(msg);
        }
        setLoading(false);
      }
    });

    return () => {
      unsubCoach?.();
      unsubAuth();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (window.location.hostname === '127.0.0.1') {
      const normalized = new URL(window.location.href);
      normalized.hostname = 'localhost';
      window.location.replace(normalized.toString());
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setNeedsExternalBrowser(true);
      }
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const isSuperAdmin =
    Boolean(coach && coach.role === 'superadmin' && coach.status === 'active') ||
    Boolean(
      user?.emailVerified &&
        (user.email || '').toLowerCase() === SUPERADMIN_EMAIL.toLowerCase()
    );

  const isActiveCoach = Boolean(coach && coach.status === 'active');

  const can = <K extends keyof CoachPermissions>(
    module: K,
    action: keyof CoachPermissions[K]
  ): boolean => {
    if (!isActiveCoach || !coach) return false;
    if (isSuperAdmin) return true;
    return Boolean(coach.permissions?.[module]?.[action]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        coach,
        loading,
        authError,
        needsExternalBrowser,
        isSuperAdmin,
        isActiveCoach,
        can,
        signInWithGoogle,
        signOut,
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
