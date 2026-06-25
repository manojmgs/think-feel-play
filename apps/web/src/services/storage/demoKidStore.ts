/**
 * demoKidStore — IndexedDB-backed store for DemoKid session data.
 *
 * Matches the `DemoKidSession` schema from `doc/ftue/02_offline_first_design.md`.
 * All writes are local-first. Cloud sync never happens for demo sessions
 * unless the user explicitly converts to a real account.
 *
 * Store name: `demo:kid:v1`
 * DB: `pequemente_offline` (shared with other offline stores, version 2)
 *
 * @module services/storage/demoKidStore
 */

import { offlineKv as kv } from './offlineDb';
import type { AgeBand } from '@/config/ageBands';

// ─── Types ────────────────────────────────────────────────────────────────────

export type AgeGroup = AgeBand;

type LegacyAgeGroup = '5-7' | '14-17';

type StoredDemoKidSession = Omit<DemoKidSession, 'ageGroup'> & {
  ageGroup: AgeGroup | LegacyAgeGroup;
};

function normalizeAgeGroup(ageGroup: AgeGroup | LegacyAgeGroup): AgeGroup {
  if (ageGroup === '5-7') return '6-7';
  if (ageGroup === '14-17') return '14-18';
  return ageGroup;
}

function normalizeDemoKidSession(session: StoredDemoKidSession): DemoKidSession {
  return {
    ...session,
    ageGroup: normalizeAgeGroup(session.ageGroup),
  };
}


export interface DemoQuestionAnswer {
  /** The question ID from the question bank */
  questionId: string;
  /** The choice ID selected by the child */
  choiceId: string;
  /** Helpfulness score of the selected choice (1–5) */
  helpfulness: 1 | 2 | 3 | 4 | 5;
  /** Time spent on this question in milliseconds */
  timeSpentMs: number;
  /** Bloom level of the question */
  bloomLevel: string;
  /** Emotional proximity framing of the question */
  emotionalProximity: 'self' | 'friend' | 'stranger' | 'community';
  /** The thinking pattern label from the chosen answer */
  thinkingPattern?: string;
}

export interface DemoSessionRecord {
  /** Unique session ID */
  sessionId: string;
  /** ISO timestamp when this session was answered */
  answeredAt: string;
  /** Questions answered in this session */
  questions: DemoQuestionAnswer[];
  /** LocalStorage-friendly alias used by the demo refresh restore path. */
  answers?: DemoQuestionAnswer[];
  /** Whether the Regulation Anchor was completed before this session */
  regulationAnchorCompleted: boolean;
  /** Rule-based insight generated from answers */
  insightGenerated?: string;
}

/** Full DemoKid profile stored in IndexedDB: demo:kid:v1 */
export interface DemoKidSession {
  /** Schema version — increment on breaking changes */
  version: 2;
  /** Unique demo profile ID (demo_ + nanoid) */
  id: string;
  mode: 'demo';
  /** Child's first name (entered during Step 1) */
  childName: string;
  /** Age group selected during setup */
  ageGroup: AgeGroup;
  /** All session records from demo questions */
  sessions: DemoSessionRecord[];
  /** Current FTUE step index */
  ftueStep: number;
  /** Rule-based thinking pattern name (e.g. "Connector") */
  insightGenerated?: string;
  /** Number of times the conversion prompt was shown */
  conversionAttempts: number;
  /** ISO expiry timestamp (createdAt + 7 days) */
  expiresAt: string;
  /** Whether this demo has been synced to a real account */
  syncedToCloud: false;
  /** ISO creation timestamp */
  createdAt: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORE_KEY = 'demo:kid:v1';
const LOCAL_STORAGE_KEY = 'demo:kid';
const DEMO_TTL_DAYS = 7;

// ─── TTL helpers ──────────────────────────────────────────────────────────────

function buildExpiresAt(createdAt: string): string {
  const d = new Date(createdAt);
  d.setDate(d.getDate() + DEMO_TTL_DAYS);
  return d.toISOString();
}

function isExpired(session: DemoKidSession): boolean {
  return new Date(session.expiresAt).getTime() < Date.now();
}

function writeLocalMirror(session: DemoKidSession): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    console.warn('[demoKidStore] localStorage mirror write failed', error);
  }
}

