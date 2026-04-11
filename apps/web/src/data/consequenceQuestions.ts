/**
 * @deprecated BACKWARD-COMPAT STUB — DO NOT ADD NEW CODE HERE.
 *
 * Think-Feel question data has been moved inside the module per MODULE_BIBLE §3.2:
 *   → apps/web/src/components/game/think-feel/data/index.ts
 *
 * NON-NEGOTIABLE RULE: All module-specific question/scenario data MUST live
 * inside <module>/data/ — NEVER in apps/web/src/data/
 *
 * Update all new imports to: @/components/game/think-feel/data
 */

// Re-export everything from canonical module location
export {
  consequenceQuestions,
  consequenceQuestionsBase,
  allConsequenceQuestions,
  getConsequenceQuestions,
  getConsequenceQuestionCount,
  getConsequenceQuestionCountByAgeGroup,
} from '@/components/game/think-feel/data';

export { consequenceQuestions as default } from '@/components/game/think-feel/data';

// Keep individual age-bank re-exports for any direct importers
export { consequenceQuestionsAge3to5 } from '@/components/game/think-feel/data';
export { consequenceQuestionsAges3to7Easy } from '@/components/game/think-feel/data';
export { additionalConsequenceQuestions } from '@/components/game/think-feel/data';
export { consequenceQuestionsAge8to10 } from '@/components/game/think-feel/data';
export { consequenceQuestionsAge11to13 } from '@/components/game/think-feel/data';
export { consequenceQuestionsAge14to17 } from '@/components/game/think-feel/data';

// ── STUB: nothing below this line — all logic lives in the module ────────────
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
export type { ConsequenceQuestion };
