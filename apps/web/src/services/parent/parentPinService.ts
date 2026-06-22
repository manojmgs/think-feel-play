/**
 * Parent PIN Service (server-backed)
 *
 * Scope:
 * - Gate parent-only actions (Parent portal, profile creation).
 * - Never store the PIN in browser storage.
 * - Cache only a boolean PIN-set status so the UI can render safely offline.
 *
 * Note: This is NOT high-security. It's a friction gate for kids and parents.
 */

import { ApiClient } from '@/services/api/ApiClient';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

export const PARENT_PIN_STATUS_STORAGE_KEY = 'pequemente_parent_status_cache_v1';
export const PARENT_PIN_SERVER_STATUS_CACHE_KEY = 'pequemente_parent_server_status_cache_v1';
const SECURITY_QUESTIONS_KEY = 'pequemente_parent_security_qa_v1';
const RECOVERY_ATTEMPTS_KEY = 'pequemente_pin_recovery_attempts_v1';
export const PARENT_PIN_STATUS_CHANGED_EVENT = 'pequemente:parent-pin-status-changed';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Session-scoped UI guard recording that the parent PIN was successfully
 * verified against the server during this JS session.
 *
 * This is NOT a security boundary — every privileged action still re-verifies
 * server-side. It only prevents a redundant second PIN prompt when the user has
 * already verified their PIN (e.g. entering the parent portal from the home
 * screen) and then navigates into the parent dashboard, which would otherwise
 * mount its own PIN gate.
 *
 * In-memory only: a full page reload re-requires PIN entry, which is desired.
 */
const PIN_VERIFIED_TTL_MS = 15 * 60 * 1000;
let parentPinVerifiedAtMs: number | null = null;

export function markParentPinVerified(): void {
  parentPinVerifiedAtMs = Date.now();
}

export function isParentPinVerifiedRecently(): boolean {
  if (parentPinVerifiedAtMs == null) return false;
  if (Date.now() - parentPinVerifiedAtMs > PIN_VERIFIED_TTL_MS) {
    parentPinVerifiedAtMs = null;
    return false;
  }
  return true;
}

export function clearParentPinVerified(): void {
  parentPinVerifiedAtMs = null;
}

type ParentPinStatusRecordV1 = {
  version: 1;
  isPinSet: boolean;
  updatedAtIso: string;
  cachedAtIso: string;
  pinCloudConfirmedAtIso: string | null;
};

type LegacyParentPinServerStatusCacheV1 = {
  version: 1;
  isPinSet: boolean;
  pinSetAtIso: string | null;
  cachedAt: number;
};

interface SecurityQA {
  question: { [language: string]: string };
  answerHash: string;
}

function normalizeSecurityAnswerLocal(input: string): string {
  // Keep consistent with backend normalizeSecurityAnswer (NFKC + trim + lowercase + collapse whitespace)
  return input
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

type SecurityQuestionsRecord = {
  version: 1;
  questions: SecurityQA[];
  createdAtIso: string;
};

type RecoveryAttempt = {
  timestamp: number;
  method: 'security_qa' | 'email';
  success: boolean;
};

function isLegacyServerStatusCache(value: unknown): value is LegacyParentPinServerStatusCacheV1 {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<LegacyParentPinServerStatusCacheV1>;
  return record.version === 1 && typeof record.isPinSet === 'boolean' && typeof record.cachedAt === 'number';
}

function resolveLegacyUpdatedAtIso(record: LegacyParentPinServerStatusCacheV1): string {
  if (typeof record.pinSetAtIso === 'string') return record.pinSetAtIso;
  return new Date(record.cachedAt).toISOString();
}

function safeParse(raw: string | null): ParentPinStatusRecordV1 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (isLegacyServerStatusCache(parsed)) {
      return {
        version: 1,
        isPinSet: parsed.isPinSet,
        updatedAtIso: resolveLegacyUpdatedAtIso(parsed),
        cachedAtIso: new Date(parsed.cachedAt).toISOString(),
        pinCloudConfirmedAtIso: parsed.isPinSet ? resolveLegacyUpdatedAtIso(parsed) : null,
      };
    }

    const record = parsed as Partial<ParentPinStatusRecordV1> | null;
    if (!record || record.version !== 1) return null;
    if (typeof record.isPinSet !== 'boolean') return null;
    if (typeof record.updatedAtIso !== 'string') return null;
    return {
      version: 1,
      isPinSet: record.isPinSet,
      updatedAtIso: record.updatedAtIso,
      cachedAtIso: typeof record.cachedAtIso === 'string' ? record.cachedAtIso : new Date().toISOString(),
      pinCloudConfirmedAtIso: typeof record.pinCloudConfirmedAtIso === 'string' ? record.pinCloudConfirmedAtIso : null,
    };
  } catch {
    return null;
  }
}

