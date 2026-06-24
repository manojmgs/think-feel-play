// @languagebee-mode
/**
 * LanguageBee — Living Progress (Phase 1, read-only view model).
 *
 * Turns existing mastery records into a *living place* the child grows, not a
 * score. STRICTLY read-only: it composes three existing repos and invents NO
 * new source of truth.
 *   - words mastered  → flowers grown        (languageBeeProgressRepository)
 *   - current CEFR    → how tall the garden  (multiLangProgressRepository)
 *   - open mistakes   → plants needing care  (mistakeRepository, Phase 0)
 *
 * Pedagogy guardrails (MODULE_BIBLE §13):
 *   - NO streak / XP / points / badges — `streakDays` is deliberately ignored.
 *   - Absence is a *gentle tone*, never loss ("welcome back", not "streak lost")
 *     → satisfies AC1.4.
 *   - `hasAnyGrowth=false` lets the UI show an inviting empty garden, not "0".
 *
 * `deriveLivingProgress` is pure (clock injected) for tests; `loadLivingProgress`
 * wires the real repos.
 */
import type { CEFRLevel, TargetLanguage } from '@pequemente/shared/types/languagebee';
import {
  loadProgressState,
  type ProgressStoragePort,
} from './languageBeeProgressRepository';
import {
  loadMultiLangState,
  type LanguageProgressStoragePort,
} from './multiLangProgressRepository';
import { getOpenMistakes } from './mistakeRepository';
import type { MistakeStoragePort } from '../types/mistakes';

/** A gentle read on how long since the last visit — never framed as loss. */
export type AbsenceTone = 'fresh' | 'returning' | 'welcome-back';

export interface LivingProgress {
  /** Words mastered = flowers grown in the garden. */
  readonly wordsGrown: number;
  /** Current CEFR — how tall the garden has grown. */
  readonly currentLevel: CEFRLevel;
  /** Open mistakes = plants that still need tending (Phase 3 garden). */
  readonly plantsNeedingCare: number;
  /** Whole days since the last visit (null = first visit). */
  readonly daysSinceLastVisit: number | null;
  /** Gentle re-entry tone derived from absence (AC1.4 — no streak/loss copy). */
  readonly absenceTone: AbsenceTone;
  /** False → show an inviting empty state, never a bare "0". */
  readonly hasAnyGrowth: boolean;
}

/** Pre-loaded inputs for the pure deriver. */
export interface LivingProgressInput {
  readonly wordsMastered: number;
  readonly currentLevel: CEFRLevel;
  readonly openMistakeCount: number;
  /** Most recent activity across mastery sources (ISO), or null on first visit. */
  readonly lastActivityIso: string | null;
  readonly nowIso: string;
}

const MS_PER_DAY = 86_400_000;

function daysBetween(fromIso: string, toIso: string): number {
  const diff = Date.parse(toIso) - Date.parse(fromIso);
  return Number.isFinite(diff) ? Math.max(0, Math.floor(diff / MS_PER_DAY)) : 0;
}

function toneFor(days: number | null): AbsenceTone {
  if (days === null || days < 2) return 'fresh';
  if (days <= 7) return 'returning';
  return 'welcome-back';
}

/** Pure: derive the living-place view from already-loaded mastery facts. */
export function deriveLivingProgress(input: LivingProgressInput): LivingProgress {
  const daysSinceLastVisit =
    input.lastActivityIso === null
      ? null
      : daysBetween(input.lastActivityIso, input.nowIso);

  return {
    wordsGrown: input.wordsMastered,
    currentLevel: input.currentLevel,
    plantsNeedingCare: input.openMistakeCount,
    daysSinceLastVisit,
    absenceTone: toneFor(daysSinceLastVisit),
    hasAnyGrowth: input.wordsMastered > 0 || input.openMistakeCount > 0,
  };
}

/** Latest of two optional ISO timestamps (handles YYYY-MM-DD vs full ISO). */
function latestIso(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

export interface LivingProgressDeps {
  /** Multi-language + CEFR store. */
  readonly langStorage: LanguageProgressStoragePort;
  /** Words-mastered / sessions store. */
  readonly progressStorage: ProgressStoragePort;
  /** Mistake Garden store (async IndexedDB KV). */
  readonly mistakeStorage: MistakeStoragePort;
  /** Injectable clock. */
  readonly now?: () => string;
}

/**
 * Read the child's living progress for one target language. Read-only: never
 * writes, never advances mastery — that stays owned by the session engines.
 */
export async function loadLivingProgress(
  profileId: string,
  language: TargetLanguage,
  deps: LivingProgressDeps,
): Promise<LivingProgress> {
  const nowIso = (deps.now ?? (() => new Date().toISOString()))();

  const progress = loadProgressState(deps.progressStorage, profileId);
  const multi = loadMultiLangState(deps.langStorage, profileId);
  const open = await getOpenMistakes(deps.mistakeStorage, profileId, language);

  const cefr = multi?.languageProgress[language];

  return deriveLivingProgress({
    wordsMastered: progress.wordsMastered,
    currentLevel: cefr?.currentLevel ?? 'A1',
    openMistakeCount: open.length,
    lastActivityIso: latestIso(cefr?.lastPlayedIso ?? null, progress.lastPlayedDate),
    nowIso,
  });
}
