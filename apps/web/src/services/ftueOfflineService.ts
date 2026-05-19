import { consentStore, CURRENT_CONSENT_VERSION } from '@/services/storage/consentStore';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';

export interface FtueConsentSettingsLike {
  learningAnalytics?: boolean;
  futureAIFeatures?: boolean;
  isParentGuardian?: boolean;
  weeklyReports?: boolean;
  schoolSharing?: boolean;
}

export interface FtueStateLike {
  currentStep: string;
  language?: string | null;
  consentSettings?: FtueConsentSettingsLike | null;
}

const NON_TRIVIAL_RESET_STEPS = new Set(['splash', 'role', 'language']);

/** Persist the current FTUE draft for offline resume. */
export async function saveFtueDraft<T>(draft: T): Promise<void> {
  await ftueDraftStore.save(draft);
}

/** Load the saved FTUE draft and reset only trivial pre-onboarding steps. */
export async function loadFtueDraft<T extends FtueStateLike>(): Promise<T | null> {
  const draft = await ftueDraftStore.load<T>();
  if (!draft) {
    return null;
  }

  if (NON_TRIVIAL_RESET_STEPS.has(draft.currentStep)) {
    return {
      ...draft,
      currentStep: 'splash',
    } as T;
  }

  return draft;
}

/** Persist the consent record durably before FTUE completion continues. */
export async function persistFtueConsentRecord(state: FtueStateLike): Promise<void> {
  if (!state.consentSettings) {
    return;
  }

  await consentStore.save({
    consentVersion: CURRENT_CONSENT_VERSION,
    essential: true,
    analyticsEnabled: Boolean(state.consentSettings.learningAnalytics),
    aiInsightsEnabled: Boolean(state.consentSettings.futureAIFeatures),
    isParentGuardian: Boolean(state.consentSettings.isParentGuardian),
    weeklyReports: Boolean(state.consentSettings.weeklyReports),
    schoolSharing: Boolean(state.consentSettings.schoolSharing),
    acceptedAt: new Date().toISOString(),
    locale: state.language || 'en',
  });
}

