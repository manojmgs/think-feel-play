/**
 * FTUEFlow - First-Time User Experience Orchestrator (REFACTORED P1)
 *
 * Simplified orchestrator after extracting:
 * - useFtueDraft: draft hydration & persistence
 * - useFtueStepHandlers: all step callbacks
 * - FTUEStepRenderer: step rendering UI
 *
 * This component focuses on:
 * - State lifecycle management
 * - Demo flow triggering
 * - Auth modal handling
 * - Coordination (≤150 lines)
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';

// Extracted hooks
import { useFtueDraft } from './hooks/useFtueDraft';
import { useFtueStepHandlers } from './hooks/useFtueStepHandlers';
import { useFTUECloudSync } from '@/hooks/useFTUECloudSync';
import { useConsentSync } from '@/hooks/useConsentSync';

// Components
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { FTUEStepRenderer } from './FTUEStepRenderer';
import { AuthModal } from '@/components/auth/AuthModal';
import { ApiClient } from '@/services/api/ApiClient';

import { FtueRole, FTUE_STORAGE_KEYS } from './ftue.constants';
import { AGE_BANDS, type AgeGroup } from '@/contexts/ThemeContext';
import type { UserRole } from './RoleSelection';
import { checkExistingCloudProfile, getReentryEmail } from '@/services/storage/cloudProfileService';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentSettings } from './ParentSetup';

type FTUEStep =
  | 'splash' | 'language' | 'age-gate' | 'role' | 'parent-verification'
  | 'privacy-policy' | 'consent' | 'create-profile' | 'parent-pin' | 'age'
  | 'avatar' | 'parent-setup'
  // Sprint 4: Teacher FTUE multi-step path
  | 'teacher-path-select' | 'teacher-setup' | 'school-code' | 'teacher-heatmap-wow'
  | 'tutorial' | 'complete';

/** Teacher onboarding path — determines whether school-code step appears. */
export type TeacherPath = 'independent' | 'school';

export interface FTUEState {
  currentStep: FTUEStep;
  role: UserRole | null;
  isDemoFlow?: boolean;
  parentEmail: string | null;
  parentName: string | null;
  teacherName?: string | null;
  teacherEmail?: string | null;
  teacherInstitutionName?: string | null;
  teacherClassName?: string | null;
  /** Sprint 4: which teacher onboarding path was chosen */
  teacherPath?: TeacherPath | null;
  /** Sprint 4: school join code (school path only) */
  schoolCode?: string | null;
  /** Sprint 3: GDPR consent version recorded at acceptance time */
  consentSettings: ConsentSettings | null;
  consentVersion?: string | null;
  language: string;
  /** Sprint 3: locale at consent time (GDPR Article 12) */
  consentLocale?: string | null;
  age: number;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
  tutorialCompleted: boolean;
  parentPinSet?: boolean;
}

const initialState: FTUEState = {
  currentStep: 'splash',
  role: null,
  isDemoFlow: false,
  parentEmail: null,
  parentName: null,
  teacherName: null,
  teacherEmail: null,
  teacherInstitutionName: null,
  teacherClassName: null,
  teacherPath: null,
  schoolCode: null,
  consentSettings: null,
  consentVersion: null,
  consentLocale: null,
  language: '',
  age: 0,
  ageGroup: AGE_BANDS.TINY_EXPLORERS,
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};

interface FTUEFlowProps {
  onComplete: (state: FTUEState) => void;
}