function readLocalMirror(): DemoKidSession | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? normalizeDemoKidSession(JSON.parse(raw) as StoredDemoKidSession) : null;
  } catch {
    return null;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Create a fresh DemoKidSession and persist it. */
export async function createDemoKidSession(
  childName: string,
  ageGroup: AgeGroup,
): Promise<DemoKidSession> {
  const normalizedAgeGroup = normalizeAgeGroup(ageGroup);
  const createdAt = new Date().toISOString();
  const session: DemoKidSession = {
    version: 2,
    id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    mode: 'demo',
    childName,
    ageGroup: normalizedAgeGroup,
    sessions: [],
    ftueStep: 0,
    conversionAttempts: 0,
    expiresAt: buildExpiresAt(createdAt),
    syncedToCloud: false,
    createdAt,
  };
  await kv.setItem(STORE_KEY, session);
  writeLocalMirror(session);
  return session;
}

/**
 * Load the current DemoKidSession.
 * Returns null if not found or if the session has expired (auto-clears expired data).
 */
export async function loadDemoKidSession(): Promise<DemoKidSession | null> {
  try {
    const storedSession = await kv.getItem<StoredDemoKidSession>(STORE_KEY) ?? readLocalMirror();
    const session = storedSession ? normalizeDemoKidSession(storedSession) : null;
    if (!session) return null;

    if (isExpired(session)) {
      await clearDemoKidSession();
      return null;
    }

    return session;
  } catch (err) {
    console.warn('[demoKidStore] load failed', err);
    return null;
  }
}

/** Persist any mutations to the DemoKidSession. */
export async function saveDemoKidSession(session: DemoKidSession): Promise<void> {
  try {
    const normalizedSession = normalizeDemoKidSession(session);
    await kv.setItem(STORE_KEY, normalizedSession);
    writeLocalMirror(normalizedSession);
  } catch (err) {
    console.warn('[demoKidStore] save failed', err);
  }
}

/** Append a completed session record and save immediately. */
export async function appendDemoSessionRecord(record: DemoSessionRecord): Promise<void> {
  const session = await loadDemoKidSession();
  if (!session) return;
  session.sessions.push({
    ...record,
    answers: record.answers ?? record.questions,
  });
  await saveDemoKidSession(session);
}

/** Record a single answer into the current demo session immediately. */
export async function recordDemoAnswer(answer: DemoQuestionAnswer): Promise<void> {
  const session = await loadDemoKidSession();
  if (!session) return;

  const activeSession = session.sessions[0] ?? {
    sessionId: `demo_session_${Date.now()}`,
    answeredAt: new Date().toISOString(),
    questions: [],
    answers: [],
    regulationAnchorCompleted: true,
  };

  const nextAnswers = [...(activeSession.answers ?? activeSession.questions), answer];
  const nextSession: DemoSessionRecord = {
    ...activeSession,
    answeredAt: new Date().toISOString(),
    questions: nextAnswers,
    answers: nextAnswers,
  };

  session.sessions = [nextSession, ...session.sessions.slice(1)];
  await saveDemoKidSession(session);
}

/** Advance the FTUE step counter and save. */
export async function advanceDemoFtueStep(step: number): Promise<void> {
  const session = await loadDemoKidSession();
  if (!session) return;
  session.ftueStep = step;
  await saveDemoKidSession(session);
}

/** Store the generated insight and save. */
export async function setDemoInsight(insight: string): Promise<void> {
  const session = await loadDemoKidSession();
  if (!session) return;
  session.insightGenerated = insight;
  await saveDemoKidSession(session);
}

/** Increment the conversion attempt counter. */
export async function incrementConversionAttempts(): Promise<void> {
  const session = await loadDemoKidSession();
  if (!session) return;
  session.conversionAttempts += 1;
  await saveDemoKidSession(session);
}

/** Clear the DemoKidSession (7-day expiry reached or user started fresh). */
export async function clearDemoKidSession(): Promise<void> {
  try {
    await kv.removeItem(STORE_KEY);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch (err) {
    console.warn('[demoKidStore] clear failed', err);
  }
}

/** Check if a non-expired DemoKidSession exists. */
export async function hasDemoKidSession(): Promise<boolean> {
  const session = await loadDemoKidSession();
  return session !== null;
}

/** Days remaining before the demo session expires (0 if expired). */
export async function getDemoExpiryDaysRemaining(): Promise<number> {
  const session = await loadDemoKidSession();
  if (!session) return 0;
  const msRemaining = new Date(session.expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
}

export function checkAndClearExpiredDemo(): void {
  const session = readLocalMirror();
  if (!session || !isExpired(session)) {
    return;
  }

  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore sync cleanup failures
  }

  void clearDemoKidSession();
}

export const demoKidStore = {
  create: createDemoKidSession,
  load: loadDemoKidSession,
  save: saveDemoKidSession,
  append: appendDemoSessionRecord,
  recordAnswer: recordDemoAnswer,
  advanceStep: advanceDemoFtueStep,
  setInsight: setDemoInsight,
  incrementConversionAttempts,
  clear: clearDemoKidSession,
  has: hasDemoKidSession,
  getExpiryDaysRemaining: getDemoExpiryDaysRemaining,
  checkAndClearExpiredDemo,
} as const;

