// @languagebee-mode
/**
 * LanguageBee — Content & Localization Compliance Tests (P0)
 *
 * Based on: TEST_BIBLE §3 (Thumb Rules) + TEST_BIBLE §4 (Banned Word Corpus)
 * + MODULE_BIBLE §5 (Banned Language) + MODULE_BIBLE §13 (i18n)
 *
 * P0: These MUST pass before anything ships.
 * They guard children from wrong content.
 *
 * Age representatives tested (TEST_BIBLE §5 — ALL 5 Piaget bands):
 *   4  → '3-5'   Preoperational
 *   6  → '6-7'   Pre→Concrete
 *   9  → '8-10'  Concrete Operational
 *   12 → '11-13' Concrete→Formal
 *   16 → '14-18' Formal Operational
 */

import { describe, it, expect } from 'vitest';
import { isLocalizationComplete, REQUIRED_LOCALES } from '../../../../../../../packages/shared/src/types/localizedString';
import { A1_WORDS } from '../data/words/a1Words';
import { A2_WORDS } from '../data/words/a2Words';
import { getWordsByTarget } from '../data/words/index';
import { tUI, tFeedback } from '../i18n/i18n';
import type { LanguageBeeUIKey } from '../i18n/i18n';

// ── TEST_BIBLE §5 — All 5 Piaget bands ──────────────────────────────────────

/** TEST_BIBLE Rule 2 — representative age for each Piaget stage */
const PIAGET_REPRESENTATIVES = [4, 6, 9, 12, 16] as const;

/** Map representative age → ageBand string */
function ageBandFromAge(age: number): string {
  if (age <= 5)  return '3-5';
  if (age <= 7)  return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-18';
}

/** All 5 age bands — every test using bands must include ALL of these */
const ALL_AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;

// ── TEST_BIBLE §4 — Complete Banned Word Corpus ──────────────────────────────
//
// IMPORTANT DISTINCTION (TEST_BIBLE §4.2):
// - FEEDBACK_BANNED: applies ONLY to child-directed feedback (retry/success/toast)
// - ALL_TEXT_BANNED: applies to ALL user-facing text in ALL contexts
//
// Vocabulary definitions are CONTENT not FEEDBACK — the word "sorry" CAN have
// "when you've done something wrong" in its definition. That is not feedback text.

/** Banned in child-directed feedback ONLY */
const FEEDBACK_BANNED = [
  'wrong', 'incorrect', 'game over', 'failed', 'you lose',
] as const;

/** Banned in ALL user-facing text in ALL contexts */
const ALL_TEXT_BANNED = [
  // Shame language
  'game over',
  'you failed',
  'you are wrong',
  'your answer is wrong',
  // Combat language
  'boss fight', 'defeat', 'enemy', 'health bar', 'lives left', 'beat the boss',
  // Extrinsic rewards (violates Commandment #3)
  'score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #',
  // Fixed mindset praise (violates growth mindset)
  "you're so smart", "you're so clever", "you're a genius",
  // Peer comparison (violates Commandment #6)
  'better than', 'rank #1', 'top of class', 'beat your friend',
] as const;

// ── Collect all UI strings for scanning ─────────────────────────────────────

