// @languagebee-mode
/**
 * LanguageBee — Mistake Garden repository (Phase 0, persistence only).
 *
 * Durable, offline-first store for `MistakeEvent`s (PRD D-M3). Backed by the
 * shared async IndexedDB KV store (`createIndexedDbKeyValueStore`) in production;
 * tests inject an in-memory `MistakeStoragePort`.
 *
 * Responsibility boundary (SRP):
 *   - THIS file = persistence + the D-M4 anti-flood invariant (one OPEN event per
 *     concept × type; repeats bump `failCount`).
 *   - Pedagogy rules (classify → route, bloom thresholds 2-vs-1, garden trigger)
 *     live in `engine/mistakes/` (Phase 3). The repo never decides *when* to
 *     repair — it only stores what it is told.
 *
 * Storage key: `languagebee_mistakes_v1:{profileId}:{targetLanguage}`
 *   Mistakes are independent per target language (one child, many languages).
 */
import type {
  MistakeEvent,
  MistakeStoragePort,
  RecordMistakeInput,
} from '../types/mistakes';
import { openMistakeIdentity } from '../types/mistakes';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';

const KEY_PREFIX = 'languagebee_mistakes_v1:';
/** Bound durable storage; OPEN events are never dropped — only old repaired ones. */
const MAX_STORED = 500;

/** Injectable clock + id source — defaulted for prod, overridden in tests. */
export interface MistakeRepoDeps {
  readonly now: () => string;
  readonly newId: () => string;
}

const defaultDeps: MistakeRepoDeps = {
  now: () => new Date().toISOString(),
  newId: () =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `mst_${Date.now()}_${Math.random().toString(36).slice(2)}`,
};

function keyFor(profileId: string, language: TargetLanguage): string {
  return `${KEY_PREFIX}${profileId}:${language}`;
}

/** Keep all OPEN events; trim only the oldest REPAIRED ones when over cap (D-M3). */
function trim(events: MistakeEvent[]): MistakeEvent[] {
  if (events.length <= MAX_STORED) return events;
  const open = events.filter(e => !e.repaired);
  const repaired = events
    .filter(e => e.repaired)
    .sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
  const room = Math.max(0, MAX_STORED - open.length);
  return [...repaired.slice(-room), ...open];
}

/** Load every stored mistake for a profile + language (most-recent-last). */
export async function loadMistakes(
  storage: MistakeStoragePort,
  profileId: string,
  language: TargetLanguage,
): Promise<MistakeEvent[]> {
  const stored = await storage.getItem<MistakeEvent[]>(keyFor(profileId, language));
  return Array.isArray(stored) ? stored : [];
}

/** Open (unrepaired) mistakes only — the plants that still need tending. */
export async function getOpenMistakes(
  storage: MistakeStoragePort,
  profileId: string,
  language: TargetLanguage,
): Promise<MistakeEvent[]> {
  const all = await loadMistakes(storage, profileId, language);
  return all.filter(e => !e.repaired);
}

/**
 * Record one failure. D-M4 anti-flood: if an OPEN event already exists for the
 * same (conceptId × mistakeType), bump its `failCount`/`lastFailedAt` instead of
 * creating a new plant. Returns the updated list.
 */
export async function recordMistake(
  storage: MistakeStoragePort,
  input: RecordMistakeInput,
  deps: MistakeRepoDeps = defaultDeps,
): Promise<MistakeEvent[]> {
  const all = await loadMistakes(storage, input.profileId, input.targetLanguage);
  const identity = openMistakeIdentity(input.conceptId, input.mistakeType);
  const now = deps.now();

  const existingOpen = all.find(
    e => !e.repaired && openMistakeIdentity(e.conceptId, e.mistakeType) === identity,
  );

  let next: MistakeEvent[];
  if (existingOpen) {
    existingOpen.failCount += 1;
    existingOpen.lastFailedAt = now;
    next = all;
  } else {
    const event: MistakeEvent = {
      id: deps.newId(),
      profileId: input.profileId,
      conceptId: input.conceptId,
      targetLanguage: input.targetLanguage,
      mistakeType: input.mistakeType,
      gameFormat: input.gameFormat,
      qualityRank: input.qualityRank,
      failCount: 1,
      lastFailedAt: now,
      createdAtIso: now,
      sessionId: input.sessionId,
      repaired: false,
      repairedAtIso: null,
    };
    next = [...all, event];
  }

  const trimmed = trim(next);
  await storage.setItem(keyFor(input.profileId, input.targetLanguage), trimmed);
  return trimmed;
}

/**
 * Close one mistake (the plant blooms). The Phase 3 engine decides *when* (e.g.
 * after 2 good repairs for 8+, 1 for 3-7); the repo just persists the closure.
 * Idempotent: closing an already-repaired or unknown id is a no-op.
 */
export async function markRepaired(
  storage: MistakeStoragePort,
  profileId: string,
  language: TargetLanguage,
  eventId: string,
  deps: MistakeRepoDeps = defaultDeps,
): Promise<MistakeEvent[]> {
  const all = await loadMistakes(storage, profileId, language);
  const target = all.find(e => e.id === eventId && !e.repaired);
  if (!target) return all;
  target.repaired = true;
  target.repairedAtIso = deps.now();
  await storage.setItem(keyFor(profileId, language), all);
  return all;
}
