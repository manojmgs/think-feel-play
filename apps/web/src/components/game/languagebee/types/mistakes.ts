// @languagebee-mode
/**
 * LanguageBee — Mistake Garden record types (Phase 0 foundation).
 *
 * Design principles (PRD §10.1):
 *   - D-M1  SR owns *which concepts are weak*; the Mistake Garden owns *what kind
 *           of error* occurred. This file never re-derives mastery.
 *   - D-M3  `MistakeEvent` is durable, append-only, offline-first (IndexedDB →
 *           SyncQueue → Cloud). Data-minimized: concept IDs + type + qualityRank
 *           only — NEVER the child's free text or audio (GDPR / child data).
 *   - D-M4  Anti-flood: at most ONE open event per (conceptId × mistakeType);
 *           repeats bump `failCount` instead of spawning a new plant.
 *
 * ⚠️ MODULE_BIBLE: no "wrong/correct" framing leaks here — only `qualityRank`.
 *   Pedagogy rules (classify/route, bloom thresholds) live in `engine/mistakes/`
 *   (Phase 3). This file is the record shape + persistence port only.
 */
import type {
  LanguageGameType,
  MistakeType,
  TargetLanguage,
} from '@pequemente/shared/types/languagebee';

/** Only weak attempts become mistakes — qualityRank 2 (weak) or 3 (wrong). */
export type MistakeQualityRank = 2 | 3;

/**
 * A single recorded mistake instance for one concept in one language.
 * Append-only + data-minimized — see D-M3. Mutable fields are updated in place
 * by the repository (failCount/lastFailedAt on repeat; repaired/repairedAtIso on
 * a successful repair).
 */
export interface MistakeEvent {
  /** Stable id: `${conceptId}:${mistakeType}` is NOT used (collisions across langs);
   *  a uuid-like id is assigned at creation. */
  readonly id: string;
  readonly profileId: string;
  readonly conceptId: string;
  readonly targetLanguage: TargetLanguage;
  /** WHAT went wrong. */
  readonly mistakeType: MistakeType;
  /** The format that surfaced it — drives "repair in a different format". */
  readonly gameFormat: LanguageGameType;
  /** Weakness signal (2 weak / 3 wrong). Never a child-facing score. */
  readonly qualityRank: MistakeQualityRank;
  /** How many times this same (concept × type) has failed while open (D-M4). */
  failCount: number;
  /**
   * Successful repairs accumulated so far (D-M6). A repair counts only when it is
   * `qualityRank` 0–1 AND served in a format different from `gameFormat`. The plant
   * blooms (`repaired = true`) once this reaches the age-band threshold
   * (2 for 8+, 1 for 3–7) — the Phase 3 engine owns that rule.
   */
  repairSuccesses: number;
  /** ISO datetime of the most recent failure. */
  lastFailedAt: string;
  /** ISO datetime first recorded (append-only origin). */
  readonly createdAtIso: string;
  /** Session that produced the first failure (rollups). */
  readonly sessionId: string;
  /** Closed when the child has repaired it (Phase 3 engine decides when). */
  repaired: boolean;
  /** ISO datetime the plant bloomed. */
  repairedAtIso: string | null;
}

/**
 * Input to record one failure. The repository assigns `id`, `createdAtIso`,
 * `failCount`, `repaired` — callers provide only the observed signal.
 */
export interface RecordMistakeInput {
  readonly profileId: string;
  readonly conceptId: string;
  readonly targetLanguage: TargetLanguage;
  readonly mistakeType: MistakeType;
  readonly gameFormat: LanguageGameType;
  readonly qualityRank: MistakeQualityRank;
  readonly sessionId: string;
}

/**
 * Anti-flood identity (D-M4): two events collide when they share the same
 * concept AND mistake type. Used to find an existing OPEN event to bump.
 */
export function openMistakeIdentity(
  conceptId: string,
  mistakeType: MistakeType,
): string {
  return `${conceptId}::${mistakeType}`;
}

/**
 * Durable async storage port (satisfied by `createIndexedDbKeyValueStore`).
 * ISP: the repository depends on this tiny interface, never on a concrete DB.
 */
export interface MistakeStoragePort {
  getItem<T>(key: string): Promise<T | null>;
  setItem(key: string, value: unknown): Promise<void>;
}
