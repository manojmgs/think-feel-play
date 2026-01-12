import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService'; // Import
import { db } from '@/config/firebase'; // Ensure db is exported from firebase config
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
// --- Types ---

export type UserRole = 'anonymous' | 'freePlayer' | 'premiumPlayer' | 'admin' | 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin';
export type SubscriptionStatus = 'active' | 'trial' | 'inactive';
export type UserType = 'player' | 'parent-admin' | 'teacher-admin' | 'college-admin';

export interface UserProfile {
  id: string; // auto-generated or from auth provider
  emailOrPhone?: string; // Optional for anonymous, required for logged in
  role: UserRole;
  userType: UserType; // Added for persona differentiation
  subscriptionStatus?: SubscriptionStatus; // Added for Firebase integration
  displayName?: string | null; // Optional user-provided display name
  // Future: paymentMethod, country, etc.
}

interface AuthContextType {
  user: UserProfile;
  isLoading: boolean;
  loginWithEmailOrPhone: (input: string, displayName?: string | undefined) => Promise<void>;
  loginAdmin: (username: string) => Promise<void>;
  logout: () => void;
  // TODO: Define a proper PaymentDetails type in PaymentService
  upgradeToPremium: (paymentDetails?: Record<string, unknown>) => Promise<void>;
  upgradeAdminRole: (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => Promise<void>;
  refreshSubscriptionStatus: (opts?: { force?: boolean }) => Promise<SubscriptionStatus>;
}

type PaymentDetails = {
  method?: string;
  amount?: number;
  currency?: string;
  transactionId?: string;
  transaction_id?: string;
  paymentIntentId?: string;
};

// --- Context Definition ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'userProfile'; // Persistent local storage key
const SUB_STATUS_KEY = 'subscriptionStatusCache_v1';

// Simple ID generator
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

// Validation helpers
const isValidEmail = (email: string) => /\S+@\S+\.\S+/.test(email);
const isValidPhone = (phone: string) => /^\d{8,15}$/.test(phone.replace(/\D/g, ''));

// --- Provider Component ---

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>({
    id: generateId(),
    role: 'anonymous',
    userType: 'player', // Default to player
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadCachedSubscriptionStatus = (userId: string): SubscriptionStatus | null => {
    try {
      const raw = localStorage.getItem(SUB_STATUS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { userId: string; status: SubscriptionStatus; ts: number };
      if (!parsed || parsed.userId !== userId) return null;
      return parsed.status;
    } catch {
      return null;
    }
  };

  const cacheSubscriptionStatus = (userId: string, status: SubscriptionStatus) => {
    try {
      localStorage.setItem(SUB_STATUS_KEY, JSON.stringify({ userId, status, ts: Date.now() }));
    } catch {
      // ignore
    }
  };

  const fetchSubscriptionStatusOnce = async (userId: string): Promise<SubscriptionStatus> => {
    try {
      const snap = await getDoc(doc(db, 'subscriptions', userId));
      if (!snap.exists()) return 'inactive';
      const data = snap.data() as { status?: string };
      return (data?.status === 'active' ? 'active' : 'inactive');
    } catch (e) {
      console.warn('[AuthContext] fetchSubscriptionStatusOnce failed', e);
      return loadCachedSubscriptionStatus(userId) || 'inactive';
    }
  };

  const refreshSubscriptionStatus = async (opts?: { force?: boolean }) => {
    if (!user || user.role === 'anonymous') return 'inactive';

    const cached = loadCachedSubscriptionStatus(user.id);
    if (!opts?.force && cached) {
      // Use cached unless explicitly forced.
      return cached;
    }

    const status = await fetchSubscriptionStatusOnce(user.id);
    cacheSubscriptionStatus(user.id, status);
    setUser((prev) => ({ ...prev, subscriptionStatus: status }));
    return status;
  };

  // Initialize from LocalStorage (Mocking "onAuthStateChanged")
  useEffect(() => {
    const initAuth = async () => {
      // simulate network delay for realism
      // await new Promise(resolve => setTimeout(resolve, 500));

      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsedUser = JSON.parse(stored);
          // Validate stored structure briefly
          if (parsedUser && parsedUser.id && parsedUser.role) {
            // Ensure subscriptionStatus is populated, default to inactive/trial if missing
            if (!parsedUser.subscriptionStatus) parsedUser.subscriptionStatus = 'inactive';

            // Use cached subscription status first to avoid a Firestore read on every refresh.
            const cached = loadCachedSubscriptionStatus(parsedUser.id);
            if (cached) parsedUser.subscriptionStatus = cached;

            setUser(parsedUser);

            // One network read per session restore (best effort)
            // This makes sure entitlements are correct even if local cache is stale.
            // If it fails, we keep cached.
            void refreshSubscriptionStatus({ force: true });

            // Track session restore
            AnalyticsService.trackEvent('SESSION_RESTORE', {
                userId: parsedUser.id,
                emailOrPhone: parsedUser.emailOrPhone,
                details: { role: parsedUser.role }
            });
          }
        }
      } catch (error) {
        console.error("Failed to parse user profile", error);
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // TODO: Future Firebase Integration
    // const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
    //   if (firebaseUser) {
    //      // Sync firebase user to local state
    //   } else {
    //      // Handle logout
    //   }
    // });
    // return () => unsubscribe();

  }, []);

  // Persistence Effect: Save user to localStorage whenever it changes
  useEffect(() => {
    if (user.role !== 'anonymous') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      // Optional: Clear storage if anonymous?
      // Requirement says "Save profile on login", "Restore profile on page refresh".
      // If we are anonymous, maybe we shouldn't overwrite a valid profile unless explicit logout happened.
      // But explicit logout calls removeItem.
    }
  }, [user]);

  // Login Method
  const loginWithEmailOrPhone = async (input: string, displayName?: string) => {
    // 1. Validate Input
    const isEmail = isValidEmail(input);
    const isPhone = isValidPhone(input);

    if (!isEmail && !isPhone) {
      throw new Error("Invalid email or phone number format. Phone must be 8-15 digits.");
    }

    // 2. Mock Backend/Auth Call
    // TODO: Replace with Firebase/Supabase auth calls
    // await signInWithEmailOrPhone(input);

    console.log(`Logging in with ${isEmail ? 'Email' : 'Phone'}:`, input);

    // 3. Create/Update Profile
    const newUser: UserProfile = {
      id: generateId(),
      emailOrPhone: input,
      role: 'freePlayer', // Default role updated
      userType: 'player', // Default to player on login
      subscriptionStatus: 'inactive',
      displayName: displayName || null,
    };

    // 4. Update State
    setUser(newUser);

    // One read after login to confirm server-side subscription state
    cacheSubscriptionStatus(newUser.id, 'inactive');
    void refreshSubscriptionStatus({ force: true });

    // TRACK LOGIN
    AnalyticsService.trackEvent('LOGIN', {
        userId: newUser.id,
        emailOrPhone: input,
        displayName: newUser.displayName,
        details: { method: isEmail ? 'email' : 'phone' }
    });
  };

  const loginAdmin = async (username: string) => {
    // DEV ONLY: Default to generic admin role (free tier)
    // In production, this would match against a DB
    const newUser: UserProfile = {
        id: `admin_${username}_${Date.now()}`,
        emailOrPhone: `${username}@admin.com`,
        displayName: username,
        role: 'admin', // Default generic admin
        userType: 'player', // Will be updated on upgrade
        subscriptionStatus: 'inactive'
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));

    cacheSubscriptionStatus(newUser.id, newUser.subscriptionStatus || 'inactive');
    void refreshSubscriptionStatus({ force: true });

    AnalyticsService.trackEvent('ADMIN_LOGIN', { details: { username } });
  };

  // Logout Method
  const logout = async () => {
    // TODO: await signOut(auth);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SUB_STATUS_KEY);
    setUser({
      id: generateId(),
      role: 'anonymous',
      userType: 'player', // Reset to default userType on logout
    });
  };

  // Premium Upgrade Logic (Preserved from Phase 1) - Updated for Phase 7
  const upgradeToPremium = async (paymentDetails?: Record<string, unknown>) => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to upgrade');
      return;
    }

