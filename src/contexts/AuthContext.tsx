import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService'; // Import
import { db } from '@/config/firebase'; // Ensure db is exported from firebase config
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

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
}

// --- Context Definition ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'userProfile'; // Persistent local storage key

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

            setUser(parsedUser);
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

    AnalyticsService.trackEvent('ADMIN_LOGIN', { details: { username } });
  };

  // Logout Method
  const logout = async () => {
    // TODO: await signOut(auth);
    localStorage.removeItem(STORAGE_KEY);
    setUser({
      id: generateId(),
      role: 'anonymous',
      userType: 'player', // Reset to default userType on logout
    });
  };

  // Premium Upgrade Logic (Preserved from Phase 1) - Updated for Phase 7
  const upgradeToPremium = async (paymentDetails?: Record<string, unknown>) => {
    if (!user || user.role === 'anonymous') {
       // Ideally prompt login, but for now we just allow flow for demo or throw
       console.error("User must be logged in to upgrade");
       return;
    }

    try {
        // 1. Create subscription record
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1); // 1 year sub

        const subscriptionData = {
            userId: user.id,
            tier: user.userType === 'parent-admin' ? 'parentAdmin' : 'premiumPlayer', // Tier reflects role intention
            status: 'active',
            startedAt: serverTimestamp(),
            expiresAt: endDate, // Store as date object or timestamp
            paymentMethod: paymentDetails?.method || 'unknown',
            amount: paymentDetails?.amount || 0,
            currency: paymentDetails?.currency || 'USD'
        };

        const subRef = doc(db, 'subscriptions', user.id); // Use userId as doc ID for 1:1 mapping
        await setDoc(subRef, subscriptionData);

        // 2. Update local user state
        const updatedUser = {
            ...user,
            subscriptionStatus: 'active' as SubscriptionStatus,
             // If they were freePlayer, they become premiumPlayer.
             // If parentAdmin, they stay parentAdmin but now have active status (which implies premium access).
             role: (user.role === 'freePlayer' ? 'premiumPlayer' : user.role) as UserRole
        };

        setUser(updatedUser);

        AnalyticsService.trackEvent('PREMIUM_CONVERSION', {
             userId: updatedUser.id,
             details: {
                 tier: subscriptionData.tier,
                 amount: subscriptionData.amount,
                 currency: subscriptionData.currency
             }
        });

    } catch (error) {
        console.error("Upgrade failed:", error);
        throw error; // Let UI handle error
    }
  };

  const upgradeAdminRole = async (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => {
      const updatedUser: UserProfile = {
          ...user,
          role: newRole,
          userType: newRole === 'parentAdmin' ? 'parent-admin' : newRole === 'teacherAdmin' ? 'teacher-admin' : 'college-admin',
          subscriptionStatus: 'active'
      };

      // Persist to Firestore (mock/real)
      try {
          // If we had real auth:
          // await setDoc(doc(db, 'users', user.id), { role: newRole, subscriptionStatus: 'active', adminType: newRole }, { merge: true });
      } catch (e) {
          console.error("Firestore sync failed", e);
      }

      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
      AnalyticsService.trackEvent('ADMIN_UPGRADE', { details: { newRole } });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, loginWithEmailOrPhone, loginAdmin, logout, upgradeToPremium, upgradeAdminRole }}>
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
