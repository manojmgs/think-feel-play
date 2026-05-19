import { useCallback, useRef } from 'react';
import { setParentPin } from '@/services/parent/parentPinService';
import { setPinDerivedPassword } from '@/contexts/auth/SupabaseAuthService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { consentStore, CURRENT_CONSENT_VERSION } from '@/services/storage/consentStore';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { FTUE_STORAGE_KEYS, FtueRole } from '../ftue.constants';
import { type FTUEState, type TeacherPath } from '../FTUEFlow';
import { type ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import { type AvatarConfig } from '../AvatarCreation';
import { type ParentSettings } from '../ParentSetup';
import { type UserRole } from '../RoleSelection';
import { AuthRole } from '@/contexts/AuthCore';

/** Enqueue consent cloud sync if analytics consent was given. Module-level pure helper to reduce cyclomatic complexity. */
function scheduleConsentCloudSync(state: FTUEState, attemptedRef: { current: boolean }): void {
  if (attemptedRef.current || !state.parentEmail || !state.consentSettings) return;
  attemptedRef.current = true;

  const analyticsEnabled = state.consentSettings?.learningAnalytics === true;
  if (!analyticsEnabled) {
    console.info('[scheduleConsentCloudSync] Cloud sync SKIPPED — analytics consent not given');
    return;
  }

  void offlineSyncQueue.enqueue('consent:save', {
    email: state.parentEmail,
      consent: state.consentSettings as unknown as Record<string, unknown>,
    acceptedAt: new Date().toISOString(),
    consentVersion: CURRENT_CONSENT_VERSION,
    locale: state.language || 'en',
  });
  console.info('[scheduleConsentCloudSync] Cloud sync enqueued (analytics enabled)', { email: state.parentEmail });
}

/** Build consent record from ConsentSettings — pure helper. */
function buildConsentRecord(settings: ConsentSettings, language: string): Parameters<typeof consentStore.save>[0] {
  return {
    consentVersion: CURRENT_CONSENT_VERSION,
    essential: true,
    analyticsEnabled: settings.learningAnalytics ?? false,
    aiInsightsEnabled: settings.futureAIFeatures ?? false,
    isParentGuardian: settings.isParentGuardian ?? false,
    weeklyReports: settings.weeklyReports ?? false,
    schoolSharing: settings.schoolSharing ?? false,
    acceptedAt: new Date().toISOString(),
    locale: language || 'en',
  };
}

interface UseStepHandlersProps {
  onComplete: (state: FTUEState) => void;
  state: FTUEState;
  updateState: (updates: Partial<FTUEState>) => void;
  goToStep: (step: FTUEState['currentStep']) => void;
}

/** Best-effort registration of PIN-derived Supabase password — does NOT block FTUE on failure. */
function registerPinDerivedPassword(email: string, pin: string): void {
  if (!email) return;
  void setPinDerivedPassword(email, pin).catch((err) => {
    console.warn('[useFtueStepHandlers] setPinDerivedPassword best-effort failed', err);
  });
}

/** Read the storedConsentIsParentGuardian flag safely. */
function readStoredConsentIsParentGuardian(key: string): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
    return parsed?.consent?.isParentGuardian === true;
  } catch {
    return false;
  }
}

/**
 * Custom hook for all FTUE step handlers.
 * Extracted from FTUEFlow to reduce complexity.
 */
