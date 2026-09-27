// @languagebee-mode
/**
 * LanguageBee â€” authored scoring rubric for free replies (D6-R, D14, C3).
 *
 * Written by content authors and approved by a native teacher. All accepted
 * regional variants (vocabulary, ustedes/vosotros, voseo) are listed here, so
 * the scorer never marks a real variety as a mistake (D14b).
 *
 * Most answers are in the TARGET language. Cross-language mediation answers
 * (e.g. "tell Grandma in your language what the sign says") are in the child's
 * SUPPORT language and carry accepted wordings for every support language.
 */
import type { MeaningReference } from '@pequemente/shared/ports/IMeaningCheckPort';

/** A surface form that shows control of the task's target structure (verb form, connector, register). */
export interface RubricTargetForm {
  readonly id: string;
  /** Accepted phrasings; any one, as a whole-word sequence, satisfies the form. */
  readonly accepted: readonly string[];
}

/** Scoring shape: an answer in one known language. */
export interface TaskRubric {
  readonly responseLanguage?: 'target';
  /** Ideas the reply must convey (at least one). Checked for meaning, not wording. */
  readonly keyIdeas: readonly MeaningReference[];
  /** Target forms the level expects (optional). */
  readonly targetForms?: readonly RubricTargetForm[];
}

/** Cross-language mediation: the answer is in the child's support language. */
export interface SupportLanguageRubric {
  readonly responseLanguage: 'support';
  /** Key ideas per support-language code (every support language except the target). */
  readonly keyIdeasByLanguage: Readonly<Record<string, readonly MeaningReference[]>>;
}

export type AuthoredRubric = TaskRubric | SupportLanguageRubric;

export function isSupportLanguageRubric(rubric: AuthoredRubric): rubric is SupportLanguageRubric {
  return rubric.responseLanguage === 'support';
}
