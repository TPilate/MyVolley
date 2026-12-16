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
import {
  assistantCoachPermissions,
  fullPermissions,
  observerCoachPermissions,
} from '../lib/volleyball';
import type { AllowedCoach, CoachPermissions, CoachProfile } from '../types/models';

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

function permissionsForPreset(preset: AllowedCoach['defaultPreset']): CoachPermissions {
  if (preset === 'head') return fullPermissions();
  if (preset === 'assistant') return assistantCoachPermissions();
  return observerCoachPermissions();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [coach, setCoach] = useState<CoachProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);

  useEffect(() => {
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
    let unsubAllow: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      unsubCoach?.();
      unsubCoach = null;
      unsubAllow?.();
      unsubAllow = null;
      setUser(fbUser);

      if (!fbUser) {
        setCoach(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setAuthError(null);
      const emailLower = (fbUser.email || '').trim().toLowerCase();
      const isBootstrapAdmin =
        fbUser.emailVerified && emailLower === SUPERADMIN_EMAIL.toLowerCase();

      const coachRef = doc(db, 'coaches', fbUser.uid);
      const privateRef = doc(db, 'coaches_private', fbUser.uid);
      const allowRef = emailLower ? doc(db, 'allowedCoaches', emailLower) : null;

      try {
        const [coachSnap, allowSnap] = await Promise.all([
          getDoc(coachRef),
          allowRef && fbUser.emailVerified ? getDoc(allowRef) : Promise.resolve(null),
        ]);

        const existingCoachData = coachSnap.exists() ? coachSnap.data() : null;
        const isExistingSuperAdmin =
          existingCoachData?.role === 'superadmin' && existingCoachData?.status === 'active';
        const allowedDoc = allowSnap && allowSnap.exists() ? (allowSnap.data() as AllowedCoach) : null;

        // Enforce strict Email Allowlist before creating or opening any session
        if (!isBootstrapAdmin && !isExistingSuperAdmin && !allowedDoc) {
          setCoach(null);
          setAuthError(
            `Access denied: ${fbUser.email || 'this account'} is not authorized to use MyVolley. Ask the club Superadmin to add your email to the Allowed Coach Emails list.`
          );
          await firebaseSignOut(auth);
          setLoading(false);
          return;
        }

        const now = new Date().toISOString();

        if (!coachSnap.exists()) {
          const initialCoach = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || emailLower.split('@')[0] || 'Coach',
            photoURL: fbUser.photoURL || '',
            role: isBootstrapAdmin ? 'superadmin' : 'coach',
            status: 'active',
            permissions: isBootstrapAdmin
              ? fullPermissions()
              : permissionsForPreset(allowedDoc?.defaultPreset || 'assistant'),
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

        // Live watcher on allowlist entry for non-superadmins so revoking an email kicks them out immediately
        if (!isBootstrapAdmin && !isExistingSuperAdmin && allowRef) {
          unsubAllow = onSnapshot(allowRef, async (snap) => {
            if (!snap.exists()) {
              setCoach(null);
              setAuthError(
                `Access revoked: ${fbUser.email} was removed from the MyVolley coach allowlist.`
              );
              await firebaseSignOut(auth);
            }
          });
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
      unsubAllow?.();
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
