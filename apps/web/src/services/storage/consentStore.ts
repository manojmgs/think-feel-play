/**
 * consentStore — IndexedDB-backed GDPR consent store.
 *
 * GDPR RULE (P0): Consent MUST be persisted durably BEFORE any other data is collected.
 * This store must be written successfully before FTUE step 2 → step 3 transition.
 * If the write fails, FTUE must be BLOCKED (not merely toasted).
 *
 * Captures:
 *   - 3-layer consent (essential / analytics / aiInsights)
 *   - consentVersion (for future consent re-request on policy change)
 *   - locale (language in which consent was presented — GDPR Article 12)
 *   - acceptedAt ISO timestamp
 *   - withdrawnAt (when consent is revoked)
 *
 * Store key: `consent:v1`
 * DB: `pequemente_offline` (shared, version 2)
 *
 * @module services/storage/consentStore
 */

import { createIndexedDbKeyValueStore } from './indexedDbKeyValueStore';
import { CURRENT_CONSENT_VERSION } from '@/constants/consent';

export { CURRENT_CONSENT_VERSION } from '@/constants/consent';

// ─── Constants ────────────────────────────────────────────────────────────────

const DB_NAME = 'pequemente_offline';
const STORE_NAME = 'kv';
const DB_VERSION = 2;
const STORE_KEY = 'consent:v1';

const kv = createIndexedDbKeyValueStore({ dbName: DB_NAME, storeName: STORE_NAME, version: DB_VERSION });

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * The three GDPR consent layers.
 * Layer 1 (essential) — required, cannot proceed without.
 * Layer 2 (analytics) — optional, OFF by default.
 * Layer 3 (aiInsights) — explicit opt-in, OFF by default.
 */
export interface LayeredConsentRecord {
  /** Compliance version string — used to detect stale consent */
  consentVersion: string;

  /** Layer 1: Essential — required for FTUE completion */
  essential: true; // Always true — user cannot proceed without this layer

  /** Layer 2: Analytics — optional, off by default */
  analyticsEnabled: boolean;

  /** Layer 3: AI Insights — explicit opt-in, off by default */
  aiInsightsEnabled: boolean;

  /** Confirmation that the acceptor is the parent/guardian (COPPA) */
  isParentGuardian: boolean;

  /** ISO timestamp when consent was accepted */
  acceptedAt: string;

  /**
   * Language locale in which consent was presented (GDPR Article 12).
   * e.g., 'en', 'it', 'de', 'fr'
   */
  locale: string;

  /** ISO timestamp if/when consent was withdrawn */
  withdrawnAt?: string;

  /** Whether email reports are enabled (maps to weeklyReports) */
  weeklyReports?: boolean;

  /** Whether school/teacher sharing is enabled */
  schoolSharing?: boolean;

  /** Whether demo/product tips may be emailed to the parent */
  marketingEmail?: boolean;
}

// ─── Store API ────────────────────────────────────────────────────────────────

/**
 * Write consent to IndexedDB durably.
 *
 * @throws Error if the write fails — callers MUST catch and block FTUE.
 */
async function saveConsent(record: LayeredConsentRecord): Promise<void> {
  await kv.setItem(STORE_KEY, record);
}

/** Load the current consent record. Returns null if no consent given. */
async function loadConsent(): Promise<LayeredConsentRecord | null> {
  try {
    return await kv.getItem<LayeredConsentRecord>(STORE_KEY);
  } catch (err) {
    console.warn('[consentStore] load failed', err);
    return null;
  }
}

/** Check whether essential consent has been given. */
async function hasEssentialConsent(): Promise<boolean> {
  const record = await loadConsent();
  return record !== null && record.essential === true;
}

/** Check whether analytics consent is active. */
async function hasAnalyticsConsent(): Promise<boolean> {
  const record = await loadConsent();
  return record?.analyticsEnabled === true;
}

/** Check whether AI insights consent is active. */
async function hasAIInsightsConsent(): Promise<boolean> {
  const record = await loadConsent();
  return record?.aiInsightsEnabled === true;
}

/** Withdraw consent — writes withdrawnAt and clears optional layers. */
async function withdrawConsent(): Promise<void> {
  const existing = await loadConsent();
  if (!existing) return;
  const withdrawn: LayeredConsentRecord = {
    ...existing,
    analyticsEnabled: false,
    aiInsightsEnabled: false,
    withdrawnAt: new Date().toISOString(),
  };
  await kv.setItem(STORE_KEY, withdrawn);
}

/** Clear all consent data (e.g., on account deletion). */
async function clearConsent(): Promise<void> {
  try {
    await kv.removeItem(STORE_KEY);
  } catch (err) {
    console.warn('[consentStore] clear failed', err);
  }
}

/**
 * Check if consent needs re-acceptance (policy version changed).
 */
async function needsReConsent(): Promise<boolean> {
  const record = await loadConsent();
  if (!record) return true;
  return record.consentVersion !== CURRENT_CONSENT_VERSION;
}

export const consentStore = {
  save: saveConsent,
  load: loadConsent,
  hasEssential: hasEssentialConsent,
  hasAnalytics: hasAnalyticsConsent,
  hasAIInsights: hasAIInsightsConsent,
  withdraw: withdrawConsent,
  clear: clearConsent,
  needsReConsent,
  CURRENT_VERSION: CURRENT_CONSENT_VERSION,
} as const;

