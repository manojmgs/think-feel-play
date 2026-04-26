// import type { AgeBand } from '@/config/appConfig';
// import type { MainSkillId } from '@/config/skillRegistry';
// Note: These should be imported from appropriate shared modules, not web app config

export type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
export type MainSkillId = string; // TODO: move to shared config

export interface ChoiceConsequence {
  immediate?: string;
  longTermHint?: string;
}

export interface QuestionChoice {
  id: string;
  action: string;
  consequence?: ChoiceConsequence;
}

export interface QuestionTranslation {
  scenario?: Record<string, any>;
  choices?: QuestionChoice[];
  reflection?: { prompt?: string };
  translatedBy?: string;
  translatedAt?: number;
  approvedBy?: string;
}

export interface QuestionSchema {
  id: string;
  version?: number;
  contentHash?: string;
  ageBand: AgeBand | string;
  mainSkill: MainSkillId | string;
  subSkills?: string[];
  presentationType: string;
  scenario: Record<string, any>;
  choices: QuestionChoice[];
  translations?: Record<string, QuestionTranslation>;
  translationStatus?: 'original-only' | 'pending-review' | 'approved';
  createdBy: string;
  createdAt: number;

  /**
   * Bloom Layer — Phase 1 (optional), Phase 4 (required).
   * See doc/BLOOM_TAXONOMY_LAYER.md.
   */

  /**
   * Dotted competency identifier: `<SUB_SKILL_ID>.<COMPETENCY_NAME_UPPER_SNAKE>`.
   * MUST match a competency declared on the question's sub-skill in
   * `doc/skill-taxonomy.master.json`.
   */
  competencyId?: string;

  /**
   * Cognitive depth of this question per Bloom's revised taxonomy.
   * MUST be one of `BLOOM_LEVELS` (see `./bloom.ts`), MUST be in the declared
   * competency's `bloomLevels[]`, AND MUST be permitted for `ageBand` per
   * `BLOOM_GATING_BY_AGE`.
   */
  bloomLevel?: import('./bloom').BloomLevel;
}

export default QuestionSchema;
