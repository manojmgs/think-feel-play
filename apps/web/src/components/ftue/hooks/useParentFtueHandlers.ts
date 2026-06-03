/**
 * useParentFtueHandlers — Parent persona FTUE step callbacks.
 *
 * Extracted from useFtueStepHandlers to satisfy SRP (SOLID-S).
 * Each handler: ≤ 30 lines, CC ≤ 10.
 * No `any` types. No direct localStorage (uses ftueCompletionStore / consentStore).
 */

import { useCallback, useRef } from 'react';
import { setParentPin } from '@/services/parent/parentPinService';
import { setPinDerivedPassword } from '@/contexts/auth/SupabaseAuthService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { markFtueCompleted } from '@/services/ftue/ftueCompletionService';
import { consentStore } from '@/services/storage/consentStore';
import { getCurrentConsentVersion } from '@/constants/consent';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS, FtueRole } from '../ftue.constants';
import { AuthRole } from '@/contexts/AuthCore';
import type { FTUEState } from '../ftueFlow.types';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { ParentSettings } from '../ParentSetup';

// ─── Shared module-level pure helpers (CC contribution = 0 to component) ─────

/** Build consent record from ConsentSettings — pure, no side effects. */
function buildConsentRecord(
  settings: ConsentSettings,
  language: string,
): Parameters<typeof consentStore.save>[0] {
  return {
    consentVersion: getCurrentConsentVersion(),
    essential: true,
    analyticsEnabled: settings.learningAnalytics ?? false,
    aiInsightsEnabled: settings.futureAIFeatures ?? false,
    marketingEmail: settings.marketingEmail ?? false,
    isParentGuardian: settings.isParentGuardian ?? false,
    weeklyReports: settings.weeklyReports ?? false,
    schoolSharing: settings.schoolSharing ?? false,
    acceptedAt: new Date().toISOString(),
    locale: language || 'en',
  };
}

/** Enqueue consent cloud sync — gated on analytics consent (GDPR: no cloud without consent). */
function scheduleConsentCloudSync(
  state: FTUEState,
  attemptedRef: { current: boolean },
): void {
  if (attemptedRef.current || !state.parentEmail || !state.consentSettings) return;
  if (state.consentSettings.learningAnalytics !== true) return;
  attemptedRef.current = true;

  void offlineSyncQueue.enqueue('consent:save', {
    email: state.parentEmail,
    consent: state.consentSettings as unknown as Record<string, unknown>,
    acceptedAt: new Date().toISOString(),
    consentVersion: getCurrentConsentVersion(),
    locale: state.language || 'en',
  });
}

/**
 * Test helper: expose scheduling logic for unit tests without exposing hooks.
 * Imported by tests to assert gating behavior (analytics consent required).
 */
export function scheduleConsentCloudSyncForTest(state: FTUEState, attemptedRef: { current: boolean }): void {
  return scheduleConsentCloudSync(state, attemptedRef);
}

/** Best-effort PIN-derived Supabase password registration — does NOT block FTUE on failure. */
function registerPinDerivedPassword(email: string, pin: string): void {
  if (!email) return;
  void setPinDerivedPassword(email, pin).catch((err) => {
    console.warn('[useParentFtueHandlers] setPinDerivedPassword best-effort failed', err);
  });
}

/** Safely read `isParentGuardian` from stored consent JSON. */
function readStoredConsentIsParentGuardian(key: string): boolean {
  try {
    const raw = browserStorage.getItem(key);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
    return parsed?.consent?.isParentGuardian === true;
  } catch {
    return false;
  }
}

// ─── Hook Interface ────────────────────────────────────────────────────────────

export interface UseParentFtueHandlersProps {
  onComplete: (state: FTUEState) => void;
  state: FTUEState;
  updateState: (updates: Partial<FTUEState>) => void;
  goToStep: (step: FTUEState['currentStep']) => void;
}

