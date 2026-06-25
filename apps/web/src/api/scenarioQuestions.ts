import {
  getScenarioQuestionsForPack,
  DEFAULT_SCENARIO_QUESTIONS_PACK_ID,
  type ScenarioQuestionsPackId,
} from '@/data/scenarioQuestions/packs';
import ScenarioQuestionsPackPolicy from '@/services/scenarioQuestionsPackPolicy';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

import type { AgeBand } from '@pequemente/config/ageBands';

export type ScenarioQuestionsQuery = {
  /** Which ScenarioQuestions pack to use (defaults to logic-detectives for now). */
  packId?: ScenarioQuestionsPackId;
  /** Canonical age band — '3-5' | '6-7' | '8-10' | '11-13' | '14-18' */
  ageBand?: AgeBand | string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
  count?: number;
};

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function resolvePackId(requested?: ScenarioQuestionsPackId): ScenarioQuestionsPackId {
  const req = requested ?? DEFAULT_SCENARIO_QUESTIONS_PACK_ID;
  // Policy gate: if not enabled, fall back.
  if (!ScenarioQuestionsPackPolicy.isPackEnabled(req)) return DEFAULT_SCENARIO_QUESTIONS_PACK_ID;
  return req;
}

/**
 * Map canonical age bands (e.g. '8-10', '11-13', '14-18') to internal
 * storage bands used by logic-detectives scenario data files.
 * Logic-detectives data uses '8-12' for ages 8-13 and '12-15' for ages 14+.
 */
const CANONICAL_TO_INTERNAL_BAND: Record<string, string> = {
  '8-10':  '8-12',
  '11-13': '8-12',
  '14-18': '12-15',
};

/**
 * Map difficulty 'expert' to 'hard' for logic-detectives since the scenario
 * question bank currently only covers easy/medium/hard difficulty levels.
 * New expert-level questions can be added and this mapping removed when ready.
 */
const DIFFICULTY_FALLBACK: Record<string, 'easy' | 'medium' | 'hard' | 'expert'> = {
  expert: 'hard',
};

export const ScenarioQuestionsAPI = {
  list(options?: ScenarioQuestionsQuery): ScenarioQuestion[] {
    const packId = resolvePackId(options?.packId);
    const qs = getScenarioQuestionsForPack(packId);

    // Resolve band: map canonical → internal, fall through for already-internal values
    const requestedBand = options?.ageBand;
    const resolvedBand = requestedBand
      ? (CANONICAL_TO_INTERNAL_BAND[requestedBand] ?? requestedBand)
      : undefined;

    // Resolve difficulty: fall back from expert → hard when needed
    const requestedDiff = options?.difficulty;
    const resolvedDiff = requestedDiff
      ? (DIFFICULTY_FALLBACK[requestedDiff] ?? requestedDiff)
      : undefined;

    const filtered = qs.filter((q) => {
      const bandOk = !resolvedBand || q.ageBand === resolvedBand;
      const diffOk = !resolvedDiff || q.difficulty === resolvedDiff;
      return bandOk && diffOk;
    });

    // If difficulty filter returns nothing, fall back to band-only filter
    const finalFiltered = filtered.length === 0 && resolvedDiff
      ? qs.filter(q => !resolvedBand || q.ageBand === resolvedBand)
      : filtered;

    const randomized = shuffle(finalFiltered);
    if (options?.count != null) return randomized.slice(0, options.count);
    return randomized;
  },

  getById(id: string, options?: { packId?: ScenarioQuestionsPackId }): ScenarioQuestion | undefined {
    const packId = resolvePackId(options?.packId);
    const qs = getScenarioQuestionsForPack(packId);
    return qs.find((q) => q.id === id);
  },
};

export default ScenarioQuestionsAPI;