const UI_KEYS: LanguageBeeUIKey[] = [
  'appTitle', 'greeting', 'backToMenu', 'exit',
  'chooseGame', 'playNow', 'comingSoon', 'locked',
  'learnAnotherLanguage', 'addLanguageHint',
  'yourProgress', 'words', 'sessions', 'dayStreak',
  'overallProgress', 'wordsLearned', 'wordsToLevelUp', 'yourLevels', 'whenReady',
  'practiceFocus', 'adaptivePractice', 'wordsToRevisit', 'revisitWordsHint',
  'placementTitle', 'placementBody', 'placementPrompt',
  'placementKnowIt', 'placementShowMe', 'placementSkip',
  'pickLanguage', 'switchLanguage', 'pickSupportLanguage',
  'pickLanguageSubtitle', 'switchLanguageSubtitle', 'pickSupportLanguageSubtitle',
  'startLearning', 'switchAction', 'saveLanguageDefault', 'cancelAction', 'yourLanguage',
  'startFromA1', 'upToForYourAge',
  'levelUp', 'levelUpBody', 'keepGoing',
  'whatWordMeans', 'pickTheWord', 'wordClues', 'wordCluePrompt', 'whatDoesThisMean', 'howDoYouSay',
  'wordOf', 'percentComplete',
  'feedbackQR0_3to5', 'feedbackQR0_5to7', 'feedbackQR0_8plus',
  'feedbackQR3_3to5', 'feedbackQR3_5to7', 'feedbackQR3_8plus',
  'encourageThinking', 'encourageAfterFeedback',
  'correct', 'tried', 'loading',
  'nextBandLocked', 'toUnlockGet80',
  'sessionComplete', 'wordspracticed',
];

/** Collect ALL UI strings in all three required locales */
function collectAllUIText(): string[] {
  const texts: string[] = [];
  const locales = ['en', 'hi', 'es'];
  for (const key of UI_KEYS) {
    for (const locale of locales) {
      texts.push(tUI(key, locale));
    }
  }
  return texts;
}

/** Collect ONLY feedback strings (child-directed) — FEEDBACK_BANNED applies here */
function collectFeedbackText(): string[] {
  const texts: string[] = [];
  const locales = ['en', 'hi', 'es'];
  const feedbackKeys: LanguageBeeUIKey[] = [
    'feedbackQR0_3to5', 'feedbackQR0_5to7', 'feedbackQR0_8plus',
    'feedbackQR3_3to5', 'feedbackQR3_5to7', 'feedbackQR3_8plus',
    'encourageThinking', 'encourageAfterFeedback',
    'levelUp', 'levelUpBody', 'keepGoing',
    'sessionComplete',
  ];
  for (const key of feedbackKeys) {
    for (const locale of locales) {
      texts.push(tUI(key, locale));
    }
  }
  // Also add tFeedback() output for all bands and locales
  for (const age of PIAGET_REPRESENTATIVES) {
    const band = ageBandFromAge(age);
    for (const locale of locales) {
      texts.push(tFeedback(0, band, locale));
      texts.push(tFeedback(3, band, locale));
    }
  }
  return texts;
}

const ALL_WORDS = [...A1_WORDS, ...A2_WORDS];

// ─────────────────────────────────────────────────────────────────────────────
// 1. LOCALIZATION COMPLIANCE — MODULE_BIBLE §13.2
// ─────────────────────────────────────────────────────────────────────────────

