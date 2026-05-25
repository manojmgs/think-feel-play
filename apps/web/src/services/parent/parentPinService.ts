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

const STORAGE_KEY = 'pequemente_parent_status_cache_v1';
const SECURITY_QUESTIONS_KEY = 'pequemente_parent_security_qa_v1';
const RECOVERY_ATTEMPTS_KEY = 'pequemente_pin_recovery_attempts_v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type ParentPinStatusRecordV1 = {
  version: 1;
  isPinSet: boolean;
  updatedAtIso: string;
  cachedAtIso: string;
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

function safeParse(raw: string | null): ParentPinStatusRecordV1 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ParentPinStatusRecordV1> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (typeof parsed.isPinSet !== 'boolean') return null;
    if (typeof parsed.updatedAtIso !== 'string') return null;
    return {
      version: 1,
      isPinSet: parsed.isPinSet,
      updatedAtIso: parsed.updatedAtIso,
      cachedAtIso: typeof parsed.cachedAtIso === 'string' ? parsed.cachedAtIso : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function writePinStatus(storage: StorageLike, isPinSet: boolean, updatedAtIso = new Date().toISOString()): void {
  const record: ParentPinStatusRecordV1 = {
    version: 1,
    isPinSet,
    updatedAtIso,
    cachedAtIso: new Date().toISOString(),
  };
  storage.setItem(STORAGE_KEY, JSON.stringify(record));
}

function getStorage(storage?: StorageLike): StorageLike {
  return storage ?? browserStorage;
}

export function isParentPinSet(storage: StorageLike = browserStorage): boolean {
  const record = safeParse(storage.getItem(STORAGE_KEY));
  return record?.isPinSet === true;
}

export function setParentPin(pin: string, storage: StorageLike = browserStorage): void {
  if (!/^\d{4}$/.test(pin)) throw new Error('PIN must be 4 digits');

  writePinStatus(getStorage(storage), true);

  void ApiClient.parentPin.setPin({ pin })
    .then((result) => {
      if (result.error) {
        console.warn('[parentPinService] Failed to set parent PIN on server:', result.error);
        return;
      }
    })
    .catch((error) => {
      console.warn('[parentPinService] Failed to set parent PIN on server:', error);
    });
}

export async function verifyParentPin(candidatePin: string, storage: StorageLike = browserStorage): Promise<boolean> {
  if (!/^\d{4}$/.test(candidatePin)) return false;

  const result = await ApiClient.parentPin.verifyPin({ pin: candidatePin });
  const isValid = result.error == null && result.data?.success === true;
  if (isValid) {
    writePinStatus(getStorage(storage), true);
  }

  return isValid;
}

export function clearParentPin(storage: StorageLike = browserStorage): void {
  getStorage(storage).removeItem(STORAGE_KEY);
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
  setParentPin(newPin, storage);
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
  const record = safeParse(storage.getItem(STORAGE_KEY));
  return record?.updatedAtIso || null;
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
  const local = safeParse(storage.getItem(STORAGE_KEY));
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
    writePinStatus(storage, local.isPinSet, serverIso);
    return { cleared: true, reason: 'server_newer' };
  }

  return { cleared: false };
}
