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

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// FTUE Components
import { SplashScreen } from './SplashScreen';
import { RoleSelection, type UserRole } from './RoleSelection';
import { GuestDemoFlow } from './GuestDemoFlow';
import { LanguageSelection } from './LanguageSelection';
import { AgeSelection } from './AgeSelection';
// AGE GATE REMOVED - Parent sets kid's age during profile creation
// import { AgeGate } from './AgeGate';
import { AvatarCreation, type AvatarConfig } from './AvatarCreation';
import { ParentSetup, type ParentSettings } from './ParentSetup';
import { TeacherSetup } from './TeacherSetup';
import { TutorialIsland } from './TutorialIsland';
import { ParentPinSetup } from './ParentPinSetup';
// CREATE KID PROFILE REMOVED FROM FTUE - Parent creates kid profiles from dashboard
// import { CreateKidProfile } from './CreateKidProfile';

// Privacy Components (COPPA/GDPR Compliance)
import { ParentVerification } from '@/components/privacy/ParentVerification';
import { PrivacyPolicy } from '@/components/privacy/PrivacyPolicy';
import { ConsentCheckboxes, type ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import { setParentPin, pushParentPinToCloud } from '@/services/parent/parentPinService';
// ftueState functions not needed here - FTUE page handles completion check
import { ApiClient } from '@/services/api/ApiClient';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';

import {useTheme, type AgeGroup, AGE_BANDS} from '@/contexts/ThemeContext';
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { AuthModal } from '@/components/auth/AuthModal';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

type FTUEStep =
  | 'splash'
  | 'language'
  | 'age-gate'
  | 'role'
  | 'parent-verification'
  | 'privacy-policy'
  | 'consent'
  | 'create-profile'
  | 'parent-pin'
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
  parentName: string | null;            // NEW: Parent's full name
  teacherEmail?: string | null;        // NEW: Teacher email captured during FTUE
  consentSettings: ConsentSettings | null;  // NEW: Consent choices
  language: string;
  age: number;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
  tutorialCompleted: boolean;
  parentPinSet?: boolean;
}

const STORAGE_KEY = 'pequemente_ftue_state';
const COMPLETED_KEY = 'pequemente_ftue_completed';

/**
 * CORRECTED FTUE SEQUENCE (World-Standard Compliant):
 * 1. splash       - Brand intro, no data collection
 * 2. language     - FIRST interactive step (GDPR: informed consent requires understanding)
 * 3. role         - User selects: Kid, Parent, or Teacher
 * 4. parent-verification - Before any kid data collection (COPPA)
 * 5. privacy-policy - In selected language, age-appropriate version
 * 6. consent      - Granular consent (GDPR)
 * 7. parent-pin   - Gate access to parent settings
 * 8. avatar/tutorial - Kid onboarding
 * 9. complete
 *
 * NOTE: Age Gate removed - parent sets kid's age during profile creation (from dashboard)
 * NOTE: Create Kid Profile removed from FTUE - parent creates profiles from dashboard
 */
const initialState: FTUEState = {
  currentStep: 'splash',
  role: null,
  parentEmail: null,
  parentName: null,
  consentSettings: null,
  language: '',
  age: 0,
  ageGroup: AGE_BANDS.TINY_EXPLORERS, // default to youngest group
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};

interface FTUEFlowProps {
  onComplete: (state: FTUEState) => void;
}

