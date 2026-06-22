import { consentStore, CURRENT_CONSENT_VERSION } from '@/services/storage/consentStore';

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