function writePinStatus(
  storage: StorageLike,
  isPinSet: boolean,
  updatedAtIso = new Date().toISOString(),
  pinCloudConfirmedAtIso: string | null = null,
): void {
  const record: ParentPinStatusRecordV1 = {
    version: 1,
    isPinSet,
    updatedAtIso,
    cachedAtIso: new Date().toISOString(),
    pinCloudConfirmedAtIso,
  };
  storage.setItem(PARENT_PIN_STATUS_STORAGE_KEY, JSON.stringify(record));
}

function notifyParentPinStatusChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(PARENT_PIN_STATUS_CHANGED_EVENT));
}

function getStorage(storage?: StorageLike): StorageLike {
  return storage ?? browserStorage;
}

export function isParentPinSet(storage: StorageLike = browserStorage): boolean {
  const record = safeParse(storage.getItem(PARENT_PIN_STATUS_STORAGE_KEY));
  return record?.isPinSet === true && typeof record.pinCloudConfirmedAtIso === 'string' && record.pinCloudConfirmedAtIso.length > 0;
}

export async function setParentPin(pin: string, storage: StorageLike = browserStorage): Promise<void> {
  if (!/^\d{4}$/.test(pin)) throw new Error('PIN must be 4 digits');

  const result = await ApiClient.parentPin.setPin({ pin });
  const responseData = result.data as { success?: boolean } | null | undefined;
  if (result.error || responseData?.success !== true) {
    const error = result.error as unknown;
    if (error instanceof Error) {
      throw error;
    }

    throw new Error(typeof error === 'string' ? error : 'Failed to set parent PIN');
  }

  const storagePort = getStorage(storage);
  const confirmedAtIso = new Date().toISOString();
  writePinStatus(storagePort, true, confirmedAtIso, confirmedAtIso);
  storagePort.setItem(PARENT_PIN_SERVER_STATUS_CACHE_KEY, JSON.stringify({
    version: 1,
    isPinSet: true,
    pinSetAtIso: confirmedAtIso,
    cachedAt: Date.now(),
  }));
  notifyParentPinStatusChanged();
}

export async function verifyParentPin(candidatePin: string, storage: StorageLike = browserStorage): Promise<boolean> {
  if (!/^\d{4}$/.test(candidatePin)) return false;

  const result = await ApiClient.parentPin.verifyPin({ pin: candidatePin });
  const responseData = result.data as { success?: boolean } | null | undefined;
  const isValid = result.error == null && responseData?.success === true;
  if (isValid) {
    markParentPinVerified();
    const storagePort = getStorage(storage);
    const confirmedAtIso = new Date().toISOString();
    writePinStatus(storagePort, true, confirmedAtIso, confirmedAtIso);
    storagePort.setItem(PARENT_PIN_SERVER_STATUS_CACHE_KEY, JSON.stringify({
      version: 1,
      isPinSet: true,
      pinSetAtIso: confirmedAtIso,
      cachedAt: Date.now(),
    }));
    notifyParentPinStatusChanged();
  }

  return isValid;
}

export function clearParentPin(storage: StorageLike = browserStorage): void {
  const storagePort = getStorage(storage);
  storagePort.removeItem(PARENT_PIN_STATUS_STORAGE_KEY);
  storagePort.removeItem(PARENT_PIN_SERVER_STATUS_CACHE_KEY);
  clearParentPinVerified();
  notifyParentPinStatusChanged();
}

// ============================================
// SECURITY QUESTIONS FOR RECOVERY
// ============================================

/**
 * Store security questions + answers for PIN recovery
 * Answers are hashed to prevent accidental exposure
 */
