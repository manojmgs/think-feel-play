import { createContext } from 'react';
import type { User, Session } from '@supabase/supabase-js';

/**
 * AuthRole — Single source of truth for all role values.
 *
 * Sprint 1 (Role & Auth Foundation): new canonical roles added.
 * Deprecated roles are kept as aliases for backward compatibility
 * but should not be used in new code (see JSDoc on each).
 *
 * Plan gating → use `subscriptionStatus`, NEVER role.
 */
export enum AuthRole {
  // ── Demo layer — localStorage only ────────────────────────────────────────
  /** Local kid demo. 3 real questions. 7-day TTL. */
  DemoKid     = 'demoKid',
  /** Synthetic parent dashboard + real DemoKid data if run. */
  DemoParent  = 'demoParent',
  /** Synthetic class heatmap. */
  DemoTeacher = 'demoTeacher',

  // ── Learner layer ─────────────────────────────────���───────────────────────
  /** Always a sub-profile. Never has its own direct auth account. */
  Child       = 'child',

  // ── Consumer layer ────────────────────────────────────────────────────────
  /** Manages own family. Billing owner. Can hold Teacher role simultaneously. */
  Parent      = 'parent',

  // ── Education layer ───────────────────────────────────────────────────────
  /** Manages classes. No billing. Can hold Parent role simultaneously. */
  Teacher     = 'teacher',
  /** Manages teachers + classes in one school. */
  SchoolAdmin = 'schoolAdmin',

  // ── Organisation layer ────────────────────────────────────────────────────
  /** Manages multiple schools. Org-level billing. */
  OrgAdmin    = 'orgAdmin',

  // ── Platform layer — INTERNAL ONLY ────────────────────────────────────────
  /** Co-founders + trusted team. MFA required. Every action audit-logged. */
  SystemAdmin = 'systemAdmin',

  // ── Unauthenticated ───────────────────────────────────────────────────────
  /** Unauthenticated / pre-demo session. */
  Anonymous   = 'anonymous',

  // ── Deprecated aliases — DO NOT USE IN NEW CODE ─────────────────────────
  /**
   * @deprecated Use `AuthRole.Parent` instead.
   * Kept for backward compat with stored user profiles.
   */
  ParentAdmin  = 'parentAdmin',
  /**
   * @deprecated Use `AuthRole.Teacher` + `AuthRole.SchoolAdmin` instead.
   */
  TeacherAdmin = 'teacherAdmin',
  /**
   * @deprecated Use `AuthRole.OrgAdmin` instead.
   */
  CollegeAdmin = 'collegeAdmin',
  /**
   * @deprecated Use `subscriptionStatus: 'free'` instead.
   */
  FreePlayer   = 'freePlayer',
  /**
   * @deprecated Use `subscriptionStatus: 'active'` instead.
   */
  PremiumPlayer = 'premiumPlayer',
  /**
   * @deprecated Use `AuthRole.SystemAdmin` instead.
   */
  Admin        = 'admin',
}

/**
 * AdminRole — subset of AuthRole values used in upgrade flows.
 * @deprecated Prefer checking `AuthRole` values directly.
 */
export enum AdminRole {
  ParentAdmin  = AuthRole.ParentAdmin,
  TeacherAdmin = AuthRole.TeacherAdmin,
  CollegeAdmin = AuthRole.CollegeAdmin,
}

export enum AuthSubscriptionStatus {
  Active   = 'active',
  Trial    = 'trial',
  /** @deprecated Use `AuthSubscriptionStatus.Free` for free tier. */
  Inactive = 'inactive',
  Free     = 'free',
  Expired  = 'expired',
}

/**
 * @deprecated Use `AuthRole` for role identification, not user type.
 * AuthUserType duplicates role data. Will be removed in Sprint 2.
 */
export enum AuthUserType {
  Player      = 'player',
  ParentAdmin = 'parent-admin',
  TeacherAdmin = 'teacher-admin',
  CollegeAdmin = 'college-admin',
}

