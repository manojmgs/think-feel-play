// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  composeWordChallenge,
  WORD_CHALLENGE_FORMATS_BY_CEFR,
  WORD_CHALLENGE_CHOICES_BY_BAND,
  type WordChallengeInput,
} from '../engine/wordChallenge';
import type { LangWord } from '../types/languageBeeLanguage';

/** Minimal LangWord factory — only the fields the engine reads. */
function word(id: string, term: string): LangWord {
  return {
    id,
    language: 'es',
    cefrLevel: 'A2',
    ageBands: ['8-10'],
    topic: 'feelings',
    definition: { en: `def ${id}`, es: `def ${id}`, hi: `def ${id}`, fr: `def ${id}` },
    translations: { es: { word: term, audioKey: id } },
    target: {
      word: term,
      definition: { en: `def ${id}`, es: `def ${id}`, hi: `def ${id}`, fr: `def ${id}` },
      audioKey: id,
      exampleSentence: { en: `I feel ${term}.`, es: `Siento ${term}.`, hi: '', fr: '' },
    },
    english: { word: id, definition: { en: `def ${id}` }, audioKey: id },
  } as unknown as LangWord;
}

const WORDS: LangWord[] = [
  word('w1', 'feliz'),
  word('w2', 'triste'),
  word('w3', 'enojado'),
  word('w4', 'cansado'),
  word('w5', 'sorprendido'),
  word('w6', 'asustado'),
];

function baseInput(overrides: Partial<WordChallengeInput> = {}): WordChallengeInput {
  return {
    words: WORDS,
    distractorsFor: (target, count) =>
      WORDS.filter(w => w.id !== target.id).slice(0, count),
    hasUsageSentence: () => true,
    cefrLevel: 'A2',
    choiceCount: 4,
    seed: 42,
    ...overrides,
  };
}

describe('composeWordChallenge — shape', () => {
  it('produces one item per input word, preserving order', () => {
    const items = composeWordChallenge(baseInput());
    expect(items).toHaveLength(WORDS.length);
    expect(items.map(i => i.word.id)).toEqual(WORDS.map(w => w.id));
  });

  it('always includes the correct answer among the choices', () => {
    for (const item of composeWordChallenge(baseInput())) {
      expect(item.choices).toContain(item.correctAnswer);
      expect(item.correctAnswer).toBe(item.word.target.word);
    }
  });

  it('respects the requested choice count', () => {
    for (const item of composeWordChallenge(baseInput({ choiceCount: 4 }))) {
      expect(item.choices.length).toBeLessThanOrEqual(4);
      expect(item.choices.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('composeWordChallenge — interleaving & gating', () => {
  it('only uses formats unlocked at the CEFR level', () => {
    const allowed = WORD_CHALLENGE_FORMATS_BY_CEFR.A1;
    const items = composeWordChallenge(baseInput({ cefrLevel: 'A1' }));
    for (const item of items) {
      expect(allowed).toContain(item.format);
    }
    // A1 never serves the usage (sentence) format.
    expect(items.some(i => i.format === 'sentence-to-word')).toBe(false);
  });

  it('interleaves more than one format across an A2 session', () => {
    const formats = new Set(composeWordChallenge(baseInput()).map(i => i.format));
    expect(formats.size).toBeGreaterThan(1);
  });

  it('downgrades usage → recall when a word has no cloze sentence', () => {
    const items = composeWordChallenge(baseInput({ hasUsageSentence: () => false }));
    expect(items.some(i => i.format === 'sentence-to-word')).toBe(false);
  });
});

describe('composeWordChallenge — determinism', () => {
  it('is deterministic for a fixed seed', () => {
    const a = composeWordChallenge(baseInput({ seed: 7 }));
    const b = composeWordChallenge(baseInput({ seed: 7 }));
    expect(b.map(i => i.choices)).toEqual(a.map(i => i.choices));
  });

  it('varies choice order for different seeds', () => {
    const a = composeWordChallenge(baseInput({ seed: 1 }));
    const b = composeWordChallenge(baseInput({ seed: 999 }));
    expect(b.map(i => i.choices)).not.toEqual(a.map(i => i.choices));
  });
});

describe('WORD_CHALLENGE_CHOICES_BY_BAND', () => {
  it('never exceeds the working-memory ceiling for any band', () => {
    for (const count of Object.values(WORD_CHALLENGE_CHOICES_BY_BAND)) {
      expect(count).toBeLessThanOrEqual(5);
      expect(count).toBeGreaterThanOrEqual(3);
    }
  });
});