export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const { setAgeGroup } = useTheme();
  const { user } = useAuth();
  const [showDemoFlow, setShowDemoFlow] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Async hydration for PWA/offline resume.
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [state, setState] = useState<FTUEState>(initialState);

  // Parent/guardian intent signal (don’t rely on state.role because it can be overwritten by downstream steps).
  const isParentGuardian = (() => {
    try {
      const consent = state.consentSettings as (ConsentSettings & { isParentGuardian?: boolean }) | null;
      const c1 = !!consent && consent.isParentGuardian === true;
      const c2raw = localStorage.getItem('pequemente_parent_consent');
      const c2 = c2raw ? (JSON.parse(c2raw) as { consent?: { isParentGuardian?: boolean } })?.consent?.isParentGuardian === true : false;
      return state.role === 'parent' || c1 || c2;
    } catch {
      return state.role === 'parent';
    }
  })();


  // Load draft once (IndexedDB first, localStorage fallback)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const idbDraft = await ftueDraftStore.load<FTUEState>();
        if (cancelled) return;
        if (idbDraft && typeof idbDraft === 'object') {
          const step = (idbDraft as FTUEState).currentStep;
          if (step === 'splash' || step === 'role' || step === 'language') {
            setState(initialState);
          } else {
            setState(idbDraft);
          }
          setDraftHydrated(true);
          return;
        }
      } catch {
        // ignore and fallback
      }

      // Fallback: try localStorage draft for older browsers/previous versions
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.currentStep === 'splash' || parsed?.currentStep === 'role' || parsed?.currentStep === 'language') {
            setState(initialState);
          } else {
            setState(parsed);
          }
        } else {
          setState(initialState);
        }
      } catch {
        setState(initialState);
      } finally {
        if (!cancelled) setDraftHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist state changes (IndexedDB + localStorage fallback)
  useEffect(() => {
    if (!draftHydrated) return;

    // IndexedDB is async and best-effort
    void ftueDraftStore.save(state);

    // Fallback for environments where IndexedDB is blocked/unavailable
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, draftHydrated]);

  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const goToStep = useCallback((step: FTUEStep) => {
    updateState({ currentStep: step });
  }, [updateState]);

  // Step handlers - corrected sequence
  // Splash → Role → persona branch → complete
  const handleSplashComplete = () => {
    goToStep('role');
  };

  // Handler for "Try Demo" button
  const handleTryDemo = () => {
    setShowDemoFlow(true);
  };

  // Handler for "Sign In" button (existing users)
  const handleSignIn = () => {
    setShowAuthModal(true);
  };

  // Handler when auth modal closes (user signed in successfully)
  const handleAuthModalClose = async () => {
    setShowAuthModal(false);
    console.log('[FTUEFlow] Auth modal closed, attempting to link pending consent if present');

    // If the user is now authenticated, treat this as an existing-user sign-in from FTUE
    // and let them enter the app instead of continuing onboarding.
    try {
      const { auth } = await import('@/config/firebase');
      if (auth?.currentUser) {
        // Signal the FTUE page to redirect to home. (FTUEPage also has a DB-authoritative check,
        // but this makes redirect immediate and avoids a stuck FTUE UI.)
        window.location.replace('/');
        return;
      }
    } catch {
      // ignore
    }

    try {
      // Ensure fresh token before calling backend
      const w = window as unknown as { firebase?: { auth?: unknown } };
      if (typeof w.firebase !== 'undefined' && w.firebase?.auth) {
        // noop - prefer using useAuth context
      }

      // If we have a parentEmail from FTUE, attempt to link pending consent
      if (state.parentEmail) {
        try {
          const resp = await ApiClient.parent.linkPending({ email: state.parentEmail });
          const data = (resp as unknown as { data?: { merged?: boolean; reason?: string } })?.data;
          if (data?.merged) {
            toast({ title: 'Account linked', description: 'Creating child profile.' });
            goToStep('parent-pin');
            return;
          }

          if (data && data.merged === false) {
            const reason = data.reason;
            if (reason === 'no_pending') {
              toast({ title: 'No pending consent found', description: 'Please resubmit consent.' });
            } else if (reason === 'conflict') {
              toast({ title: 'Account conflict', description: 'Please contact support.' });
            }
          }
        } catch (err) {
          console.warn('[FTUEFlow] linkPending call failed', err);
        }
      }
    } catch (err) {
      console.error('[FTUEFlow] Error in auth modal close flow', err);
    }

    // Note: FTUE page will handle redirect if needed
  };

  // Note: Authenticated user redirect is handled by FTUE page (not here)
  // This prevents the FTUEFlow from trying to create profiles for existing users

  // Handler when demo flow completes
  const handleDemoComplete = (role: UserRole) => {
    // Update state with demo info
    updateState({
      role,
      currentStep: 'complete',
      tutorialCompleted: true,
    });

    // Mark FTUE as completed (demo completion is a true completion)
    try {
      localStorage.setItem(COMPLETED_KEY, 'true');
    } catch {
      // Ignore
    }
    // Also persist completion in IndexedDB (best-effort)
    void ftueCompletionStore.set({
      completed: true,
      completedAtIso: new Date().toISOString(),
      role,
    });

    onComplete({
      ...state,
      role,
      currentStep: 'complete',
      tutorialCompleted: true,
    });
  };

  // Handler to cancel demo and go back to role selection
  const handleDemoCancel = () => {
    setShowDemoFlow(false);
  };

  const handleRoleSelect = (role: UserRole) => {
    updateState({ role });
    // CORRECTED SEQUENCE: After role selection
    // - Kids: parent-verification (already handled via age-gate, but fallback here)
    // - Parents: parent-verification (COPPA/GDPR compliance)
    // - Teachers: teacher-setup
    if (role === 'kid') {
      goToStep('parent-verification');
    } else if (role === 'teacher') {
      goToStep('teacher-setup');
    } else if (role === 'parent') {
      goToStep('parent-verification');
    } else {
      // Fallback (shouldn't happen)
      goToStep('parent-verification');
    }
  };



  // NEW: Parent verification handler - captures email AND full name
  const handleParentVerified = (email: string, fullName?: string) => {
    console.log('[FTUEFlow] handleParentVerified called with email:', email, 'name:', fullName);
    updateState({
      parentEmail: email,
      parentName: fullName || null,
    });
    goToStep('privacy-policy');
  };

  // NEW: Privacy policy handler
  const handlePrivacyPolicyAccept = () => {
    goToStep('consent');
  };

  // NEW: Consent handler - CORRECTED SEQUENCE
  // After consent → parent-pin (skip create-profile, parent can create kid profiles later from dashboard)
  const handleConsentComplete = (settings: ConsentSettings) => {
    updateState({ consentSettings: settings });
    // UPDATED: Skip create-profile, go directly to parent-pin
    // Parent can create kid profiles later from dashboard
    goToStep('parent-pin');
  };

  const handleLanguageComplete = (language: string) => {
    updateState({ language });
    // CORRECTED: After language selected, go directly to role selection
    // Age gate removed - parent sets kid's age when creating profile
    goToStep('role');
  };

  const handleParentPinComplete = (pin: string) => {
    try {
      setParentPin(pin);
      updateState({ parentPinSet: true });
      try {
        const consent = state.consentSettings as (ConsentSettings & { isParentGuardian?: boolean }) | null;
        const consentIsParentGuardian = !!consent && consent.isParentGuardian === true;
        const storedConsentIsParentGuardian = (() => {
          try {
            const raw = localStorage.getItem('pequemente_parent_consent');
            if (!raw) return false;
            const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
            return parsed?.consent?.isParentGuardian === true;
          } catch {
            return false;
          }
        })();

        if (state.role === 'parent' || consentIsParentGuardian || storedConsentIsParentGuardian) {
          localStorage.setItem('pequemente_parent_portal_enabled', 'true');
        }
      } catch {
        // ignore
      }

      // Best-effort cloud sync (single write when changed; TTL-gated inside service).
      // We don't have auth context here; authenticated flows can call pushParentPinToCloud.
      void pushParentPinToCloud; // keep import for future wiring without extra writes.

      // Go to age step to add first child (with skip option)
      goToStep('age');
    } catch {
      // If storage fails, keep user on this step; UI will show toast.
    }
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

  // Teacher branch completes independently from the kid/parent tutorial path.
  const handleTeacherSetupComplete = (data: { email: string; age?: number }) => {
    console.log('[FTUEFlow] handleTeacherSetupComplete called with email:', data.email);
    const finalState: FTUEState = {
      ...state,
      role: 'teacher',
      teacherEmail: data.email,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ teacherEmail: data.email, role: 'teacher', currentStep: 'complete', tutorialCompleted: true });
    onComplete(finalState);
  };

  const consentSaveAttemptedRef = useRef(false);

  const handleTutorialComplete = async () => {
    const finalState: FTUEState = {
      ...state,
      tutorialCompleted: true,
      currentStep: 'complete',
    };

    updateState({ tutorialCompleted: true, currentStep: 'complete' });

    // Mark FTUE as completed ONLY here (true end of FTUE)
    try {
      localStorage.setItem(COMPLETED_KEY, 'true');
    } catch {
      // Ignore
    }
    // Also persist completion in IndexedDB (best-effort)
    void ftueCompletionStore.set({
      completed: true,
      completedAtIso: new Date().toISOString(),
      role: finalState.role,
    });

    // Sync parent email and consent settings (single-shot)
    if (!consentSaveAttemptedRef.current && finalState.parentEmail && finalState.consentSettings) {
      consentSaveAttemptedRef.current = true;
      try {
        const result = await ApiClient.parent.saveConsent({
          email: finalState.parentEmail,
          consent: finalState.consentSettings,
          acceptedAt: new Date().toISOString(),
        });

        type SaveConsentPayload = { success?: boolean; source?: string };
        const payload: SaveConsentPayload | null =
          result && typeof result === 'object' && 'data' in result ? (result.data as SaveConsentPayload | null) : null;

        const ok = Boolean(payload?.success);
        const source = payload?.source ? String(payload.source) : 'unknown';

        if (!ok) {
          toast({
            title: 'Consent not saved',
            description: 'We couldn\'t save your consent right now. You can update it later in the Parent Dashboard.',
            duration: 7000,
          });
        } else {
          console.info('[FTUEFlow] Parent consent saved', { email: finalState.parentEmail, source });
        }
      } catch (err) {
        toast({
          title: 'Consent not saved',
          description: 'We couldn\'t save your consent right now. You can update it later in the Parent Dashboard.',
          duration: 7000,
        });
        console.warn('[FTUEFlow] Parent consent save failed (single-shot):', err);
      }
    }

    // If parent FTUE completed but user is not signed in, show local-only message
    if (finalState.role === 'parent' && (!user || user.role === 'anonymous')) {
      toast({
        title: 'Profile Created Locally',
        description: 'Your data is stored on this device. Sign in to sync across devices.',
        duration: 7000,
      });
    }

    onComplete(finalState);
  };

  // Navigate back handlers - corrected step order (age-gate and create-profile removed)
  const goBack = useCallback((fromStep: FTUEStep) => {
    const stepOrder: FTUEStep[] = [
      'splash',
      'role',               // Step 2 - FIRST interactive
      'parent-verification',// Step 3
      'privacy-policy',     // Step 4
      'consent',            // Step 5
      'parent-pin',         // Step 6
      'age',                // Step 7 - Child age selection
      'avatar',             // Step 8
      'parent-setup',
      'teacher-setup',
      'tutorial'
    ];

    if (fromStep === 'language') {
      goToStep('splash');
      return;
    }

    // Teacher-setup is a separate branch; back from it always goes to 'role'
    if (fromStep === 'teacher-setup') {
      goToStep('role');
      return;
    }

    const currentIndex = stepOrder.indexOf(fromStep);
    if (currentIndex > 0) {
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

      {state.currentStep === 'role' && !showDemoFlow && (
        <motion.div
          key="role"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <RoleSelection onRoleSelect={handleRoleSelect} onTryDemo={handleTryDemo} onSignIn={handleSignIn} />
        </motion.div>
      )}

      {/* Guest Demo Flow */}
      {showDemoFlow && (
        <motion.div
          key="demo-flow"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <GuestDemoFlow onDemoComplete={handleDemoComplete} onCancel={handleDemoCancel} />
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

      {/* NEW: Language Selection (now step 2) */}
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

      {/* AGE GATE REMOVED - Parent sets kid's age during profile creation */}
      {/* Age-gate step no longer used in FTUE sequence */}

      {state.currentStep === 'parent-pin' && (
        <motion.div
          key="parent-pin"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <ParentPinSetup
            onComplete={handleParentPinComplete}
            onBack={() => goBack('parent-pin')}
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
            role={isParentGuardian ? 'parent' : 'user'}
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
            initialEmail={state.parentEmail || ''}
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

      {/* CREATE KID PROFILE REMOVED FROM FTUE - Parent creates kid profiles from dashboard */}
      {/* state.currentStep === 'create-profile' - no longer rendered */}
    </AnimatePresence>

    {/* Auth Modal for existing users */}
    <AuthModal
      isOpen={showAuthModal}
      onClose={handleAuthModalClose}
      initialTab="signin"
    />
    </>
  );
}
