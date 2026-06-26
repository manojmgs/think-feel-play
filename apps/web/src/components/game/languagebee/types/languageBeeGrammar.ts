// @languagebee-mode
/**
 * LanguageBee — Grammar content contract.
 *
 * Grammar is TARGET-FIRST: a grammar concept is specific to the language being
 * learned (Spanish pronouns ≠ French pronouns). The support language only
 * supplies the localized explanation/prompt strings, NEVER the rule itself.
 *
 * Each concept therefore carries:
 *   - one TARGET payload (examples + practice answers in the target language)
 *   - inline support strings (title/explanation/prompt) via LocalizedString
 *     (en/es/fr/de/hi), exactly like concept4() does for words.
 *
 * Extra sets and teacher/parent overrides are NOT modelled here — they are
 * handled by the existing Set layer (data/sets + SetRegistry). A concept may be
 * tagged with `setId` so the set layer can group it.
 *
 * @see data/words/a1/helpers.ts — concept4() (the words equivalent)
 * @see data/sets/index.ts — generateCustomWordSets() (override mechanism to reuse)
 */
import type { TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/** CEFR levels grammar covers — widens the shared union with C2 (grammar-only). */
export type GrammarCEFR = CEFRLevel | 'C2';

/**
 * Shame-free mistake taxonomy for a practice distractor.
 * Drives qualityRank feedback — never "wrong"/"incorrect".
 */
export type GrammarMistakeType =
  | 'recall'
  | 'meaning'
  | 'pronunciation'
  | 'word-order'
  | 'gender-article'
  | 'false-friend'
  | 'comprehension';

/** A worked example sentence in the target language. */
export interface GrammarExample {
  /** Stable id, e.g. "ex-1". */
  readonly id: string;
  /** The example sentence in the target language. */
  readonly target: string;
}

/** A single practice item: one prompt, one target answer, up to 3 distractors. */
export interface GrammarPracticeItem {
  /** Stable id, e.g. "pronouns-1" — must match across support overlays. */
  readonly id: string;
  /** Support-localized prompt shown to the child. */
  readonly prompt: LocalizedString;
  /**
   * Optional support-localized gloss of the target sentence, with the blank
   * kept as `____` so the answer is never revealed. Aids comprehension for
   * `meaning` items and non-English L1 learners. Renderer support is deferred.
   */
  readonly gloss?: LocalizedString;
  /** Correct answer in the target language. */
  readonly answer: string;
  /** Up to 3 distractors (≤4 options total) in the target language. */
  readonly distractors: readonly string[];
  /** Why each distractor is tempting — shapes scaffolding, never shaming. */
  readonly mistakeType: GrammarMistakeType;
}

/**
 * One grammar teaching unit for a single target language + CEFR level + topic.
 * Support languages live inline via LocalizedString (title/explanation/prompt).
 */
export interface GrammarConcept {
  readonly schemaVersion: 1;
  /** e.g. "grammar-es-a1-pronouns". */
  readonly conceptId: string;
  /** Kebab-case topic, e.g. "pronouns". */
  readonly topic: string;
  readonly cefr: GrammarCEFR;
  readonly targetLanguage: TargetLanguage;
  /** Age bands that may see this concept, e.g. ["8-10","11-13","14-18"]. */
  readonly ageBands: readonly string[];
  /** Support-localized topic title. */
  readonly title: LocalizedString;
  /** Support-localized short explanation. */
  readonly explanation: LocalizedString;
  readonly examples: readonly GrammarExample[];
  readonly practice: readonly GrammarPracticeItem[];
  /** Optional set tag — lets the Set layer group concepts into extra sets. */
  readonly setId?: string;
}
