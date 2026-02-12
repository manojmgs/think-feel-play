import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import { logicDetectiveScenarioQuestions } from './logicDetectives';

/**
 * ScenarioQuestions pack registry (runtime-extensible)
 *
 * Why string ids?
 * - We want future packs (math/science/language/custom) without constantly editing a union type.
 * - The registry is the source of truth; callers pass packId strings.
 */
export type ScenarioQuestionsPackId = string;

export type ScenarioQuestionsPack = {
  id: ScenarioQuestionsPackId;
  questions: ScenarioQuestion[];
};

/** Canonical default pack when no packId is specified. */
export const DEFAULT_SCENARIO_QUESTIONS_PACK_ID = 'logic-detectives' as const;

const packs = new Map<ScenarioQuestionsPackId, ScenarioQuestionsPack>();

// Register built-in packs
packs.set(DEFAULT_SCENARIO_QUESTIONS_PACK_ID, {
  id: DEFAULT_SCENARIO_QUESTIONS_PACK_ID,
  questions: logicDetectiveScenarioQuestions,
});

/**
 * Register a pack (useful for future domain packs).
 * If id already exists, it will be replaced (explicit override behavior).
 */
export function registerScenarioQuestionsPack(pack: ScenarioQuestionsPack): void {
  packs.set(pack.id, pack);
}

/**
 * Returns questions for a pack.
 * Runtime-safe: unknown packId falls back to DEFAULT pack.
 */
export function getScenarioQuestionsForPack(packId?: ScenarioQuestionsPackId): ScenarioQuestion[] {
  const resolved = packId && packs.has(packId) ? packId : DEFAULT_SCENARIO_QUESTIONS_PACK_ID;
  return packs.get(resolved)!.questions;
}

/**
 * For admin/debug/QA tooling.
 */
export function listScenarioQuestionsPacks(): ScenarioQuestionsPack[] {
  return Array.from(packs.values());
}