export interface ParentFtueHandlers {
  handlePrivacyPolicyAccept: () => void;
  handleConsentComplete: (settings: ConsentSettings) => Promise<void>;
  handleParentPinComplete: (pin: string) => void;
  handleParentSetupComplete: (settings: ParentSettings) => void;
  handleParentSetupSkip: () => void;
  handleTutorialComplete: () => Promise<void>;
  handleDemoComplete: (role: string) => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Parent-specific FTUE step handlers.
 * Compose into useFtueStepHandlers — do not use directly outside FTUE.
 */
export function useParentFtueHandlers({
  onComplete,
  state,
  updateState,
  goToStep,
}: UseParentFtueHandlersProps): ParentFtueHandlers {
  const { user } = useAuth();
  const consentSaveAttemptedRef = useRef(false);

  const handlePrivacyPolicyAccept = useCallback(() => {
    goToStep('consent');
  }, [goToStep]);

  const handleConsentComplete = useCallback(async (settings: ConsentSettings) => {
    // GDPR P0: write consent to IndexedDB BEFORE advancing — blocks FTUE on failure.
    try {
      await consentStore.save(buildConsentRecord(settings, state.language));
    } catch (err) {
      console.error('[useParentFtueHandlers] Consent IndexedDB write failed — blocking FTUE', err);
      toast({
        title: 'Storage unavailable',
        description: 'We couldn\'t save your consent settings. Check browser storage settings.',
        variant: 'destructive',
        duration: 8000,
      });
      return;
    }

    updateState({ consentSettings: settings });
    goToStep('parent-pin');
  }, [updateState, goToStep, state.language]);

  const handleParentPinComplete = useCallback((pin: string) => {
    try {
      setParentPin(pin);
      updateState({ parentPinSet: true });

      registerPinDerivedPassword(state.parentEmail ?? user?.email ?? '', pin);

      const consentIsParentGuardian = state.consentSettings?.isParentGuardian === true;
      const storedIsParentGuardian = readStoredConsentIsParentGuardian(FTUE_STORAGE_KEYS.parentConsent);

      if (state.role === FtueRole.Parent || consentIsParentGuardian || storedIsParentGuardian) {
        try { browserStorage.setItem(FTUE_STORAGE_KEYS.parentPortalEnabled, 'true'); } catch { /* ignore */ }
      }

      goToStep('age');
    } catch (err) {
      console.warn('[useParentFtueHandlers] Error in handleParentPinComplete:', err);
    }
  }, [state, user, updateState, goToStep]);

  const handleParentSetupComplete = useCallback((settings: ParentSettings) => {
    updateState({ parentSettings: settings });
    goToStep('tutorial');
  }, [updateState, goToStep]);

  const handleParentSetupSkip = useCallback(() => {
    goToStep('tutorial');
  }, [goToStep]);

  const handleTutorialComplete = useCallback(async () => {
    const explicitChildName = state.avatar?.name?.trim() ?? '';
    if (state.role === FtueRole.Parent && !explicitChildName) {
      toast({
        title: 'Child name required',
        description: 'Add your child profile before finishing setup.',
        variant: 'destructive',
      });
      goToStep('avatar');
      return;
    }

    const finalState: FTUEState = {
      ...state,
      isDemoFlow: false,
      tutorialCompleted: true,
      currentStep: 'complete',
    };

    updateState({ tutorialCompleted: true, currentStep: 'complete' });

    await markFtueCompleted({ role: finalState.role });

    scheduleConsentCloudSync(finalState, consentSaveAttemptedRef);

    if (finalState.role === FtueRole.Parent && (!user || user.role === AuthRole.Anonymous)) {
      toast({
        title: 'Profile Created Locally',
        description: 'Your data is stored on this device. Sign in to sync across devices.',
        duration: 7000,
      });
    }

    onComplete(finalState);
  }, [state, updateState, user, onComplete]);

  const handleDemoComplete = useCallback((role: string) => {
    const finalState: FTUEState = {
      ...state,
      role: role as FTUEState['role'],
      isDemoFlow: true,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ isDemoFlow: true, role: role as FTUEState['role'], currentStep: 'complete', tutorialCompleted: true });
    onComplete(finalState);
  }, [state, updateState, onComplete]);

  return {
    handlePrivacyPolicyAccept,
    handleConsentComplete,
    handleParentPinComplete,
    handleParentSetupComplete,
    handleParentSetupSkip,
    handleTutorialComplete,
    handleDemoComplete,
  };
}

