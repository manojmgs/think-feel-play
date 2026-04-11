/**
 * Generic evaluation result — the common shape every module's evaluator produces.
 *
 * Modules may extend this with module-specific fields (e.g. HoraEspanola adds
 * hourCorrect, minuteCorrect). The platform only reads the base shape.
 */
export interface EvaluationResult {
  /** Did the child get the correct answer? */
  readonly correct: boolean;

  /** Was this partially correct? (e.g. hour right but minute wrong) */
  readonly partialCorrect: boolean;

  /** Module-defined error classification (e.g. 'minute_off_by_5'). */
  readonly errorSubType?: string;

  /** Skill tag this question targeted. */
  readonly skillTag: string;

  /** Localised support message shown to the child. */
  readonly supportMessage: Readonly<Record<string, string>>;
}