export enum AuthSubscriptionPlan {
  Free        = 'free',
  Parent      = 'parent',        // €25/year
  FamilyPlus  = 'familyPlus',   // €40/year
  Teacher     = 'teacher',       // €60/year
  EducatorPlus = 'educatorPlus', // €70/year (teacher + parent bundle)
  School      = 'school',        // €5/student/year
  Org         = 'org',           // custom
}

export enum BillingIntervalOption {
  Month = 'month',
  Year  = 'year',
}

export type UserRole           = `${AuthRole}`;
export type SubscriptionStatus = `${AuthSubscriptionStatus}`;
export type SubscriptionPlan   = `${AuthSubscriptionPlan}`;
/** @deprecated Use `UserRole` directly. */
export type UserType           = `${AuthUserType}`;
export type BillingInterval    = `${BillingIntervalOption}`;

export interface UserProfile {
  id: string;
  /** Supabase auth user UUID. */
  supabaseUid?: string;
  /** @deprecated Pre-Supabase persisted alias kept only for backward compatibility. New code must use `supabaseUid`. */
  firebaseUid?: string;

  // Identity
  email?: string; // optional email for compatibility
  emailOrPhone?: string;
  displayName?: string | null;
  photoURL?: string | null;

  // Role — single role for backward compat; new code should use `roles[]`
  /** @deprecated Prefer `roles` array for multi-role support (teacher+parent). */
  role: UserRole;
  /**
   * Role array — supports Teacher+Parent on one account.
   * Active mode is governed by `activeRole`.
   */
  roles?: UserRole[];
  /**
   * Active mode when `roles` has more than one entry.
   * UI switches dashboard based on this value.
   */
  activeRole?: UserRole;

  /** @deprecated Use `roles[]` for role identification. */
  userType?: UserType;

  // Subscription — separate from role; NEVER use role for plan gating
  subscriptionStatus?: SubscriptionStatus;
  subscriptionPlan?: SubscriptionPlan;
  billingInterval?: BillingInterval;
  trialStartedAt?: string | null;
  trialEndsAt?: string | null;
  subscriptionExpiresAt?: string | null;

  // Relationships
  /** Set if role includes 'child'. Points to owning Parent or Teacher workspace. */
  ownedByProfileId?: string;
  /** Set if role includes 'teacher' or 'schoolAdmin'. */
  workspaceId?: string;
  /** Set if role includes 'schoolAdmin' or 'orgAdmin'. */
  orgId?: string;

  // Locale / Region
  countryCode?: string;
  preferredLanguage?: 'en' | 'es' | 'hi' | 'ar' | 'de' | 'fr';

  // GDPR / COPPA flags
  /**
   * True if user is under 18 or applicable minor definition.
   * Governs COPPA consent rules. False by default.
   */
  isMinor?: boolean;
  /**
   * Parent must explicitly opt in. False by default for all child-related accounts.
   */
  aiInsightsEnabled?: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface AuthContextType {
  user: UserProfile;
  /** Current Supabase User object. */
  supabaseUser: User | null;
  /** Current Supabase session (contains access_token). */
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** True when operating from localStorage cache because Supabase/network is down. */
  isOfflineSession: boolean;
  loginAdmin: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  /** Parent-friendly login: email + 4-digit PIN (no separate password needed). */
  signInWithEmailAndPin: (email: string, pin: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string, skipEmailVerification?: boolean) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string) => Promise<string | null>;
  resendClientVerification: () => Promise<boolean>;
  requestServerVerification: (email?: string) => Promise<{ link?: string } | null>;
  upgradeToPremium: (paymentDetails?: Record<string, unknown>) => Promise<void>;
  upgradeAdminRole: (newRole: AdminRole) => Promise<void>;
  markUserAsParent: (email?: string) => Promise<void>;
  refreshSubscriptionStatus: (opts?: { force?: boolean }) => Promise<SubscriptionStatus>;
  startTrial: (trialDays: number) => Promise<void>;
  isTrialActive: () => boolean;
  getTrialDaysRemaining: () => number;
  getUserCountryCode: () => string;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