export function FTUEFlow({ onComplete }: FTUEFlowProps) {
   const { isAuthenticated, user } = useAuth();
   const [showDemoFlow, setShowDemoFlow] = useState(false);
   const [showAuthModal, setShowAuthModal] = useState(false);

   // Cloud-first FTUE state management
   // Determine role for state based on parent verification or auth
   const [selectedRole, setSelectedRole] = useState<'parent' | 'kid' | 'teacher' | null>(null);

   // Use new cloud-first hooks instead of old draft hook
   const {
     state: cloudState,
     setState: setCloudState,
     updateField,
     isLoading: ftueIsLoading
   } = useFTUECloudSync(selectedRole || 'parent');

   // Unified consent tracking
   const { consents, recordConsent, isConsentAccepted } = useConsentSync();

   // Map cloud state to local FTUE state shape
   const mapCloudToLocalState = (cloudState: any | null): FTUEState => {
     if (!cloudState) return initialState;

     return {
       currentStep: cloudState.currentStep as FTUEStep || 'splash',
       role: cloudState.role as UserRole | null,
       isDemoFlow: cloudState.isDemoFlow || false,
       parentEmail: cloudState.parentEmail || null,
       parentName: cloudState.parentName || null,
       teacherName: cloudState.teacherName || null,
       teacherEmail: cloudState.teacherEmail || null,
       teacherInstitutionName: cloudState.teacherInstitutionName || null,
       teacherClassName: cloudState.teacherClassName || null,
       teacherPath: cloudState.teacherPath as TeacherPath | null || null,
       schoolCode: cloudState.schoolCode || null,
       consentSettings: cloudState.consentSettings || null,
       consentVersion: cloudState.consentVersion || null,
       consentLocale: cloudState.consentLocale || null,
       language: cloudState.language || '',
       age: cloudState.age || 0,
       ageGroup: cloudState.ageGroup || AGE_BANDS.TINY_EXPLORERS,
       avatar: cloudState.avatar || null,
       parentSettings: cloudState.parentSettings || null,
       tutorialCompleted: cloudState.tutorialCompleted || false,
       parentPinSet: cloudState.parentPinSet || false,
     };
   };

   // Map local state to cloud state shape
   const mapLocalToCloudState = (localState: FTUEState): any => {
     return {
       currentStep: localState.currentStep,
       role: localState.role,
       isDemoFlow: localState.isDemoFlow,
       parentEmail: localState.parentEmail,
       parentName: localState.parentName,
       teacherName: localState.teacherName,
       teacherEmail: localState.teacherEmail,
       teacherInstitutionName: localState.teacherInstitutionName,
       teacherClassName: localState.teacherClassName,
       teacherPath: localState.teacherPath,
       schoolCode: localState.schoolCode,
       consentSettings: localState.consentSettings,
       consentVersion: localState.consentVersion,
       consentLocale: localState.consentLocale,
       language: localState.language,
       age: localState.age,
       ageGroup: localState.ageGroup,
       avatar: localState.avatar,
       parentSettings: localState.parentSettings,
       tutorialCompleted: localState.tutorialCompleted,
       parentPinSet: localState.parentPinSet,
     };
   };

   // Get current state from cloud
   const state = mapCloudToLocalState(cloudState);

   // Helper function to update state (wraps cloud sync)
   const setState = useCallback((updater: FTUEState | ((prev: FTUEState) => FTUEState)) => {
     const newState = typeof updater === 'function' ? updater(state) : updater;
     setCloudState(mapLocalToCloudState(newState) as any);
   }, [state, setCloudState]);

   // For compatibility: draftHydrated indicates when cloud state is loaded
   const draftHydrated = !ftueIsLoading;

   // Guard: re-entry cloud check must run at most once per component mount.
   const hasCheckedReentryRef = useRef(false);

    // SYNC: Fetch language preference from cloud (DB → localStorage fallback)
    // This runs after draft is hydrated and user is authenticated
    useEffect(() => {
      if (!draftHydrated) return;

      const syncLanguageFromCloud = async () => {
        console.log('[FTUEFlow] Syncing language from cloud (authenticated:', isAuthenticated, ')');

        // Fetch language: tries DB first if authenticated, falls back to localStorage
        const cloudLanguage = await CloudLanguageService.getLanguagePreference(isAuthenticated);

        // Update FTUE state only if it's empty
        if (state.language === '' && cloudLanguage) {
          console.log('[FTUEFlow] Setting language from cloud:', cloudLanguage);
          setState(prev => ({ ...prev, language: cloudLanguage }));
        }

        // If authenticated and there are pending syncs, retry them
        if (isAuthenticated) {
          await CloudLanguageService.retrySyncQueue(isAuthenticated);
        }
      };

      void syncLanguageFromCloud();
    }, [draftHydrated, isAuthenticated, state.language, setState]);


   // AUTO-SKIP: Detect if user is already authenticated + PIN set
     // If so, start directly at profile creation (skip email verification + PIN setup)
     useEffect(() => {
       if (!draftHydrated || !isAuthenticated) return;

       // Check both local localStorage AND server-side PIN status
       const checkPinStatus = async () => {
         // First check local cache (fast path)
         const hasLocalPin = isParentPinSet();
         if (hasLocalPin) {
           console.log('[FTUEFlow] PIN found in localStorage, auto-skipping to profile creation', { email: user.email });
           setState(prev => ({
             ...prev,
             role: FtueRole.Parent,
             parentEmail: user.email || prev.parentEmail || null,
             parentName: user.displayName || prev.parentName || null,
             parentPinSet: true,
             currentStep: 'create-profile' as const,
           }));
           return;
         }

         // Fallback: check server (in case localStorage was cleared)
         try {
           const res = await fetch('/api/parent-pin?route=status', { method: 'GET' });
           if (res.ok) {
             const data = await res.json() as { isPinSet?: boolean };
             if (data.isPinSet) {
               console.log('[FTUEFlow] PIN found on server, auto-skipping to profile creation', { email: user.email });
               // Store it locally for next time
               try {
                 const record = { version: 1, pin: '****', updatedAtIso: new Date().toISOString() };
                 localStorage.setItem('pequemente_parent_pin_v1', JSON.stringify(record));
               } catch {
                 // ignore
               }
               setState(prev => ({
                 ...prev,
                 role: FtueRole.Parent,
                 parentEmail: user.email || prev.parentEmail || null,
                 parentName: user.displayName || prev.parentName || null,
                 parentPinSet: true,
                 currentStep: 'create-profile' as const,
               }));
             }
           }
         } catch (err) {
           console.warn('[FTUEFlow] Could not check server PIN status', err);
           // Continue with normal flow if server check fails
         }
       };

       void checkPinStatus();
     }, [draftHydrated, isAuthenticated, user, setState]);

    // AUTO-REDIRECT: If user has existing profile in cloud (re-entry from different browser)
    // Skip FTUE entirely and redirect to load their existing profile.
    // Runs at most once per mount to prevent loop when state is updated.
    useEffect(() => {
      if (!draftHydrated || !isAuthenticated) return;
      if (hasCheckedReentryRef.current) return;

      hasCheckedReentryRef.current = true;

      const checkAndSkipReentry = async () => {
        try {
          const reentryEmail = getReentryEmail();
          if (!reentryEmail) return;

          console.info('[FTUEFlow] Detected re-entry flow for:', reentryEmail);

          // Capture state snapshot to avoid stale-closure issues
          const cloudProfile = await checkExistingCloudProfile(user.id, reentryEmail);
          if (cloudProfile.found) {
            console.info('[FTUEFlow] Existing profile found in cloud, calling onComplete to finish FTUE');

            try {
              browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
            } catch {
              // ignore
            }

            // Use functional setState to get current state snapshot without
            // adding `state` to this effect's dependency array (which would cause a loop).
            setState((currentState) => {
              onComplete({
                ...currentState,
                role: FtueRole.Parent,
                isDemoFlow: false,
                tutorialCompleted: true,
                currentStep: 'complete',
              });
              return currentState; // no state mutation needed here
            });
          }
        } catch (err) {
          console.warn('[FTUEFlow] Re-entry check failed', err);
          hasCheckedReentryRef.current = false; // allow retry on error
        }
      };

      void checkAndSkipReentry();
    // NOTE: `state` is intentionally excluded — captured via functional setState.
    // `onComplete` is also excluded — it's stable per the parent (useCallback).
    }, [draftHydrated, isAuthenticated, user.id, onComplete, setState]);

  // Update helper
  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, [setState]);

  const goToStep = useCallback((step: FTUEStep) => {
    updateState({ currentStep: step });
  }, [updateState]);

  // AUTO-SKIP: Detect if parent verification was already completed
  // (e.g., user clicked email link on /verify-parent and got redirected back here)
  // OR if user is authenticated as a parent (e.g., logged in via exists modal)
  const userEmail = user?.email ?? null;
  const userDisplayName = user?.displayName ?? null;
  useEffect(() => {
    if (state.currentStep !== 'parent-verification') return;

    const verifiedEmail = sessionStorage.getItem('parent_email_verified') ||
                         window.localStorage.getItem('pequemente_parent_email_verified');
    if (verifiedEmail) {
      console.log('[FTUEFlow] Auto-detected parent verification was already completed, skipping step', verifiedEmail);
      updateState({
        parentEmail: verifiedEmail,
        currentStep: 'privacy-policy',
      });
    } else if (isAuthenticated && userEmail) {
      console.log('[FTUEFlow] Auto-detected authenticated parent session, skipping parent-verification', { email: userEmail });
      updateState({
        role: FtueRole.Parent,
        parentEmail: userEmail,
        parentName: userDisplayName,
        currentStep: 'privacy-policy',
      });
    }
  // Use primitive email/displayName instead of the whole `user` object to avoid
  // firing on every auth update that doesn't change email/name.
  }, [state.currentStep, isAuthenticated, userEmail, userDisplayName, updateState]);

  // Parent/guardian intent signal
  const isParentGuardian = (() => {
    try {
      const c1 = state.consentSettings?.isParentGuardian === true;
      const c2raw = browserStorage.getItem(FTUE_STORAGE_KEYS.parentConsent);
      const c2 = c2raw ? (JSON.parse(c2raw) as { consent?: { isParentGuardian?: boolean } })?.consent?.isParentGuardian === true : false;
      return state.role === FtueRole.Parent || c1 || c2;
    } catch {
      return state.role === FtueRole.Parent;
    }
  })();

  // Back navigation
  const goBack = useCallback((fromStep: FTUEStep) => {
    const stepOrder: FTUEStep[] = [
      'splash', 'language', 'role', 'parent-verification', 'privacy-policy', 'consent',
      'parent-pin', 'age', 'avatar', 'parent-setup', 'tutorial'
    ];

    // Teacher-specific back navigation
    if (fromStep === 'teacher-path-select') { goToStep('role'); return; }
    if (fromStep === 'teacher-setup') { goToStep('teacher-path-select'); return; }
    if (fromStep === 'school-code') { goToStep('teacher-setup'); return; }
    if (fromStep === 'teacher-heatmap-wow') { goToStep('teacher-setup'); return; }

    const currentIndex = stepOrder.indexOf(fromStep);
    if (currentIndex > 0) {
      goToStep(stepOrder[currentIndex - 1]);
    }
  }, [goToStep]);

  // Extract all step handlers
  const handlers = useFtueStepHandlers({
    onComplete,
    state,
    updateState,
    goToStep,
  });

  // Demo flow handlers
  const handleTryDemo = () => setShowDemoFlow(true);
  const handleSignIn = () => setShowAuthModal(true);
  const handleDemoCancel = () => setShowDemoFlow(false);

  const handleAuthModalClose = async () => {
    setShowAuthModal(false);
    if (isAuthenticated) {
      window.location.replace('/');
      return;
    }

    // Link pending consent if present
    if (state.parentEmail) {
      try {
        const resp = await ApiClient.parent.linkPending({ email: state.parentEmail });
        const data = (resp as unknown as { data?: { merged?: boolean; reason?: string } })?.data;
        if (data?.merged) {
          toast({ title: 'Account linked', description: 'Creating child profile.' });
          goToStep('parent-pin');
        }
      } catch (err) {
        console.warn('[FTUEFlow] linkPending call failed', err);
      }
    }
  };

  if (!draftHydrated) {
    return null; // Loading state
  }

  return (
    <>
      <LanguageSwitcherFloat />

      <FTUEStepRenderer
        state={state}
        showDemoFlow={showDemoFlow}
        isParentGuardian={isParentGuardian}
        onStepHandlers={handlers}
        onGoBack={goBack}
        onTryDemo={handleTryDemo}
        onSignIn={handleSignIn}
        onDemoCancel={handleDemoCancel}
      />

      <AuthModal isOpen={showAuthModal} onClose={handleAuthModalClose} initialTab="signin" />
    </>
  );
}
