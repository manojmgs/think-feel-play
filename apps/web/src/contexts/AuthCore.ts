import { createContext } from 'react';
import { User as FirebaseUser } from 'firebase/auth';

export type UserRole = 'anonymous' | 'freePlayer' | 'premiumPlayer' | 'admin' | 'parentAdmin' | 'parent' | 'teacherAdmin' | 'teacher' | 'collegeAdmin';
export type SubscriptionStatus = 'active' | 'trial' | 'inactive' | 'expired';
export type UserType = 'player' | 'parent-admin' | 'teacher-admin' | 'college-admin';
export type BillingInterval = 'month' | 'year';

export interface UserProfile {
  id: string;
  email?: string; // optional email for compatibility across components
  emailOrPhone?: string;
  role: UserRole;
  userType: UserType;
  subscriptionStatus?: SubscriptionStatus;
  displayName?: string | null;
  photoURL?: string | null;
  firebaseUid?: string;
  trialStartedAt?: string | null;
  trialEndsAt?: string | null;
  billingInterval?: BillingInterval;
  subscriptionExpiresAt?: string | null;
  countryCode?: string;
}

export interface AuthContextType {
  user: UserProfile;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** True when operating from localStorage cache because Firebase/network is down. */
  isOfflineSession: boolean;
  loginAdmin: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string, skipEmailVerification?: boolean) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string) => Promise<string | null>;
  resendClientVerification: () => Promise<boolean>;
  requestServerVerification: (email?: string) => Promise<{ link?: string } | null>;
  upgradeToPremium: (paymentDetails?: Record<string, unknown>) => Promise<void>;
  upgradeAdminRole: (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => Promise<void>;
  markUserAsParent: (email?: string) => Promise<void>;
  refreshSubscriptionStatus: (opts?: { force?: boolean }) => Promise<SubscriptionStatus>;
  startTrial: (trialDays: number) => Promise<void>;
  isTrialActive: () => boolean;
  getTrialDaysRemaining: () => number;
  getUserCountryCode: () => string;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
