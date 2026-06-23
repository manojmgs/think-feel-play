/**
 * useFtueCompletionFlow - encapsulates FTUE completion orchestration.
 *
 * Builds payloads (via ftueCompletion.payloads) and completes real FTUE only
 * after the backend confirms the write. Demo flows remain local-only.
 */

import { useCallback } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { type FTUEState } from '@/components/ftue';
import { FtueRole, FtueRoute, FTUE_STORAGE_KEYS, resolveFtueRoute } from '@/components/ftue/ftue.constants';
import { isDemoSessionActive } from '@/components/ftue/ftueState';
import { ftueSyncStore } from '@/services/storage/ftueSyncStore';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { saveTeacherOnboardingProfile } from '@/services/storage/teacherOnboardingStore';
import { persistFtueConsentRecord } from '@/services/ftueOfflineService';
import { consentStore } from '@/services/storage/consentStore';
import ApiClient from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { markExistingAuthenticatedSession } from '@/services/auth/authNavigation';
import {
  buildChildProfilePayload,
  buildSyncPayload,
  mapParentSettings,
  resolveParentName,
} from './ftueCompletion.payloads';

interface FtueCompletionDeps {
  navigate: NavigateFunction;
  isAuthenticated: boolean;
  displayName?: string;
  ensureDemoProfile: (role: FTUEState['role']) => Promise<unknown> | unknown;
  createProfile: (name: string, avatar: string, age: number, dob?: string, source?: 'ftue' | 'parent-dashboard') => Promise<unknown> | unknown;
}

function setParentRedirectFlagIfNeeded(route: string): void {
  if (route !== FtueRoute.ParentDashboard) return;
  try {
    browserStorage.setItem(FTUE_STORAGE_KEYS.parentRedirect, 'true');
  } catch {
    // ignore
  }
}

export function useFtueCompletionFlow({
  navigate,
  isAuthenticated,
  displayName,
  ensureDemoProfile,
  createProfile,
}: FtueCompletionDeps) {
  const navigateForRole = useCallback((role: FTUEState['role'] | null | undefined) => {
    const route = resolveFtueRoute(role);
    setParentRedirectFlagIfNeeded(route);
    navigate(route, { replace: true });
  }, [navigate]);

  const ensureLocalFtueChildProfile = useCallback(async (state: FTUEState) => {
    const childProfile = buildChildProfilePayload(state);
    if (!childProfile) {
      return;
    }

    try {
      if (browserStorage.getItem(FTUE_STORAGE_KEYS.ftueProfileCreated) === 'true') {
        return;
      }
    } catch {
      // ignore
    }

    await createProfile(childProfile.name, childProfile.avatar, childProfile.age, childProfile.dob, 'ftue');

    try {
      browserStorage.setItem(FTUE_STORAGE_KEYS.ftueProfileCreated, 'true');
    } catch {
      // ignore
    }
  }, [createProfile]);

  const persistDurableConsent = useCallback(async (state: FTUEState) => {
    if (!state.consentSettings) {
      return true;
    }

    try {
      if (!(await consentStore.needsReConsent())) {
        return true;
      }
    } catch {
      return true;
    }

    try {
      await persistFtueConsentRecord(state);
      return true;
    } catch (err) {
      console.error('[FTUE] Consent write failed:', err);
      toast({ title: 'Storage unavailable', variant: 'destructive' });
      return false;
    }
  }, []);

  const clearFtueDraft = useCallback(async () => {
    try {
      browserStorage.removeItem(FTUE_STORAGE_KEYS.state);
      browserStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
      browserStorage.removeItem('ftue_state_parent_v1');
      browserStorage.removeItem('ftue_state_kid_v1');
      browserStorage.removeItem('ftue_state_teacher_v1');
    } catch {
      // ignore
    }
    await ftueDraftStore.clear();
  }, []);

  const persistLocalRoleDetails = useCallback((state: FTUEState) => {
    if (state.role !== FtueRole.Teacher || !state.teacherEmail) return;
    saveTeacherOnboardingProfile({
      name: state.teacherName || 'Teacher',
      email: state.teacherEmail,
      institutionName: state.teacherInstitutionName || undefined,
      className: state.teacherClassName || undefined,
      completedAtIso: new Date().toISOString(),
    });
  }, []);

  const completeDemoFlow = useCallback(async (state: FTUEState) => {
    // Demo flows MUST NOT set ftue_completed; that flag is only for real accounts.
    console.info('[FTUE] Demo completion — NO ftue_completed flag written', { role: state.role });
    if (state.role === FtueRole.Kid || state.role === FtueRole.Teacher) {
      await ensureDemoProfile(state.role);
    }
    persistLocalRoleDetails(state);
    await clearFtueDraft();
    navigateForRole(state.role);
  }, [clearFtueDraft, ensureDemoProfile, navigateForRole, persistLocalRoleDetails]);

  const completeViaBackend = useCallback(async (state: FTUEState) => {
    const childProfile = buildChildProfilePayload(state);
    const payload: Parameters<typeof ApiClient.ftue.complete>[0] = {
      role: state.role || FtueRole.Parent,
      parentName: resolveParentName(state, displayName),
      parentEmail: state.parentEmail || undefined,
      teacherEmail: state.teacherEmail || undefined,
      language: state.language || 'en',
      consentSettings: state.consentSettings
        ? (state.consentSettings as unknown as Record<string, unknown>)
        : undefined,
      parentSettings: mapParentSettings(state),
    };
    if (childProfile) {
      payload.childProfile = childProfile;
    }

    const response = await ApiClient.ftue.complete(payload);
    if (response.error || !(response.data as { success?: boolean })?.success) {
      throw new Error(response.error || 'Could not save FTUE to the cloud.');
    }

    if (isAuthenticated) {
      markExistingAuthenticatedSession();
    }
    persistLocalRoleDetails(state);
    await ftueSyncStore.clear();
    await clearFtueDraft();
    toast({ title: '✅ Setup complete!', description: 'Your account is ready.' });
    navigateForRole(state.role);
  }, [clearFtueDraft, displayName, isAuthenticated, navigateForRole, persistLocalRoleDetails]);

  const handleComplete = useCallback(async (state: FTUEState) => {
    if (state.isDemoFlow) {
      await completeDemoFlow(state);
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: 'Sign in required',
        description: 'Finish account sign-in before completing onboarding.',
        variant: 'destructive',
      });
      return;
    }

    const consentSaved = await persistDurableConsent(state);
    if (!consentSaved) {
      return;
    }

    if (state.role === FtueRole.Parent && !state.firstChildDeferred && !buildChildProfilePayload(state)) {
      toast({
        title: 'Child name required',
        description: 'Add your child profile before finishing setup.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await completeViaBackend(state);
    } catch (error) {
      console.error('[FTUE] Completion failed:', error);
      toast({
        title: 'Could not finish setup',
        description: error instanceof Error ? error.message : 'We could not save your onboarding to the cloud. Please retry.',
        variant: 'destructive',
      });
    }
  }, [completeDemoFlow, completeViaBackend, isAuthenticated, persistDurableConsent]);

  return { handleComplete };
}
