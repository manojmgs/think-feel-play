// @languagebee-mode
// Enforces: LANGUAGE_AGE_RULES.md, PEDAGOGY_REFERENCE.md, SELF_COMPARISON_SYSTEM.md

import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import {
  recordActivityResultAndMaybeUnlock,
  type ModuleProgressionConfig,
  type ModuleProgressionState,
  type KeyValueStoragePort,
} from '@/services/progression/moduleProgressionEngine';

/**
 * Phase 1 local-first unlocking for LanguageBee.
 *
 * Contract:
 * - Stores the highest unlocked age band per profile.
 * - Unlock rule: to unlock the NEXT age band, child must score >=80% in required practice mode(s)
 *   for their current band.
 * - Self-comparison only: no leaderboards.
 */

type AgeBandUnlockState = {
  version: 1;
  profileId: string;
  unlockedAgeBands: AgeBand[];
  // best accuracy seen per (ageBand -> gameType)
  bestAccuracyByBandAndMode: Partial<Record<AgeBand, Partial<Record<LanguageGameType, number>>>>;
  updatedAtIso: string;
};

const STORAGE_PREFIX = 'languagebee_unlock_v1:';

const AGE_BANDS_ORDER: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

function getNextAgeBand(current: AgeBand): AgeBand | null {
  const idx = AGE_BANDS_ORDER.indexOf(current);
  if (idx < 0) return null;
  return AGE_BANDS_ORDER[idx + 1] ?? null;
}

export function defaultUnlockState(profileId: string): AgeBandUnlockState {
  return {
    version: 1,
    profileId,
    unlockedAgeBands: ['3-5'],
    bestAccuracyByBandAndMode: {},
    updatedAtIso: new Date().toISOString(),
  };
}

// Local port to keep this module domain-pure (no restricted imports)
export interface LanguageBeeKeyValueStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const LANGUAGEBEE_CONFIG: ModuleProgressionConfig<AgeBand, LanguageGameType> = {
  moduleId: 'languagebee',
  version: 1,
  stagesOrder: AGE_BANDS_ORDER,
  defaultUnlockedStages: ['3-5'],
  requirementsByStage: {
    // Required games to unlock the NEXT band (games available at current band)
    '3-5': ['pronunciation'],      // Need Speak & Learn to unlock 5-7
    '6-7': ['flashcard'],          // Need Word Match to unlock 8-10
    '8-10': ['meaning-to-word'],   // Need Word Recall to unlock 11-13
    '11-13': ['sentence-to-word'], // Need Fill the Blank to unlock 14-17
    '14-18': [],                   // No next level
  },
  unlockPercentThreshold: 80,
  // Keep current behavior: ALL required modes must hit threshold.
  unlockPolicy: 'all',
};

export function loadLanguageBeeUnlockState(storage: LanguageBeeKeyValueStoragePort, profileId: string): AgeBandUnlockState {
  const raw = storage.getItem(`${STORAGE_PREFIX}${profileId}`);
  if (!raw) return defaultUnlockState(profileId);
  try {
    const parsed = JSON.parse(raw) as Partial<AgeBandUnlockState> | null;
    if (!parsed || parsed.version !== 1 || parsed.profileId !== profileId) return defaultUnlockState(profileId);

    const unlocked = Array.isArray(parsed.unlockedAgeBands) ? (parsed.unlockedAgeBands as AgeBand[]) : ['3-5'];

    return {
      ...defaultUnlockState(profileId),
      ...parsed,
      unlockedAgeBands: unlocked.length ? unlocked : ['3-5'],
      updatedAtIso: new Date().toISOString(),
    } as AgeBandUnlockState;
  } catch {
    return defaultUnlockState(profileId);
  }
}

export function persistLanguageBeeUnlockState(storage: LanguageBeeKeyValueStoragePort, state: AgeBandUnlockState): void {
  storage.setItem(`${STORAGE_PREFIX}${state.profileId}`, JSON.stringify({ ...state, updatedAtIso: new Date().toISOString() }));
}

export function getHighestUnlockedBand(state: AgeBandUnlockState): AgeBand {
  // Return the farthest band in order that is unlocked.
  let highest: AgeBand = '3-5';
  for (const band of AGE_BANDS_ORDER) {
    if (state.unlockedAgeBands.includes(band)) highest = band;
  }
  return highest;
}

/**
 * Required practice modes per band to unlock the next band.
 *
 * We keep this conservative and aligned with LANGUAGE_AGE_RULES:
 * - 3-5 -> unlock 5-7: pronunciation (hear & repeat)
 * - 5-7 -> unlock 8-10: sentence-to-word (fill blank)
 * - 8-10 -> unlock 11-13: sentence-to-word (comprehension) OR meaning-to-word (recall)
 * - 11-13 -> unlock 14-17: rewrite-tone (coming soon) => so we won't unlock further yet.
 */
export const UNLOCK_REQUIREMENTS = LANGUAGEBEE_CONFIG.requirementsByStage;

export function recordSessionResultAndMaybeUnlock(
  storage: LanguageBeeKeyValueStoragePort,
  state: AgeBandUnlockState,
  params: {
    playedBand: AgeBand;
    gameType: LanguageGameType;
    accuracyPercent: number;
  }
): AgeBandUnlockState {
  // We keep legacy storage + shape for Phase 1 compatibility.
  // Internally, use generic engine so other modules can reuse the same logic.

  const engineState: ModuleProgressionState<AgeBand, LanguageGameType> = {
    version: 1,
    profileId: state.profileId,
    moduleId: 'languagebee',
    unlockedStages: state.unlockedAgeBands,
    bestScoreByStageAndActivity: state.bestAccuracyByBandAndMode,
    updatedAtIso: state.updatedAtIso,
  };

  const nextEngineState = recordActivityResultAndMaybeUnlock(
    storage as unknown as KeyValueStoragePort,
    LANGUAGEBEE_CONFIG,
    engineState,
    {
      playedStage: params.playedBand,
      activity: params.gameType,
      scorePercent: params.accuracyPercent,
    }
  );

  const nextState: AgeBandUnlockState = {
    ...state,
    bestAccuracyByBandAndMode: nextEngineState.bestScoreByStageAndActivity,
    unlockedAgeBands: nextEngineState.unlockedStages,
    updatedAtIso: nextEngineState.updatedAtIso,
  };

  // Persist in the existing LanguageBee key as well.
  persistLanguageBeeUnlockState(storage, nextState);

  // Also keep existing behavior for “next band” compute compatibility.
  // (No-op; generic engine already handles it.)
  const _nextBand = getNextAgeBand(params.playedBand);
  void _nextBand;

  return nextState;
}
