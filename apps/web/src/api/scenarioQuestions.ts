import {
  getScenarioQuestionsForPack,
  DEFAULT_SCENARIO_QUESTIONS_PACK_ID,
  type ScenarioQuestionsPackId,
} from '@/data/scenarioQuestions/packs';
import ScenarioQuestionsPackPolicy from '@/services/scenarioQuestionsPackPolicy';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

export type ScenarioQuestionsQuery = {
  /** Which ScenarioQuestions pack to use (defaults to logic-detectives for now). */
  packId?: ScenarioQuestionsPackId;
  ageBand?: '8-12' | '12-15';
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

export const ScenarioQuestionsAPI = {
  list(options?: ScenarioQuestionsQuery): ScenarioQuestion[] {
    const packId = resolvePackId(options?.packId);
    const qs = getScenarioQuestionsForPack(packId);

    const filtered = qs.filter((q) => {
      const bandOk = !options?.ageBand || q.ageBand === options.ageBand;
      const diffOk = !options?.difficulty || q.difficulty === options.difficulty;
      return bandOk && diffOk;
    });

    const randomized = shuffle(filtered);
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
