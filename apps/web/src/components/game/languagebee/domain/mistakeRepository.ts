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
 *     repair — `applyRepairAttempt` delegates that call to the pure
 *     `repairOutcome` engine and only persists the result.
 *
 * Storage key: `languagebee_mistakes_v1:{profileId}:{targetLanguage}`
 *   Mistakes are independent per target language (one child, many languages).
 */
import type {
  MistakeEvent,
  MistakeQualityRank,
  MistakeStoragePort,
  RecordMistakeInput,
} from '../types/mistakes';
import { openMistakeIdentity } from '../types/mistakes';
import type { AgeBand, LanguageGameType, MistakeType, TargetLanguage } from '@pequemente/shared/types/languagebee';
import { classify, isMistake } from '../engine/mistakes/classify';
import { repairOutcome, type RepairAttempt } from '../engine/mistakes/repair';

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
      repairSuccesses: 0,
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

/** One question outcome from a finished session (concept + how it went). */
export interface SessionAttempt {
  readonly conceptId: string;
  readonly qualityRank: number;
  /**
   * Explicit Mistake-Garden signal for two-axis games (e.g. Bee Café). When
   * PRESENT it overrides the qualityRank plant gate: a `MistakeType` plants that
   * exact type; `null` is never a plant (an on-target but shy line). ABSENT ⇒
   * legacy: plant iff `isMistake` (qualityRank ≥ 2), type via `classify`.
   */
  readonly mistakeType?: MistakeType | null;
}

/** Everything needed to plant a session's misses in the garden. */
export interface SessionMistakesInput {
  readonly profileId: string;
  readonly sessionId: string;
  readonly gameFormat: LanguageGameType;
  readonly targetLanguage: TargetLanguage;
  readonly attempts: readonly SessionAttempt[];
}

/**
 * Plant every *weak* attempt from a finished session as a mistake (Phase 3 wire-
 * up). The engine classifies each weak attempt (`isMistake` → qualityRank ≥ 2)
 * into its mistake type; the repo's D-M4 anti-flood then folds repeats into one
 * plant. Strong attempts are ignored. Sequential so the anti-flood invariant
 * holds across same-concept repeats within one session. Returns the final list.
 */
export async function recordSessionMistakes(
  storage: MistakeStoragePort,
  input: SessionMistakesInput,
  deps: MistakeRepoDeps = defaultDeps,
): Promise<MistakeEvent[]> {
  let latest = await loadMistakes(storage, input.profileId, input.targetLanguage);
  for (const attempt of input.attempts) {
    // Two-axis games may carry an explicit signal that overrides the qualityRank
    // gate: `null` ⇒ on-target, never a plant; a type ⇒ plant exactly that type.
    const hasExplicitSignal = attempt.mistakeType !== undefined;
    const mistakeType = hasExplicitSignal
      ? attempt.mistakeType
      : isMistake({ gameFormat: input.gameFormat, qualityRank: attempt.qualityRank })
        ? classify({ gameFormat: input.gameFormat, qualityRank: attempt.qualityRank })
        : null;
    if (mistakeType === null) continue;
    latest = await recordMistake(
      storage,
      {
        profileId: input.profileId,
        conceptId: attempt.conceptId,
        targetLanguage: input.targetLanguage,
        mistakeType,
        gameFormat: input.gameFormat,
        qualityRank: attempt.qualityRank as MistakeQualityRank,
        sessionId: input.sessionId,
      },
      deps,
    );
  }
  return latest;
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

/** Result of applying one repair attempt against an open plant. */
export interface ApplyRepairResult {
  readonly events: MistakeEvent[];
  /** This attempt counted toward the bloom threshold (D-M6). */
  readonly counted: boolean;
  /** The plant bloomed (reached the age-band threshold) on this attempt. */
  readonly bloomed: boolean;
}

/**
 * Apply one repair attempt. Delegates the *pedagogy* decision (does it count,
 * has it bloomed) to the pure `repairOutcome` engine, then persists the result:
 * bumps `repairSuccesses`, and closes the plant when it blooms (D-M6 / AC3.7).
 * Idempotent for unknown / already-repaired ids.
 */
export async function applyRepairAttempt(
  storage: MistakeStoragePort,
  profileId: string,
  language: TargetLanguage,
  eventId: string,
  attempt: RepairAttempt,
  ageBand: AgeBand,
  deps: MistakeRepoDeps = defaultDeps,
): Promise<ApplyRepairResult> {
  const all = await loadMistakes(storage, profileId, language);
  const target = all.find(e => e.id === eventId && !e.repaired);
  if (!target) return { events: all, counted: false, bloomed: false };

  const outcome = repairOutcome(target, attempt, ageBand);
  target.repairSuccesses = outcome.repairSuccesses;
  if (outcome.bloomed) {
    target.repaired = true;
    target.repairedAtIso = deps.now();
  }
  await storage.setItem(keyFor(profileId, language), all);
  return { events: all, counted: outcome.counted, bloomed: outcome.bloomed };
}