export async function setSecurityQuestions(
  qa: Array<{ question: { [language: string]: string }; answer: string }>,
  storage: StorageLike = browserStorage
): Promise<void> {
  if (!qa || qa.length === 0) throw new Error('At least one security question required');
  if (qa.length > 3) throw new Error('Maximum 3 security questions');

  const questions: SecurityQA[] = await Promise.all(
    qa.map(async ({ question, answer }) => {
      const answerHash = await sha256Hex(normalizeSecurityAnswerLocal(answer));
      return { question, answerHash };
    })
  );

  const record: SecurityQuestionsRecord = {
    version: 1,
    questions,
    createdAtIso: new Date().toISOString(),
  };

  storage.setItem(SECURITY_QUESTIONS_KEY, JSON.stringify(record));
}

function parseSecurityQuestions(raw: string | null): SecurityQuestionsRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SecurityQuestionsRecord> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (!Array.isArray(parsed.questions)) return null;
    return {
      version: 1,
      questions: parsed.questions as SecurityQA[],
      createdAtIso: parsed.createdAtIso || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function getSecurityQuestions(
  language: string,
  storage: StorageLike = browserStorage
): Array<{ question: string }> | null {
  const record = parseSecurityQuestions(storage.getItem(SECURITY_QUESTIONS_KEY));
  if (!record) return null;
  return record.questions.map(({ question }) => ({ question: question[language] || question['en'] }));
}

/**
 * Returns whether security questions are set on this device.
 */
export function areSecurityQuestionsSet(storage: StorageLike = browserStorage): boolean {
  const record = parseSecurityQuestions(storage.getItem(SECURITY_QUESTIONS_KEY));
  return !!record && Array.isArray(record.questions) && record.questions.length > 0;
}

/**
 * Clear security questions from this device.
 *
 * Note: This affects only local-first recovery (PIN reset via security Q&A).
 */
export function clearSecurityQuestions(storage: StorageLike = browserStorage): void {
  storage.removeItem(SECURITY_QUESTIONS_KEY);
}

/**
 * Verify security answers (user can get 1 wrong, must get 2/3 correct)
 */
export async function verifySecurityAnswers(
  answers: string[],
  storage: StorageLike = browserStorage
): Promise<boolean> {
  const record = parseSecurityQuestions(storage.getItem(SECURITY_QUESTIONS_KEY));
  if (!record || record.questions.length === 0) return false;

  let correctCount = 0;

  for (let i = 0; i < record.questions.length && i < answers.length; i++) {
    const userAnswerHash = await sha256Hex(normalizeSecurityAnswerLocal(answers[i] ?? ''));
    if (userAnswerHash === record.questions[i].answerHash) {
      correctCount++;
    }
  }

  // Require at least 2 out of 3 correct
  const requiredCorrect = Math.min(2, record.questions.length);
  return correctCount >= requiredCorrect;
}

// ============================================
// RECOVERY ATTEMPT TRACKING (RATE LIMITING)
// ============================================

function parseRecoveryAttempts(raw: string | null): RecoveryAttempt[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as RecoveryAttempt[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((a) => typeof a.timestamp === 'number' && typeof a.method === 'string');
  } catch {
    return [];
  }
}

/**
 * Check if user can attempt PIN recovery
 * Limit: 3 attempts per method per 24 hours
 */
export function canAttemptRecovery(
  method: 'security_qa' | 'email',
  storage: StorageLike = browserStorage,
  maxAttemptsPerDay: number = 3
): boolean {
  const attempts = parseRecoveryAttempts(storage.getItem(RECOVERY_ATTEMPTS_KEY));
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;

  const recentAttempts = attempts.filter((a) => a.timestamp > dayAgo && a.method === method);

  return recentAttempts.length < maxAttemptsPerDay;
}

export function getRecoveryAttempsRemaining(
  method: 'security_qa' | 'email',
  storage: StorageLike = browserStorage,
  maxAttemptsPerDay: number = 3
): number {
  const attempts = parseRecoveryAttempts(storage.getItem(RECOVERY_ATTEMPTS_KEY));
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;

  const recentAttempts = attempts.filter((a) => a.timestamp > dayAgo && a.method === method);

  return Math.max(0, maxAttemptsPerDay - recentAttempts.length);
}

/**
 * Record a recovery attempt
 */
export function recordRecoveryAttempt(
  method: 'security_qa' | 'email',
  success: boolean,
  storage: StorageLike = browserStorage
): void {
  const attempts = parseRecoveryAttempts(storage.getItem(RECOVERY_ATTEMPTS_KEY));
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;

  // Keep only recent attempts (last 24 hours)
  const recentAttempts = attempts.filter((a) => a.timestamp > dayAgo);

  recentAttempts.push({
    timestamp: now,
    method,
    success,
  });

  storage.setItem(RECOVERY_ATTEMPTS_KEY, JSON.stringify(recentAttempts));
}

/**
 * Reset PIN to new value (after successful recovery verification)
 */
export function resetParentPin(newPin: string, storage: StorageLike = browserStorage): void {
  if (!/^\d{4}$/.test(newPin)) throw new Error('PIN must be 4 digits');
  void setParentPin(newPin, storage);
}

// ============================================
// CLOUD SYNC
// ============================================

function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(input);
  return crypto.subtle.digest('SHA-256', data).then((buf) => {
    const bytes = new Uint8Array(buf);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  });
}