    try {
      // Client should NOT write to /subscriptions (rules block it; server verification is source of truth).
      // Instead, we only write an analytics/payment log (best-effort) and then refresh subscription status.
      const pd = paymentDetails as PaymentDetails | undefined;

      try {
        const paymentLogId = `${user.id}_${Date.now()}`;
        const paymentRef = doc(db, 'payment_logs', paymentLogId);
        await setDoc(paymentRef, {
          userId: user.id,
          emailOrPhone: user.emailOrPhone || null,
          roleAtPurchase: user.role,
          userType: user.userType,
          status: 'client_reported_success',
          method: pd?.method || 'unknown',
          amount: pd?.amount || 0,
          currency: pd?.currency || 'USD',
          transactionId: pd?.transactionId || pd?.transaction_id || pd?.paymentIntentId || null,
          createdAt: serverTimestamp(),
          meta: { source: 'client', path: 'upgradeToPremium' }
        }, { merge: true });
      } catch (e) {
        console.warn('[upgradeToPremium] payment log write failed (non-blocking)', e);
      }

      const status = await refreshSubscriptionStatus({ force: true });
      if (status !== 'active') {
        toast({
          title: 'Activation pending',
          description: 'Payment received. We are activating your account. Please reopen the upgrade screen in a moment.'
        });
        return;
      }

      // If server says active, update local role.
      const updatedUser: UserProfile = {
        ...user,
        role: (user.role === 'freePlayer' ? 'premiumPlayer' : user.role) as UserRole,
        subscriptionStatus: 'active'
      };
      setUser(updatedUser);

      AnalyticsService.trackEvent('PAYMENT_SUCCESS', {
        userId: updatedUser.id,
        emailOrPhone: updatedUser.emailOrPhone,
        displayName: updatedUser.displayName,
        details: {
          tier: 'premiumPlayer',
          method: pd?.method || 'unknown',
          amount: pd?.amount || 0,
          currency: pd?.currency || 'USD',
          transactionId: pd?.transactionId || pd?.transaction_id || pd?.paymentIntentId || null
        }
      });

      toast({
        title: 'Payment successful',
        description: 'Premium is now unlocked on this account.'
      });
    } catch (error) {
      console.error('[upgradeToPremium] failed', error);
      toast({
        title: 'Payment failed',
        description: 'We could not complete the upgrade. Please try again.'
      });
    }
  };

  // Admin Upgrade Logic
  const upgradeAdminRole = async (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to upgrade role');
      return;
    }

    const updatedUser: UserProfile = {
      ...user,
      role: newRole,
      userType:
        newRole === 'parentAdmin' ? 'parent-admin' : newRole === 'teacherAdmin' ? 'teacher-admin' : 'college-admin',
      subscriptionStatus: 'active'
    };

    setUser(updatedUser);

    try {
      await setDoc(
        doc(db, 'users', user.id),
        {
          role: newRole,
          userType: updatedUser.userType,
          subscriptionStatus: 'active',
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    } catch (e) {
      console.warn('[upgradeAdminRole] failed to persist user role (non-blocking)', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginWithEmailOrPhone,
        loginAdmin,
        logout,
        upgradeToPremium,
        upgradeAdminRole,
        refreshSubscriptionStatus
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// --- Hook ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
