import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { upsertUser } from '../lib/db';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AppUser {
  uid: string;
  name: string;
  email: string | null;
  phone: string | null;
  profileImage?: string;
  isAdmin: boolean;
}

export interface OrderFeedback {
  rating: number;
  comment: string;
  submittedAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  userId?: string;
  items: any[];
  total: number;
  status: 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'completed';
  paymentMethod: 'pay_on_delivery' | 'pay_now';
  paymentStatus: 'unpaid' | 'paid';
  feedback?: OrderFeedback;
  createdAt: any;
  updatedAt: any;
}

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authLoading: boolean;
  // Phone OTP
  sendOtp: (phone: string, recaptchaContainerId: string) => Promise<ConfirmationResult>;
  confirmOtp: (confirmation: ConfirmationResult, code: string, displayName: string) => Promise<void>;
  // Admin email login
  adminLogin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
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
  const [user, setUser]                 = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading]   = useState(true);

  // Restore profile name from localStorage (supplements Firebase Auth)
  const buildAppUser = (fu: FirebaseUser): AppUser => {
    const saved = localStorage.getItem(`shoroye-profile-${fu.uid}`);
    const profile = saved ? JSON.parse(saved) : {};
    return {
      uid:          fu.uid,
      name:         profile.name || fu.displayName || fu.phoneNumber || 'Customer',
      email:        fu.email,
      phone:        fu.phoneNumber,
      profileImage: profile.profileImage,
      isAdmin:      fu.email === ADMIN_EMAIL,
    };
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, fu => {
      setFirebaseUser(fu);
      setUser(fu ? buildAppUser(fu) : null);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // ── Phone OTP ──────────────────────────────────────────────────────────────

  const sendOtp = async (phone: string, containerId: string): Promise<ConfirmationResult> => {
    // Clear any old verifier
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
    }
    const verifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
    (window as any).recaptchaVerifier = verifier;
    return signInWithPhoneNumber(auth, phone, verifier);
  };

  const confirmOtp = async (
    confirmation: ConfirmationResult,
    code: string,
    displayName: string
  ): Promise<void> => {
    const result = await confirmation.confirm(code);
    const fu = result.user;
    // Save name locally and to Firestore
    const profile = { name: displayName };
    localStorage.setItem(`shoroye-profile-${fu.uid}`, JSON.stringify(profile));
    const appUser = buildAppUser(fu);
    appUser.name = displayName;
    setUser(appUser);
    try {
      await upsertUser({
        id:    fu.uid,
        name:  displayName,
        email: fu.email || '',
        phone: fu.phoneNumber || '',
      });
    } catch (e) {
      console.warn('Firestore user save failed', e);
    }
  };

  // ── Admin login ────────────────────────────────────────────────────────────

  const adminLogin = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  // ── Logout ─────────────────────────────────────────────────────────────────

  const logout = async (): Promise<void> => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{
      user,
      firebaseUser,
      isAuthenticated: !!user,
      isAdmin:         user?.isAdmin ?? false,
      authLoading,
      sendOtp,
      confirmOtp,
      adminLogin,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
