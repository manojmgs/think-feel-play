// @languagebee-mode
/**
 * LanguageBee — authored scoring rubric for free replies (D6-R, D14).
 *
 * Written by content authors and approved by a native Spanish teacher.
 * All accepted regional variants (vocabulary, ustedes/vosotros, voseo) are
 * listed here, so the scorer never marks a real variety as a mistake (D14b).
 */
import type { MeaningReference } from '@pequemente/shared/ports/IMeaningCheckPort';

/** A surface form that shows control of the task's target structure (verb form, connector, register). */
export interface RubricTargetForm {
  readonly id: string;
  /** Accepted phrasings; any one, as a whole-word sequence, satisfies the form. */
  readonly accepted: readonly string[];
}

export interface TaskRubric {
  /** Ideas the reply must convey (at least one). Checked for meaning, not wording. */
  readonly keyIdeas: readonly MeaningReference[];
  /** Target forms the level expects (optional). */
  readonly targetForms?: readonly RubricTargetForm[];
}
