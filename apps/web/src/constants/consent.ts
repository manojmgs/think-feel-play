const CONSENT_VERSION_VALUE = '2026-05-10-v1';

/** Returns the current consent version string for callers that prefer a function API. */
export function getCurrentConsentVersion(): string {
  return CONSENT_VERSION_VALUE;
}

/** Central consent version for FTUE and privacy storage. */
export const CURRENT_CONSENT_VERSION = getCurrentConsentVersion();

/** Convenience bundle for consumers that prefer a grouped constants object. */
export const CONSENT_CONSTANTS = {
  CURRENT_CONSENT_VERSION,
} as const;

