/**
 * FTUEFlow - First-Time User Experience Orchestrator
 *
 * COPPA/GDPR Compliant Onboarding Flow:
 * 1. SplashScreen - Magical entry animation
 * 2. RoleSelection - Kid/Parent/Teacher
 * 3. ParentVerification - Email verification (COPPA requirement)
 * 4. PrivacyPolicy - Plain language policy display
 * 5. ConsentCheckboxes - Granular consent collection
 * 6. LanguageSelection - Choose language
 * 7. AgeSelection - Age slider
 * 8. AvatarCreation - Character customization
 * 9. ParentSetup - Screen time, filters (optional)
 * 10. TutorialIsland - Interactive tutorial
 *
 * Persists progress to localStorage so users can resume if they close the app.
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// FTUE Components
import { SplashScreen } from './SplashScreen';
import { RoleSelection, type UserRole } from './RoleSelection';
import { LanguageSelection } from './LanguageSelection';
import { AgeSelection } from './AgeSelection';
import { AvatarCreation, type AvatarConfig } from './AvatarCreation';
import { ParentSetup, type ParentSettings } from './ParentSetup';
import { TeacherSetup } from './TeacherSetup';
import { TutorialIsland } from './TutorialIsland';

// Privacy Components (COPPA/GDPR Compliance)
import { ParentVerification } from '@/components/privacy/ParentVerification';
import { PrivacyPolicy } from '@/components/privacy/PrivacyPolicy';
import { ConsentCheckboxes, type ConsentSettings } from '@/components/privacy/ConsentCheckboxes';

import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';

type FTUEStep =
  | 'splash'
  | 'role'
  | 'parent-verification'  // NEW: COPPA requirement
  | 'privacy-policy'       // NEW: GDPR requirement
  | 'consent'              // NEW: Granular consent
  | 'language'
  | 'age'
  | 'avatar'
  | 'parent-setup'
  | 'teacher-setup'
  | 'tutorial'
  | 'complete';

export interface FTUEState {
  currentStep: FTUEStep;
  role: UserRole | null;
  parentEmail: string | null;           // NEW: Verified parent email
  teacherEmail?: string | null;        // NEW: Teacher email captured during FTUE
  consentSettings: ConsentSettings | null;  // NEW: Consent choices
  language: string;
  age: number;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
  tutorialCompleted: boolean;
}

const STORAGE_KEY = 'pequemente_ftue_state';
const COMPLETED_KEY = 'pequemente_ftue_completed';

// Start at 'role' step since GameLoadingScreen already provides the splash experience
const initialState: FTUEState = {
  currentStep: 'role',
  role: null,
  parentEmail: null,
  consentSettings: null,
  language: 'en',
  age: 6,
  ageGroup: '6-9',
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
};

interface FTUEFlowProps {
  onComplete: (state: FTUEState) => void;
}

export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const { setAgeGroup } = useTheme();
  const [state, setState] = useState<FTUEState>(() => {
    // Try to restore from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // If splash or role was the last step, restart at role
        if (parsed.currentStep === 'splash' || parsed.currentStep === 'role') {
          return initialState;
        }
        return parsed;
      }
    } catch {
      // Ignore parse errors
    }
    return initialState;
  });

  // Persist state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const goToStep = useCallback((step: FTUEStep) => {
    updateState({ currentStep: step });
  }, [updateState]);

  // Step handlers
  const handleSplashComplete = () => {
    goToStep('role');
  };

  const handleRoleSelect = (role: UserRole) => {
    updateState({ role });
    // For kids, require parent verification first (COPPA compliance)
    if (role === 'kid') {
      goToStep('parent-verification');
    } else if (role === 'teacher') {
      goToStep('teacher-setup');
    } else {
      // Parents and teachers go directly to language
      goToStep('language');
    }
  };

  // NEW: Parent verification handler
  const handleParentVerified = (email: string) => {
    updateState({ parentEmail: email });
    goToStep('privacy-policy');
  };

  // NEW: Privacy policy handler
  const handlePrivacyPolicyAccept = () => {
    goToStep('consent');
  };

  // NEW: Consent handler
  const handleConsentComplete = (settings: ConsentSettings) => {
    updateState({ consentSettings: settings });
    goToStep('language');
  };

  const handleLanguageComplete = (language: string) => {
    updateState({ language });
    goToStep('age');
  };

  const handleAgeComplete = (age: number, ageGroup: AgeGroup) => {
    updateState({ age, ageGroup });
    setAgeGroup(ageGroup);
    goToStep('avatar');
  };

  const handleAvatarComplete = (avatar: AvatarConfig) => {
    updateState({ avatar });
    goToStep('parent-setup');
  };

  const handleParentSetupComplete = (settings: ParentSettings) => {
    updateState({ parentSettings: settings });
    goToStep('tutorial');
  };

  const handleParentSetupSkip = () => {
    goToStep('tutorial');
  };

  const handleTeacherSetupComplete = (data: { email: string; age?: number }) => {
    updateState({ teacherEmail: data.email });
    // Optionally store teacher age in user metadata later
    goToStep('language');
  };

  const handleTutorialComplete = () => {
    updateState({ tutorialCompleted: true, currentStep: 'complete' });

    // Mark FTUE as completed
    try {
      localStorage.setItem(COMPLETED_KEY, 'true');
    } catch {
      // Ignore
    }

    onComplete(state);
  };

  // Navigate back handlers - updated step order
  const goBack = useCallback((fromStep: FTUEStep) => {
    const stepOrder: FTUEStep[] = [
      'splash', 'role', 'parent-verification', 'privacy-policy', 'consent',
      'language', 'age', 'avatar', 'parent-setup', 'teacher-setup', 'tutorial'
    ];
    const currentIndex = stepOrder.indexOf(fromStep);
    if (currentIndex > 1) { // Don't go back to splash
      goToStep(stepOrder[currentIndex - 1]);
    }
  }, [goToStep]);

  return (
    <>
      {/* Language Switcher - Available during all onboarding steps */}
      <LanguageSwitcherFloat />

      <AnimatePresence mode="wait">
      {state.currentStep === 'splash' && (
        <motion.div
          key="splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <SplashScreen onComplete={handleSplashComplete} />
        </motion.div>
      )}

      {state.currentStep === 'role' && (
        <motion.div
          key="role"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <RoleSelection onRoleSelect={handleRoleSelect} />
        </motion.div>
      )}

      {/* NEW: Parent Verification (COPPA Compliance) */}
      {state.currentStep === 'parent-verification' && (
        <motion.div
          key="parent-verification"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <ParentVerification
            onVerified={handleParentVerified}
            onBack={() => goBack('parent-verification')}
          />
        </motion.div>
      )}

      {/* NEW: Privacy Policy (GDPR Compliance) */}
      {state.currentStep === 'privacy-policy' && (
        <motion.div
          key="privacy-policy"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <PrivacyPolicy
            onAccept={handlePrivacyPolicyAccept}
            onBack={() => goBack('privacy-policy')}
          />
        </motion.div>
      )}

      {/* NEW: Consent Checkboxes (Granular Consent) */}
      {state.currentStep === 'consent' && (
        <motion.div
          key="consent"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <ConsentCheckboxes
            onComplete={handleConsentComplete}
            onBack={() => goBack('consent')}
          />
        </motion.div>
      )}

      {state.currentStep === 'language' && (
        <motion.div
          key="language"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <LanguageSelection
            onComplete={handleLanguageComplete}
            onBack={() => goBack('language')}
          />
        </motion.div>
      )}

      {state.currentStep === 'age' && (
        <motion.div
          key="age"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <AgeSelection
            onComplete={handleAgeComplete}
            onBack={() => goBack('age')}
          />
        </motion.div>
      )}

      {state.currentStep === 'avatar' && (
        <motion.div
          key="avatar"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <AvatarCreation
            ageGroup={state.ageGroup}
            onComplete={handleAvatarComplete}
            onBack={() => goBack('avatar')}
          />
        </motion.div>
      )}

      {state.currentStep === 'parent-setup' && (
        <motion.div
          key="parent-setup"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <ParentSetup
            childName={state.avatar?.name || 'Your child'}
            onComplete={handleParentSetupComplete}
            onSkip={handleParentSetupSkip}
            onBack={() => goBack('parent-setup')}
          />
        </motion.div>
      )}

      {state.currentStep === 'teacher-setup' && (
        <motion.div
          key="teacher-setup"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <TeacherSetup
            onComplete={handleTeacherSetupComplete}
            onBack={() => goBack('teacher-setup')}
          />
        </motion.div>
      )}

      {state.currentStep === 'tutorial' && (
        <motion.div
          key="tutorial"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <TutorialIsland
            playerName={state.avatar?.name || 'Explorer'}
            playerAvatar={state.avatar?.emoji || '🧒'}
            onComplete={handleTutorialComplete}
          />
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

/**
 * Check if FTUE has been completed
 */
export function isFTUECompleted(): boolean {
  try {
    return localStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Reset FTUE state (for testing or re-onboarding)
 */
export function resetFTUE(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(COMPLETED_KEY);
  } catch {
    // Ignore
  }
}

export default FTUEFlow;
