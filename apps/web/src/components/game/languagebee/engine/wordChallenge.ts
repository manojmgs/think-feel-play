// @languagebee-mode
/**
 * LanguageBee — Word Challenge engine (the `mixed-practice` world, "Word
 * Challenge" ⚡, Challenge Peak region).
 *
 * Pedagogy: *interleaving* (Bjork). Instead of drilling one format, a Word
 * Challenge session rotates the same word set through the formats the child has
 * already unlocked — Recognition (flashcard), Recall (meaning→word) and, from
 * A2, Usage (sentence cloze). Interleaved retrieval is harder in the moment but
 * builds durable, flexible mastery (MODULE_BIBLE §12).
 *
 * STRICTLY pure: no React, no storage, no `Math.random`. Word selection and the
 * cloze/distractor data are *injected* so the engine is fully deterministic for
 * a given `seed` (testable; mirrors `livingProgress`/`bloom` injection style).
 * Display strings stay in the UI layer (§13.4) — this returns structured items.
 */
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { BloomLevel } from '@pequemente/shared/types/bloom';
import type { LangWord } from '../types/languageBeeLanguage';
import { bloomForGameType } from './bloom';

/** The built sub-formats a Word Challenge can interleave. */
export type WordChallengeFormat = 'flashcard' | 'meaning-to-word' | 'sentence-to-word';

/** One interleaved question: a word framed through a specific format. */
export interface WordChallengeItem {
  readonly id: string;
  readonly format: WordChallengeFormat;
  readonly word: LangWord;
  /** Target-language words to choose from (correct answer included), shuffled. */
  readonly choices: readonly string[];
  /** The target-language word that is correct. */
  readonly correctAnswer: string;
  readonly bloomLevel?: BloomLevel;
}

export interface WordChallengeInput {
  /** Pre-selected session words (selection is the caller's concern). */
  readonly words: readonly LangWord[];
  /** Same-concept distractors for a word (caller injects the data source). */
  readonly distractorsFor: (word: LangWord, count: number) => readonly LangWord[];
  /** True when a word can be framed as a usage (cloze) question for this run. */
  readonly hasUsageSentence: (word: LangWord) => boolean;
  readonly cefrLevel: CEFRLevel;
  readonly choiceCount: number;
  /** Deterministic shuffle seed (e.g. session start time). */
  readonly seed: number;
}

/**
 * Formats unlocked at each CEFR level (Strategy data — OCP). Usage (cloze)
 * appears only from A2, matching the Sentence-to-Word world's CEFR floor.
 */
export const WORD_CHALLENGE_FORMATS_BY_CEFR: Record<CEFRLevel, readonly WordChallengeFormat[]> = {
  A1: ['flashcard', 'meaning-to-word'],
  A2: ['flashcard', 'meaning-to-word', 'sentence-to-word'],
  B1: ['flashcard', 'meaning-to-word', 'sentence-to-word'],
  B2: ['flashcard', 'meaning-to-word', 'sentence-to-word'],
  C1: ['flashcard', 'meaning-to-word', 'sentence-to-word'],
  C2: ['flashcard', 'meaning-to-word', 'sentence-to-word'],
};

/**
 * Choices on screen per band — the working-memory ceiling (MODULE_BIBLE §17).
 * Word Challenge is age-gated to 8+, but lower bands are defined for safety.
 */
export const WORD_CHALLENGE_CHOICES_BY_BAND: Record<AgeBand, number> = {
  '3-5': 3,
  '6-7': 3,
  '8-10': 4,
  '11-13': 4,
  '14-18': 4,
};

/** Deterministic PRNG (mulberry32) — pure, seedable, no global state. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pure Fisher–Yates shuffle driven by an injected RNG. */
function seededShuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Downgrade Usage → Recall when a word can't be framed as a cloze this run. */
function resolveFormat(
  candidate: WordChallengeFormat,
  word: LangWord,
  hasUsageSentence: (word: LangWord) => boolean,
): WordChallengeFormat {
  if (candidate === 'sentence-to-word' && !hasUsageSentence(word)) return 'meaning-to-word';
  return candidate;
}

/** Build one interleaved item for a word at position `idx`. */
function buildItem(
  word: LangWord,
  idx: number,
  formats: readonly WordChallengeFormat[],
  input: WordChallengeInput,
  rng: () => number,
): WordChallengeItem {
  const format = resolveFormat(formats[idx % formats.length], word, input.hasUsageSentence);
  const distractors = input
    .distractorsFor(word, Math.max(1, input.choiceCount - 1))
    .map(w => w.target.word);
  const choices = seededShuffle([word.target.word, ...distractors], rng);
  return {
    id: `wc-${format}-${word.id}-${idx}`,
    format,
    word,
    choices,
    correctAnswer: word.target.word,
    bloomLevel: bloomForGameType(format),
  };
}

/**
 * Compose an interleaved Word Challenge from pre-selected words. Formats are
 * assigned round-robin across the words (so adjacent questions vary), bounded by
 * the CEFR-unlocked set, with Usage gracefully downgraded when unavailable.
 */
export function composeWordChallenge(input: WordChallengeInput): readonly WordChallengeItem[] {
  const rng = mulberry32(input.seed);
  const formats =
    WORD_CHALLENGE_FORMATS_BY_CEFR[input.cefrLevel] ?? WORD_CHALLENGE_FORMATS_BY_CEFR.A1;
  return input.words.map((word, idx) => buildItem(word, idx, formats, input, rng));
}
