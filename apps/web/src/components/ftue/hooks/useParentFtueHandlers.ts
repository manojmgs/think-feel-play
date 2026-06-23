/**
 * useParentFtueHandlers — Parent persona FTUE step callbacks.
 *
 * Extracted from useFtueStepHandlers to satisfy SRP (SOLID-S).
 * Each handler: ≤ 30 lines, CC ≤ 10.
 * No `any` types. No direct localStorage (uses ftueCompletionStore / consentStore).
 */

import { useCallback } from 'react';
import { setParentPin } from '@/services/parent/parentPinService';
import { setPinDerivedPassword } from '@/contexts/auth/SupabaseAuthService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';
import { getCurrentConsentVersion } from '@/constants/consent';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import ApiClient from '@/services/api/ApiClient';
import {
  buildFtueConsentAuditPayload,
  buildFtueConsentRecord,
  FtueConsentSaveError,
  saveFtueConsentWithDualGate,
} from '@/services/ftue/ftueConsentGate';
import { FTUE_STORAGE_KEYS, FtueRole } from '../ftue.constants';
import type { FTUEState } from '../ftueFlow.types';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { ParentSettings } from '../ParentSetup';

/** Legacy background consent sync for analytics-linked replay only. */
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

async function saveAuthenticatedParentConsent(settings: ConsentSettings, state: FTUEState): Promise<boolean> {
  const acceptedAt = settings.timestamp || new Date().toISOString();
  const locale = state.language || 'en';
  try {
    await saveFtueConsentWithDualGate(
      buildFtueConsentRecord({
        analyticsEnabled: settings.learningAnalytics === true,
        aiInsightsEnabled: settings.futureAIFeatures === true,
        isParentGuardian: settings.isParentGuardian === true,
        weeklyReports: settings.weeklyReports === true,
        schoolSharing: settings.schoolSharing === true,
        marketingEmail: settings.marketingEmail === true,
        acceptedAt,
        locale,
      }),
      buildFtueConsentAuditPayload({ acceptedAt, locale, personaRole: 'parent' }),
    );
    console.info('[useParentFtueHandlers] Parent consent dual-gate saved', { locale });
    return true;
  } catch (error) {
    const isCloud = error instanceof FtueConsentSaveError && error.kind === 'cloud';
    toast({
      title: 'Could not save consent',
      description: isCloud
        ? 'Please check your connection and try again.'
        : 'This device could not save the consent audit. Please try again.',
      variant: 'destructive',
    });
    console.warn('[useParentFtueHandlers] Parent consent dual-gate blocked progression', error);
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
  handleParentPinComplete: (pin: string) => Promise<void>;
  handleCreateProfileSkip: () => Promise<void>;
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

  const handlePrivacyPolicyAccept = useCallback(() => {
    goToStep('consent');
  }, [goToStep]);

  const handleConsentComplete = useCallback(async (settings: ConsentSettings) => {
    if (state.role === FtueRole.Parent && user?.id) {
      const saved = await saveAuthenticatedParentConsent(settings, state);
      if (!saved) return;
    }

    updateState({ consentSettings: settings });
    goToStep('parent-pin');
  }, [state, user, updateState, goToStep]);

  const handleParentPinComplete = useCallback(async (pin: string) => {
    await setParentPin(pin);
    updateState({ parentPinSet: true });

    registerPinDerivedPassword(state.parentEmail ?? user?.email ?? '', pin);

    const consentIsParentGuardian = state.consentSettings?.isParentGuardian === true;
    const storedIsParentGuardian = readStoredConsentIsParentGuardian(FTUE_STORAGE_KEYS.parentConsent);

    if (state.role === FtueRole.Parent || consentIsParentGuardian || storedIsParentGuardian) {
      try { browserStorage.setItem(FTUE_STORAGE_KEYS.parentPortalEnabled, 'true'); } catch { /* ignore */ }
    }

    goToStep(state.role === FtueRole.Parent ? 'create-profile' : 'age');
  }, [state, user, updateState, goToStep]);

  const handleCreateProfileSkip = useCallback(async () => {
    const response = await ApiClient.ftue.deferFirstChild();
    if (response.error) {
      toast({ title: 'Could not save this choice', description: response.error, variant: 'destructive' });
      return;
    }

    const finalState: FTUEState = {
      ...state,
      isDemoFlow: false,
      firstChildDeferred: true,
      tutorialCompleted: true,
      currentStep: 'complete',
    };
    updateState({ firstChildDeferred: true, tutorialCompleted: true, currentStep: 'complete' });
    onComplete(finalState);
  }, [onComplete, state, updateState]);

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
      if (state.firstChildDeferred) {
        onComplete({ ...state, tutorialCompleted: true, currentStep: 'complete' });
        return;
      }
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

    if (finalState.role === FtueRole.Parent && !user) {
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
    handleCreateProfileSkip,
    handleParentSetupComplete,
    handleParentSetupSkip,
    handleTutorialComplete,
    handleDemoComplete,
  };
}