export function useFtueStepHandlers({ onComplete, state, updateState, goToStep }: UseStepHandlersProps) {
  const { user } = useAuth();
  const { setAgeGroup } = useTheme();
  const consentSaveAttemptedRef = useRef(false);

  const handleSplashComplete = useCallback(() => {
    goToStep('language');
  }, [goToStep]);

  const handleLanguageComplete = useCallback((language: string) => {
    updateState({ language });
    goToStep('role');
  }, [updateState, goToStep]);

  const handleRoleSelect = useCallback((role: UserRole) => {
    updateState({ role });
    if (role === FtueRole.Kid) {
      goToStep('parent-verification');
    } else if (role === FtueRole.Teacher) {
      // Sprint 4: Teacher goes to path-select first
      goToStep('teacher-path-select');
    } else if (role === FtueRole.Parent) {
      goToStep('parent-verification');
    } else {
      goToStep('parent-verification');
    }
  }, [updateState, goToStep]);

  const handleParentVerified = useCallback((email: string, fullName?: string) => {
    console.log('[useFtueStepHandlers] handleParentVerified called with email:', email, 'name:', fullName);
    updateState({
      parentEmail: email,
      parentName: fullName || null,
    });
    goToStep('privacy-policy');
  }, [updateState, goToStep]);

  const handlePrivacyPolicyAccept = useCallback(() => {
    goToStep('consent');
  }, [goToStep]);

  const handleConsentComplete = useCallback(async (settings: ConsentSettings) => {
    // Sprint 3 P0 fix: Write consent to IndexedDB BEFORE advancing to next step.
    // If IndexedDB write fails → BLOCK FTUE — do NOT call goToStep.
    // GDPR compliance requires durable proof of consent before any data collection.
    try {
      await consentStore.save(buildConsentRecord(settings, state.language));
    } catch (err) {
      console.error('[useFtueStepHandlers] Consent IndexedDB write failed — blocking FTUE', err);
      toast({
        title: 'Storage unavailable',
        description: 'We couldn\'t save your consent settings. Please check your browser storage settings and try again.',
        variant: 'destructive',
        duration: 8000,
      });
      return; // BLOCK — do not advance
    }

    updateState({ consentSettings: settings });
    goToStep('parent-pin');
  }, [updateState, goToStep, state.language]);

  const handleParentPinComplete = useCallback((pin: string) => {
    try {
      setParentPin(pin);
      updateState({ parentPinSet: true });

      // Register a PIN-derived Supabase password so parent can log in with email+PIN.
      registerPinDerivedPassword(state.parentEmail ?? user?.email ?? '', pin);

      const consentIsParentGuardian = state.consentSettings?.isParentGuardian === true;
      const storedConsentIsParentGuardian = readStoredConsentIsParentGuardian(FTUE_STORAGE_KEYS.parentConsent);

      if (state.role === FtueRole.Parent || consentIsParentGuardian || storedConsentIsParentGuardian) {
        try { localStorage.setItem(FTUE_STORAGE_KEYS.parentPortalEnabled, 'true'); } catch { /* ignore */ }
      }

      goToStep('age');
    } catch (err) {
      console.warn('[useFtueStepHandlers] Error in handleParentPinComplete:', err);
    }
  }, [state, user, updateState, goToStep]);

  const handleAgeComplete = useCallback((age: number, ageGroup: AgeGroup) => {
    updateState({ age, ageGroup });
    setAgeGroup(ageGroup);
    goToStep('avatar');
  }, [updateState, setAgeGroup, goToStep]);

  const handleAvatarComplete = useCallback((avatar: AvatarConfig) => {
    updateState({ avatar });
    goToStep('parent-setup');
  }, [updateState, goToStep]);

  const handleParentSetupComplete = useCallback((settings: ParentSettings) => {
    updateState({ parentSettings: settings });
    goToStep('tutorial');
  }, [updateState, goToStep]);

  const handleParentSetupSkip = useCallback(() => {
    goToStep('tutorial');
  }, [goToStep]);

  const handleTeacherSetupComplete = useCallback((data: { name: string; email: string; institutionName?: string; className?: string; age?: number }) => {
    console.log('[useFtueStepHandlers] handleTeacherSetupComplete called with email:', data.email);
    updateState({
      teacherName: data.name,
      teacherEmail: data.email,
      teacherInstitutionName: data.institutionName || null,
      teacherClassName: data.className || null,
      role: FtueRole.Teacher,
    });

    // Sprint 4: after basic setup, send to school-code (if school path) or heatmap wow (if independent)
    const path = state.teacherPath;
    if (path === 'school') {
      goToStep('school-code');
    } else {
      // independent or unknown — skip school-code, go straight to WOW heatmap
      goToStep('teacher-heatmap-wow');
    }
  }, [state, updateState, goToStep]);

  /** Sprint 4: teacher chose independent vs school path */
  const handleTeacherPathSelect = useCallback((path: TeacherPath) => {
    updateState({ teacherPath: path });
    goToStep('teacher-setup');
  }, [updateState, goToStep]);

  /** Sprint 4: teacher entered school join code */
  const handleSchoolCodeJoin = useCallback((code: string) => {
    updateState({ schoolCode: code });
    goToStep('teacher-heatmap-wow');
  }, [updateState, goToStep]);

  /** Sprint 4: teacher has seen WOW heatmap moment → FTUE complete for teacher */
  const handleTeacherHeatmapDone = useCallback(() => {
    const finalState: FTUEState = {
      ...state,
      role: FtueRole.Teacher,
      isDemoFlow: false,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ currentStep: 'complete', tutorialCompleted: true });

    // Mark FTUE complete
    try { localStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true'); } catch { /* ignore */ }

    onComplete(finalState);
  }, [state, updateState, onComplete]);

  const handleDemoComplete = useCallback((role: UserRole) => {
    const finalState: FTUEState = {
      ...state,
      role,
      isDemoFlow: true,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ isDemoFlow: true, role, currentStep: 'complete', tutorialCompleted: true });
    onComplete(finalState);
  }, [state, updateState, onComplete]);


  const handleTutorialComplete = useCallback(async () => {
    const finalState: FTUEState = {
      ...state,
      isDemoFlow: false,
      tutorialCompleted: true,
      currentStep: 'complete',
    };

    updateState({ tutorialCompleted: true, currentStep: 'complete' });

    // Mark FTUE as completed ONLY here (true end of FTUE)
    try {
      localStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    } catch {
      // Ignore
    }

    // Also persist completion in IndexedDB (best-effort)
    void ftueCompletionStore.set({
      completed: true,
      completedAtIso: new Date().toISOString(),
      role: finalState.role,
    });

    // Sync consent — gated on analytics consent (GDPR rule: cloud sync blocked without analytics consent)
    scheduleConsentCloudSync(finalState, consentSaveAttemptedRef);

    // If parent FTUE completed but user is not signed in, show local-only message
    if (finalState.role === FtueRole.Parent && (!user || user.role === AuthRole.Anonymous)) {
      toast({
        title: 'Profile Created Locally',
        description: 'Your data is stored on this device. Sign in to sync across devices.',
        duration: 7000,
      });
    }

    onComplete(finalState);
  }, [state, updateState, user, onComplete]);

  return {
    handleSplashComplete,
    handleLanguageComplete,
    handleRoleSelect,
    handleParentVerified,
    handlePrivacyPolicyAccept,
    handleConsentComplete,
    handleParentPinComplete,
    handleAgeComplete,
    handleAvatarComplete,
    handleParentSetupComplete,
    handleParentSetupSkip,
    handleTeacherPathSelect,
    handleTeacherSetupComplete,
    handleSchoolCodeJoin,
    handleTeacherHeatmapDone,
    handleDemoComplete,
    handleTutorialComplete,
  };
}

