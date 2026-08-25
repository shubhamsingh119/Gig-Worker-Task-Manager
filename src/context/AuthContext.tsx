import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile,
  User
} from 'firebase/auth';
import { auth, isFirebaseConfigured, getFriendlyAuthErrorMessage } from '../config/firebase';
import { UserProfile } from '../types/auth';

interface AuthContextType {
  user: UserProfile | null;
  isInitializing: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  signIn: (email: string, pass: string) => Promise<boolean>;
  signUp: (email: string, pass: string, name?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  updateUserDisplayName: (name: string) => Promise<void>;
  isLiveFirebase: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isLiveFirebase = isFirebaseConfigured();

  // Helper to map Firebase User to our UserProfile
  const mapFirebaseUser = (firebaseUser: User, overrideName?: string): UserProfile => {
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: overrideName || firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Gig Worker'),
      photoURL: firebaseUser.photoURL,
      isGuest: false,
      totalEarnings: 280,
      hourlyRate: 25,
    };
  };

  useEffect(() => {
    let isMounted = true;

    if (!isLiveFirebase) {
      setIsInitializing(false);
      return () => {
        isMounted = false;
      };
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!isMounted) return;
      setUser(firebaseUser ? mapFirebaseUser(firebaseUser) : null);
      setIsInitializing(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [isLiveFirebase]);

  const signIn = async (emailInput: string, passInput: string): Promise<boolean> => {
    setError(null);
    const email = emailInput.trim().toLowerCase();
    const password = passInput.trim();

    if (!isLiveFirebase) {
      setError('Firebase is not configured. Add the values from .env.example and restart the app.');
      return false;
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      setUser(mapFirebaseUser(cred.user));
      return true;
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err.code || ''));
      return false;
    }
  };

  // Sign Up implementation
  const signUp = async (emailInput: string, passInput: string, nameInput?: string): Promise<boolean> => {
    setError(null);
    const email = emailInput.trim().toLowerCase();
    const password = passInput.trim();
    const name = (nameInput || '').trim();

    if (!isLiveFirebase) {
      setError('Firebase is not configured. Add the values from .env.example and restart the app.');
      return false;
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name && cred.user) {
        await firebaseUpdateProfile(cred.user, { displayName: name });
      }
      setUser(mapFirebaseUser(cred.user, name));
      return true;
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err.code || ''));
      return false;
    }
  };

  // Sign Out
  const signOut = async (): Promise<void> => {
    if (isLiveFirebase) {
      try {
        await firebaseSignOut(auth);
      } catch (error) {
        console.error('Firebase sign-out failed', error);
        throw error;
      }
    }
    setUser(null);
    setError(null);
  };

  // Demo / Guest Login for Instant Review
  const signInAsGuest = async (): Promise<void> => {
    const guestUser: UserProfile = {
      uid: 'guest-user-101',
      email: 'demo.worker@whatbytes.com',
      displayName: 'Laura (Demo User)',
      isGuest: true,
      totalEarnings: 385,
      hourlyRate: 28,
    };
    setUser(guestUser);
  };

  // Reset Password
  const resetPassword = async (emailInput: string): Promise<boolean> => {
    setError(null);
    const email = emailInput.trim().toLowerCase();

    if (!isLiveFirebase) {
      setError('Firebase is not configured. Add the values from .env.example and restart the app.');
      return false;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err: any) {
      setError(getFriendlyAuthErrorMessage(err.code || ''));
      return false;
    }
  };

  // Update Display Name
  const updateUserDisplayName = async (name: string): Promise<void> => {
    if (!user) return;
    if (isLiveFirebase && auth.currentUser) {
      try {
        await firebaseUpdateProfile(auth.currentUser, { displayName: name });
      } catch (error) {
        console.error('Firebase profile update failed', error);
        throw error;
      }
    }
    setUser({ ...user, displayName: name });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isInitializing,
        error,
        setError,
        signIn,
        signUp,
        signOut,
        signInAsGuest,
        resetPassword,
        updateUserDisplayName,
        isLiveFirebase,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
