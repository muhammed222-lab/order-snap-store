import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { upsertUser } from '../lib/db';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  address: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authLoading: boolean;
  register:       (name: string, email: string, password: string, address: string) => Promise<void>;
  login:          (email: string, password: string) => Promise<void>;
  adminLogin:     (email: string, password: string) => Promise<void>;
  logout:         () => Promise<void>;
  resetPassword:  (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@shoroye.store';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user,         setUser]         = useState<AppUser | null>(null);
  const [authLoading,  setAuthLoading]  = useState(true);

  const buildAppUser = (fu: FirebaseUser): AppUser => {
    // Extra fields (address) stored in localStorage keyed by uid
    const extra = JSON.parse(localStorage.getItem(`shoroye-extra-${fu.uid}`) || '{}');
    return {
      uid:     fu.uid,
      name:    fu.displayName || extra.name || 'Customer',
      email:   fu.email || '',
      address: extra.address || '',
      isAdmin: fu.email === ADMIN_EMAIL,
    };
  };

  useEffect(() => {
    return onAuthStateChanged(auth, fu => {
      setFirebaseUser(fu);
      setUser(fu ? buildAppUser(fu) : null);
      setAuthLoading(false);
    });
  }, []);

  const register = async (name: string, email: string, password: string, address: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    // Persist address locally
    localStorage.setItem(`shoroye-extra-${cred.user.uid}`, JSON.stringify({ name, address }));
    // Persist to Firestore
    await upsertUser({ id: cred.user.uid, name, email, address });
    setUser(buildAppUser(cred.user));
  };

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const adminLogin = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (cred.user.email !== ADMIN_EMAIL) {
      await signOut(auth);
      throw new Error('Not an admin account.');
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  return (
    <AuthContext.Provider value={{
      user, firebaseUser,
      isAuthenticated: !!user,
      isAdmin: user?.isAdmin ?? false,
      authLoading,
      register, login, adminLogin, logout, resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