// Extend pushParentPinToCloud to include security questions
export async function pushParentPinToCloud(_params: {
  uid: string;
  pin: string;
  securityQuestions: SecurityQA[];
  force?: boolean;
  ttlMs?: number;
}): Promise<void> {
  // Firestore sync disabled: MariaDB is the source of truth.
  // Keeping the function to avoid breaking imports.
  return;
}

export async function pullParentPinHashFromCloud(_params: {
  uid: string;
  ttlMs?: number;
}): Promise<{ pinHash: string | null; securityQuestions: SecurityQA[] | null }> {
  // Firestore sync disabled: MariaDB is the source of truth.
  return { pinHash: null, securityQuestions: null };
}

export function getLocalParentPinUpdatedAtIso(storage: StorageLike = browserStorage): string | null {
  const record = safeParse(storage.getItem(PARENT_PIN_STATUS_STORAGE_KEY));
  return record?.updatedAtIso || null;
}

/**
 * Persist a server-confirmed PIN status into the local boolean cache.
 *
 * This never stores the PIN itself; it only keeps the local gate aligned with
 * the canonical server status so parent access stays available after reloads.
 */
export function syncLocalParentPinStatusFromServer(params: {
  isPinSet: boolean;
  serverPinSetAtIso: string | null;
  storage?: StorageLike;
}): { synced: boolean } {
  const storage = getStorage(params.storage);
  if (!params.isPinSet) {
    storage.removeItem(PARENT_PIN_STATUS_STORAGE_KEY);
    notifyParentPinStatusChanged();
    return { synced: false };
  }

  const current = safeParse(storage.getItem(PARENT_PIN_STATUS_STORAGE_KEY));
  if (current?.isPinSet === true) return { synced: false };

  const confirmedAtIso = params.serverPinSetAtIso ?? current?.updatedAtIso ?? new Date().toISOString();
  writePinStatus(storage, true, confirmedAtIso, confirmedAtIso);
  notifyParentPinStatusChanged();
  return { synced: true };
}

/**
 * Clear local PIN cache if the server indicates a newer PIN set timestamp.
 *
 * This supports Test 3 in PARENT_PIN_MULTI_DEVICE_SYNC.md:
 * - Device A has stale local PIN
 * - Device B resets PIN (server pinSetAt advances)
 * - Device A restarts and detects mismatch -> clears local PIN
 */
export function clearLocalPinIfServerNewer(params: {
  serverPinSetAtIso: string | null;
  storage?: StorageLike;
}): { cleared: boolean; reason?: 'server_newer' | 'invalid_server_timestamp' | 'no_local_pin' | 'no_server_timestamp' } {
  const storage = getStorage(params.storage);
  const local = safeParse(storage.getItem(PARENT_PIN_STATUS_STORAGE_KEY));
  if (!local) return { cleared: false, reason: 'no_local_pin' };

  const serverIso = params.serverPinSetAtIso;
  if (!serverIso) return { cleared: false, reason: 'no_server_timestamp' };

  const serverMs = Date.parse(serverIso);
  if (!Number.isFinite(serverMs)) {
    return { cleared: false, reason: 'invalid_server_timestamp' };
  }

  const localMs = Date.parse(local.updatedAtIso);
  // If local timestamp is invalid/missing somehow, prefer refreshing the cache.
  if (!Number.isFinite(localMs) || serverMs > localMs) {
    writePinStatus(storage, local.isPinSet, serverIso, local.isPinSet ? serverIso : null);
    notifyParentPinStatusChanged();
    return { cleared: true, reason: 'server_newer' };
  }

  return { cleared: false };
}