describe('LocalizedString compliance (MODULE_BIBLE §13.2)', () => {
  it('every A1 word has english.definition with en + hi + es', () => {
    for (const word of A1_WORDS) {
      expect(
        isLocalizationComplete(word.english.definition),
        `Word "${word.id}" missing locale in english.definition`,
      ).toBe(true);
    }
  });

  it('every A1 word has target.definition with en + hi + es', () => {
    for (const word of A1_WORDS) {
      expect(
        isLocalizationComplete(word.target.definition),
        `Word "${word.id}" missing locale in target.definition`,
      ).toBe(true);
    }
  });

  it('every A2 word has english.definition with en + hi + es', () => {
    for (const word of A2_WORDS) {
      expect(
        isLocalizationComplete(word.english.definition),
        `Word "${word.id}" missing locale in english.definition`,
      ).toBe(true);
    }
  });

  it('all definitions have non-empty en string', () => {
    for (const word of ALL_WORDS) {
      expect(word.english.definition.en.trim().length).toBeGreaterThan(0);
      expect(word.target.definition.en.trim().length).toBeGreaterThan(0);
    }
  });

  // TEST_BIBLE Rule 6: en + hi are the P0 minimum — es is required by policy
  it('all words satisfy REQUIRED_LOCALES (en + hi + es)', () => {
    for (const word of ALL_WORDS) {
      for (const locale of REQUIRED_LOCALES) {
        const val = (word.english.definition as Record<string, string>)[locale];
        expect(val, `Word "${word.id}" english.definition missing ${locale}`).toBeTruthy();
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. tUI() COMPLETENESS — all keys, all required locales
// ─────────────────────────────────────────────────────────────────────────────

describe('tUI() localization completeness (TEST_BIBLE Rule 6)', () => {
  const requiredLocales = ['en', 'hi', 'es'];

  for (const key of UI_KEYS) {
    for (const locale of requiredLocales) {
      it(`tUI("${key}", "${locale}") is non-empty and not just the key name`, () => {
        const result = tUI(key, locale);
        expect(result.trim().length, `tUI("${key}", "${locale}") is empty`).toBeGreaterThan(0);
        expect(result, `tUI("${key}", "${locale}") fell through to key name`).not.toBe(key);
      });
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. BANNED WORD SCAN — ALL TEXT (TEST_BIBLE §4.1)
// ─────────────────────────────────────────────────────────────────────────────

describe('ALL_TEXT_BANNED scan — all UI strings (TEST_BIBLE §4.1)', () => {
  const allText = collectAllUIText();

  ALL_TEXT_BANNED.forEach(banned => {
    it(`No UI text contains "${banned}"`, () => {
      allText.forEach(text => {
        expect(
          text.toLowerCase(),
          `Found banned phrase "${banned}" in: "${text.substring(0, 60)}"`,
        ).not.toContain(banned);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. FEEDBACK_BANNED scan — feedback strings only (TEST_BIBLE §4.2)
// ─────────────────────────────────────────────────────────────────────────────

describe('FEEDBACK_BANNED scan — child-directed feedback (TEST_BIBLE §4.2)', () => {
  const feedbackText = collectFeedbackText();

  FEEDBACK_BANNED.forEach(banned => {
    it(`No feedback contains "${banned}"`, () => {
      feedbackText.forEach(text => {
        expect(
          text.toLowerCase(),
          `Found "${banned}" in feedback: "${text.substring(0, 60)}"`,
        ).not.toContain(banned);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. tFeedback() — all 5 Piaget bands, all required locales (TEST_BIBLE §5)
// ─────────────────────────────────────────────────────────────────────────────

describe('tFeedback() coverage — ALL 5 Piaget bands (TEST_BIBLE §5)', () => {
  const locales = ['en', 'hi', 'es'];

  PIAGET_REPRESENTATIVES.forEach(age => {
    const band = ageBandFromAge(age);
    describe(`Age ${age} (band "${band}")`, () => {
      locales.forEach(locale => {
        it(`qualityRank=0 (correct): non-empty, no banned words [${locale}]`, () => {
          const msg = tFeedback(0, band, locale);
          expect(msg.trim().length).toBeGreaterThan(0);
          FEEDBACK_BANNED.forEach(w => {
            expect(msg.toLowerCase()).not.toContain(w);
          });
        });

        it(`qualityRank=3 (needs practice): non-empty, no banned words [${locale}]`, () => {
          const msg = tFeedback(3, band, locale);
          expect(msg.trim().length).toBeGreaterThan(0);
          FEEDBACK_BANNED.forEach(w => {
            expect(msg.toLowerCase()).not.toContain(w);
          });
        });
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. qualityRank compliance — no isCorrect on word shapes (TEST_BIBLE Rule 4)
// ─────────────────────────────────────────────────────────────────────────────

describe('qualityRank compliance — no isCorrect on data shapes (TEST_BIBLE Rule 4)', () => {
  it('LangWord shape has no isCorrect field', () => {
    for (const word of ALL_WORDS) {
      expect(
        (word as Record<string, unknown>).isCorrect,
        `Word "${word.id}" must not have isCorrect`,
      ).toBeUndefined();
    }
  });

  it('all word IDs are unique (no duplicates)', () => {
    const ids = ALL_WORDS.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('A1 words tagged cefrLevel: A1', () => {
    A1_WORDS.forEach(w => expect(w.cefrLevel).toBe('A1'));
  });

  it('A2 words tagged cefrLevel: A2', () => {
    A2_WORDS.forEach(w => expect(w.cefrLevel).toBe('A2'));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. Language balance (EN + ES + FR + HI)
// ─────────────────────────────────────────────────────────────────────────────

describe('Language balance (EN + ES + FR + HI)', () => {
  it('A1 has entries for EN, ES, FR, and HI learning', () => {
    const langs = ['en', 'es', 'fr', 'hi'] as const;
    langs.forEach(lang => {
      const words = A1_WORDS.filter(w => w.language === lang);
      expect(words.length, `No ${lang.toUpperCase()} words in A1`).toBeGreaterThan(0);
    });
  });

  it('A1 language entries are balanced — all 4 languages within ±2 of each other', () => {
    const counts = ['en', 'es', 'fr', 'hi'].map(
      l => A1_WORDS.filter(w => w.language === l).length,
    );
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    expect(max - min, `Language entry counts unbalanced: en=${counts[0]} es=${counts[1]} fr=${counts[2]} hi=${counts[3]}`).toBeLessThanOrEqual(2);
  });

  it('A1 covers all 8 required topic clusters', () => {
    const topics = new Set(A1_WORDS.map(w => w.topic));
    const required = [
      'colours', 'numbers', 'animals', 'family',
      'greetings', 'body', 'classroom', 'food-basics',
    ];
    required.forEach(t => {
      expect(topics.has(t as never), `Missing A1 topic: "${t}"`).toBe(true);
    });
  });

  it('A1 has ≥8 words per learning language', () => {
    ['en', 'es', 'fr', 'hi'].forEach(lang => {
      expect(
        A1_WORDS.filter(w => w.language === lang).length,
        `<8 words for ${lang}`,
      ).toBeGreaterThanOrEqual(8);
    });
  });

  it('every A2 word has target.definition with en + hi + es', () => {
    for (const word of A2_WORDS) {
      expect(
        isLocalizationComplete(word.target.definition),
        `Word "${word.id}" missing locale in target.definition`,
      ).toBe(true);
    }
  });

  it('A2 words have FR locale in definition (concept4 compliance)', () => {
    // After A2 migration to concept4(), all A2 words must have fr definition
    for (const word of A2_WORDS) {
      const fr = (word.definition as Record<string, string>).fr;
      expect(fr, `A2 word "${word.id}" missing fr in definition`).toBeTruthy();
      expect(fr?.trim().length, `A2 word "${word.id}" fr definition is empty`).toBeGreaterThan(0);
    }
  });

  it('A2 has entries for all 4 languages: EN, ES, FR, HI', () => {
    const langs = ['en', 'es', 'fr', 'hi'] as const;
    langs.forEach(lang => {
      const count = A2_WORDS.filter(w => w.language === lang).length;
      expect(count, `No ${lang.toUpperCase()} words in A2`).toBeGreaterThan(0);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Age-band content limits (TEST_BIBLE §5 + MODULE_BIBLE §4)
// ─────────────────────────────────────────────────────────────────────────────

describe('Age-band content availability (all 5 bands + all 4 languages)', () => {

  const targetLanguages = ['en', 'es', 'fr', 'hi'] as const;

  ALL_AGE_BANDS.forEach(band => {
    targetLanguages.forEach(lang => {
      it(`A1 words exist for ${lang.toUpperCase()} learning in "${band}"`, () => {
        const words = getWordsByTarget(lang, 'A1', band);
        expect(words.length, `No A1 ${lang} words for band "${band}"`).toBeGreaterThan(0);
      });
    });
  });

  it('A2 words available for 5-7 band (earliest A2 band)', () => {
    const words = getWordsByTarget('en', 'A2', '6-7');
    expect(words.length).toBeGreaterThan(0);
  });

  it('A1 words NOT gated — still available for older bands (review access)', () => {
    // A1 review must always be possible regardless of age
    const words14 = getWordsByTarget('en', 'A1', '14-18');
    expect(words14.length).toBeGreaterThan(0);
  });

  it('B1 words remain available when older learners are placed at B1', () => {
    const words14 = getWordsByTarget('es', 'B1', '14-18', undefined, 5);
    expect(words14.length).toBeGreaterThan(0);
    words14.forEach(word => {
      expect(word.cefrLevel).toBe('B1');
      expect(word.language).toBe('es');
    });
  });

  it('words above the age-band CEFR ceiling stay unavailable', () => {
    expect(getWordsByTarget('en', 'C1', '11-13')).toHaveLength(0);
  });

  it('concept4() entries have the shared translations map for all 4 languages', () => {
    // A1 and A2 entries both come from concept4() — both must have translations
    const allConcept4Words = [...A1_WORDS, ...A2_WORDS];
    for (const word of allConcept4Words) {
      expect(word.translations, `${word.id} missing translations map`).toBeDefined();
      expect(word.translations?.en, `${word.id} missing translations.en`).toBeDefined();
    }
  });

  it('concept4() definitions have fr locale for A1 words', () => {
    for (const word of A1_WORDS) {
      const fr = (word.definition as Record<string, string>).fr;
      expect(fr, `A1 word "${word.id}" missing fr in definition`).toBeTruthy();
      expect(fr?.trim().length, `A1 word "${word.id}" fr definition is empty`).toBeGreaterThan(0);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. SET INTEGRITY — setId uniqueness, no cross-set ID collisions
// ─────────────────────────────────────────────────────────────────────────────

describe('Set integrity — setId partitioning (supports A1-set1/A2-set1 expansion)', () => {
  const ALL_WORDS_COMBINED = [...A1_WORDS, ...A2_WORDS];

  it('all A2 words have setId = "a2-set1"', () => {
    for (const word of A2_WORDS) {
      expect(word.setId, `A2 word "${word.id}" missing setId`).toBe('a2-set1');
    }
  });

  it('A1 words do NOT have setId (default/first set convention)', () => {
    for (const word of A1_WORDS) {
      expect(word.setId, `A1 word "${word.id}" should not have setId`).toBeUndefined();
    }
  });

  it('all word IDs are globally unique across A1 + A2', () => {
    const ids = ALL_WORDS_COMBINED.map(w => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('getWordsByTarget() with setId="a2-set1" returns only A2 set1 words', () => {
    const words = getWordsByTarget('en', 'A2', '6-7', undefined, undefined, 'a2-set1');
    expect(words.length).toBeGreaterThan(0);
    words.forEach(w => {
      expect(w.setId).toBe('a2-set1');
      expect(w.cefrLevel).toBe('A2');
      expect(w.language).toBe('en');
    });
  });

  it('A2 has 8 topics with entries for all 4 languages', () => {
    const a2Topics = new Set(A2_WORDS.map(w => w.topic));
    const required = ['feelings', 'weather', 'clothes', 'food-extended', 'school', 'home', 'routines', 'sports'];
    required.forEach(topic => {
      expect(a2Topics.has(topic as never), `Missing A2 topic: "${topic}"`).toBe(true);
    });
  });

  it('A2 language entries are balanced — all 4 languages within ±2 of each other', () => {
    const counts = ['en', 'es', 'fr', 'hi'].map(
      l => A2_WORDS.filter(w => w.language === l).length,
    );
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    expect(max - min, `A2 language counts unbalanced: en=${counts[0]} es=${counts[1]} fr=${counts[2]} hi=${counts[3]}`).toBeLessThanOrEqual(2);
  });
});

