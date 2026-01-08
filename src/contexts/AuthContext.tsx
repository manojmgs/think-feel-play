import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService'; // Import

// --- Types ---

export type UserRole = 'anonymous' | 'free' | 'premium';

export interface UserProfile {
  id: string; // auto-generated or from auth provider
  emailOrPhone?: string; // Optional for anonymous, required for logged in
  role: UserRole;
  displayName?: string | null; // Optional user-provided display name
  // Future: paymentMethod, country, etc.
}

interface AuthContextType {
  user: UserProfile;
  isLoading: boolean;
  loginWithEmailOrPhone: (input: string, displayName?: string | undefined) => Promise<void>;
  logout: () => void;
  upgradeToPremium: () => void;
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
      role: 'free',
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

  // Logout Method
  const logout = async () => {
    // TODO: await signOut(auth);
    localStorage.removeItem(STORAGE_KEY);
    setUser({
      id: generateId(),
      role: 'anonymous',
    });
  };

  // Premium Upgrade Logic (Preserved from Phase 1)
  const upgradeToPremium = () => {
    setUser(prev => {
      const updated = { ...prev, role: 'premium' as UserRole };
      // Explicitly save for immediate persistence ensuring consistency
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginWithEmailOrPhone, // Updated API
        logout,
        upgradeToPremium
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
