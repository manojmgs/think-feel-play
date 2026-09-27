// packages/shared/src/ports/IMeaningCheckPort.ts
// Port: meaning equivalence — does a child's free reply convey the expected meaning?
// Concrete checkers: lexical (rule-based, LanguageBee engine); future on-device
// sentence-embedding adapter. Never a cloud AI call (copilot-instructions §2).

/** Authored reference for one expected meaning (all accepted regional variants included). */
export interface MeaningReference {
  /** Accepted wordings of the expected meaning. */
  readonly accepted: readonly string[];
  /** Groups of interchangeable single words, e.g. ['coche', 'carro', 'auto']. */
  readonly synonyms?: readonly (readonly string[])[];
  /** Words whose presence flips the meaning (e.g. a negation) — any hit means no match. */
  readonly mustNotContain?: readonly string[];
}

export interface MeaningCheckResult {
  readonly matches: boolean;
  /** Best similarity across accepted wordings, 0–1. */
  readonly similarity: number;
  /** Index of the best-matching accepted wording, or null when nothing matched. */
  readonly matchedIndex: number | null;
}

export interface IMeaningCheckPort {
  check(response: string, reference: MeaningReference, lang: string): Promise<MeaningCheckResult>;
}
