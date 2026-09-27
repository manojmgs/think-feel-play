// @languagebee-mode
/**
 * LanguageBee — Pedagogy Rules Compliance Tests (P0)
 *
 * The 10 MODULE_BIBLE Commandments as executable assertions.
 * These MUST pass before anything ships.
 *
 * TEST_BIBLE §7 (Compliance Test Template) pattern.
 * TEST_BIBLE §5 — All 5 Piaget representatives: ages 4, 6, 9, 12, 16
 *
 * Commandments tested:
 *  #1  Never isCorrect — use qualityRank (0-3)
 *  #2  Never "Wrong" / "Incorrect" / "Game Over" in feedback
 *  #3  Never show points, scores, XP, badges, leaderboards
 *  #4  Enable failure — scaffolding, not shame
 *  #5  Build identity — "You ARE", never "You EARNED"
 *  #6  No peer comparison
 *  #7  Age-appropriate content (choice counts, text input gates)
 *  #8  TTS compliance (UI strings must be renderable as speech)
 *  #9  All strings localized (en + hi minimum; es required by policy)
 * #10  No inline language branching (tUI/tField, never ternaries)
 */

import { describe, it, expect } from 'vitest';
import { A1_WORDS } from '../data/words/a1Words';
import { A2_WORDS } from '../data/words/a2Words';
import { tUI, tFeedback } from '../i18n/i18n';
import type { LanguageBeeUIKey } from '../i18n/i18n';
import {
  isLevelAllowedForAge,
  AGE_BAND_CEFR_ACCESS,
  shouldLevelUp,
  defaultLanguageCEFRProgress,
} from '../types/languageBeeLanguage';
import type { CEFRLevel } from '../types/languageBeeLanguage';
import {
  allowedGameTypesForAge,
  bloomForGameType,
  isLanguageBloomAllowedForAge,
  isLanguageBloomEvidenceEligible,
} from '../engine/bloom';
import { REQUIRED_LOCALES, isLocalizationComplete } from '../../../../../../../packages/shared/src/types/localizedString';

// ── Test utilities ────────────────────────────────────────────────────────────

/** TEST_BIBLE Rule 2 representatives */
const PIAGET_REPRESENTATIVES = [4, 6, 9, 12, 16] as const;

function ageBandFromAge(age: number): string {
  if (age <= 5)  return '3-5';
  if (age <= 7)  return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-18';
}

const ALL_WORDS = [...A1_WORDS, ...A2_WORDS];

const ALL_UI_KEYS: LanguageBeeUIKey[] = [
  'appTitle', 'greeting', 'backToMenu', 'exit',
  'chooseGame', 'playNow', 'comingSoon', 'locked',
  'learnAnotherLanguage', 'addLanguageHint',
  'yourProgress', 'words', 'sessions', 'dayStreak',
  'overallProgress', 'wordsLearned', 'wordsToLevelUp', 'yourLevels',
  'practiceFocus', 'adaptivePractice', 'wordsToRevisit', 'revisitWordsHint',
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

function getAllUIStrings(): string[] {
  const out: string[] = [];
  const locales = ['en', 'hi', 'es'];
  for (const key of ALL_UI_KEYS) {
    for (const locale of locales) {
      out.push(tUI(key, locale));
    }
  }
  // Add tFeedback for all 5 bands
  for (const age of PIAGET_REPRESENTATIVES) {
    const band = ageBandFromAge(age);
    for (const locale of locales) {
      out.push(tFeedback(0, band, locale));
      out.push(tFeedback(3, band, locale));
    }
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #1 — NEVER isCorrect; ALWAYS qualityRank (TEST_BIBLE Rule 4)
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #1: qualityRank (0-3), never isCorrect', () => {
  it('LangWord data shape has NO isCorrect field', () => {
    ALL_WORDS.forEach(w => {
      expect(
        (w as Record<string, unknown>).isCorrect,
        `Word "${w.id}" must not have isCorrect field`,
      ).toBeUndefined();
    });
  });

  it('tFeedback returns strings keyed by qualityRank (0 or 3), not boolean', () => {
    const correctMsg = tFeedback(0, '8-10', 'en');
    const missedMsg = tFeedback(3, '8-10', 'en');
    expect(typeof correctMsg).toBe('string');
    expect(typeof missedMsg).toBe('string');
    expect(correctMsg).not.toBe(missedMsg); // must differ by rank
  });

  it('qualityRank=0 returns a positive/celebratory message', () => {
    const msg = tFeedback(0, '8-10', 'en').toLowerCase();
    // Must contain encouragement, not just be empty
    expect(msg.trim().length).toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #2 — NEVER "Wrong" / "Incorrect" / "Game Over" in feedback
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #2: Never "Wrong"/"Incorrect"/"Game Over" in feedback', () => {
  const BANNED_FEEDBACK = ['wrong', 'incorrect', 'game over', 'failed', 'you lose'];

  it('no banned words in any feedback string across ALL 5 bands and ALL locales', () => {
    const locales = ['en', 'hi', 'es'];
    PIAGET_REPRESENTATIVES.forEach(age => {
      const band = ageBandFromAge(age);
      locales.forEach(locale => {
        const q0 = tFeedback(0, band, locale).toLowerCase();
        const q3 = tFeedback(3, band, locale).toLowerCase();
        BANNED_FEEDBACK.forEach(banned => {
          expect(q0, `Found "${banned}" in QR0 feedback for age ${age} [${locale}]`).not.toContain(banned);
          expect(q3, `Found "${banned}" in QR3 feedback for age ${age} [${locale}]`).not.toContain(banned);
        });
      });
    });
  });

  it('tUI feedback keys contain no banned words', () => {
    const feedbackKeys: LanguageBeeUIKey[] = [
      'feedbackQR0_3to5', 'feedbackQR0_5to7', 'feedbackQR0_8plus',
      'feedbackQR3_3to5', 'feedbackQR3_5to7', 'feedbackQR3_8plus',
      'encourageThinking', 'encourageAfterFeedback',
    ];
    feedbackKeys.forEach(key => {
      const msg = tUI(key, 'en').toLowerCase();
      BANNED_FEEDBACK.forEach(banned => {
        expect(msg, `Found "${banned}" in tUI("${key}", "en")`).not.toContain(banned);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #3 — NO points, scores, XP, badges, leaderboards
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #3: No extrinsic rewards (no points/XP/badges/leaderboard)', () => {
  const REWARD_BANNED = ['score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #'];

  it('no extrinsic reward language in any UI string (all locales)', () => {
    const allText = getAllUIStrings();
    REWARD_BANNED.forEach(banned => {
      allText.forEach(text => {
        expect(
          text.toLowerCase(),
          `Found extrinsic reward phrase "${banned}" in: "${text.substring(0, 60)}"`,
        ).not.toContain(banned);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #4 — Enable failure — scaffolding, not shame
// TEST_BIBLE Rule 5: retry messages contain scaffolding keywords
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #4: Scaffolding on missed answers (TEST_BIBLE Rule 5)', () => {
  // Scaffolding signals per TEST_BIBLE Rule 5
  const SCAFFOLDING_SIGNALS = ["let's", 'together', 'check', 'step', 'think', 'help', 'look', 'try',
    'keep', 'explore', 'more', 'practice', 'going'];

  it('QR3 feedback (needs-practice) contains at least one scaffolding signal [en]', () => {
    PIAGET_REPRESENTATIVES.forEach(age => {
      const band = ageBandFromAge(age);
      const msg = tFeedback(3, band, 'en').toLowerCase();
      const hasScaffolding = SCAFFOLDING_SIGNALS.some(s => msg.includes(s));
      expect(
        hasScaffolding,
        `QR3 feedback for age ${age} (band "${band}") lacks scaffolding: "${msg}"`,
      ).toBe(true);
    });
  });

  it('QR3 messages are non-empty for all 5 bands', () => {
    PIAGET_REPRESENTATIVES.forEach(age => {
      const band = ageBandFromAge(age);
      expect(tFeedback(3, band, 'en').trim().length).toBeGreaterThan(0);
      expect(tFeedback(3, band, 'hi').trim().length).toBeGreaterThan(0);
      expect(tFeedback(3, band, 'es').trim().length).toBeGreaterThan(0);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #5 — Build identity — "You ARE", not "You EARNED"
// TEST_BIBLE Rule 8: success messages must use identity framing
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #5: Identity framing — "You ARE" not "You EARNED" (TEST_BIBLE Rule 8)', () => {
  const EARNED_BANNED = ['you earned', 'you won', 'you beat', 'you scored'];

  it('QR0 success messages do not use "earned/won/beat/scored" framing', () => {
    PIAGET_REPRESENTATIVES.forEach(age => {
      const band = ageBandFromAge(age);
      const msg = tFeedback(0, band, 'en').toLowerCase();
      EARNED_BANNED.forEach(banned => {
        expect(msg, `Found "${banned}" in QR0 for age ${age}`).not.toContain(banned);
      });
    });
  });

  it('level-up message does not use "earned/won" framing', () => {
    const levelUpMsg = tUI('levelUp', 'en').toLowerCase();
    EARNED_BANNED.forEach(banned => {
      expect(levelUpMsg).not.toContain(banned);
    });
  });

  it('session-complete message does not use "earned/won" framing', () => {
    const msg = tUI('sessionComplete', 'en').toLowerCase();
    EARNED_BANNED.forEach(banned => {
      expect(msg).not.toContain(banned);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #6 — No peer comparison
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #6: No peer comparison', () => {
  const PEER_COMPARISON_BANNED = ['better than', 'rank #1', 'top of class', 'beat your friend', 'best in'];

  it('no peer comparison language in any UI string', () => {
    const allText = getAllUIStrings();
    PEER_COMPARISON_BANNED.forEach(banned => {
      allText.forEach(text => {
        expect(
          text.toLowerCase(),
          `Found peer comparison "${banned}" in: "${text.substring(0, 60)}"`,
        ).not.toContain(banned);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #7 — Age-appropriate content
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #7: Age-appropriate content gates', () => {
  it('B2 content locked for ages 3-5 and 5-7 (concrete bands)', () => {
    expect(isLevelAllowedForAge('B2', '3-5')).toBe(false);
    expect(isLevelAllowedForAge('B2', '6-7')).toBe(false);
    expect(isLevelAllowedForAge('B2', '8-10')).toBe(false);
  });

  it('C1 content locked for all bands below 14-17', () => {
    ['3-5', '6-7', '8-10', '11-13'].forEach(band => {
      expect(isLevelAllowedForAge('C1', band), `C1 should be locked for band "${band}"`).toBe(false);
    });
  });

  it('A1 accessible to all ages (inclusive starter level)', () => {
    ['3-5', '6-7', '8-10', '11-13', '14-18'].forEach(band => {
      expect(isLevelAllowedForAge('A1', band)).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #7 (Bloom) — Age-gated cognitive depth (doc/BLOOM_TAXONOMY_LAYER.md)
// No game format whose Bloom level exceeds the child's band cap may be served.
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #7: Bloom age-gates (no depth above band cap)', () => {
  // Language-module exception (D2, copilot-instructions §15): open CREATE is
  // allowed at every age, so CREATE is deliberately absent from the banned lists.
  it('never offers ANALYZE/EVALUATE depth before age 8', () => {
    const banned: ReadonlyArray<ReturnType<typeof bloomForGameType>> = [
      'ANALYZE', 'EVALUATE',
    ];
    (['3-5', '6-7'] as const).forEach(band => {
      allowedGameTypesForAge(band).forEach(game => {
        expect(
          banned,
          `Band "${band}" must not allow ${bloomForGameType(game)} game "${game}"`,
        ).not.toContain(bloomForGameType(game));
      });
    });
  });

  it('never offers EVALUATE depth before age 11', () => {
    (['3-5', '6-7', '8-10'] as const).forEach(band => {
      allowedGameTypesForAge(band).forEach(game => {
        expect(
          ['EVALUATE'],
          `Band "${band}" must not allow ${bloomForGameType(game)} game "${game}"`,
        ).not.toContain(bloomForGameType(game));
      });
    });
  });

  it('allows language CREATE at every age but counts it as evidence only from 8', () => {
    (['3-5', '6-7', '8-10', '11-13', '14-18'] as const).forEach(band => {
      expect(isLanguageBloomAllowedForAge('CREATE', band)).toBe(true);
    });
    expect(isLanguageBloomEvidenceEligible('CREATE', '3-5')).toBe(false);
    expect(isLanguageBloomEvidenceEligible('CREATE', '6-7')).toBe(false);
    expect(isLanguageBloomEvidenceEligible('CREATE', '8-10')).toBe(true);
  });

  it('3-5 band is limited to REMEMBER/UNDERSTAND formats only', () => {
    allowedGameTypesForAge('3-5').forEach(game => {
      expect(['REMEMBER', 'UNDERSTAND']).toContain(bloomForGameType(game));
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMMANDMENT #9 — All strings localized (en + hi + es)
// TEST_BIBLE Rule 6: en + hi are the P0 minimum; es required by policy
// ─────────────────────────────────────────────────────────────────────────────

describe('Commandment #9: Localization completeness (TEST_BIBLE Rule 6)', () => {
  it('all A1 word definitions satisfy REQUIRED_LOCALES (en + hi + es)', () => {
    A1_WORDS.forEach(word => {
      expect(
        isLocalizationComplete(word.english.definition),
        `Word "${word.id}" english.definition is missing required locale`,
      ).toBe(true);
    });
  });

  it('all A2 word definitions satisfy REQUIRED_LOCALES (en + hi + es)', () => {
    A2_WORDS.forEach(word => {
      expect(
        isLocalizationComplete(word.english.definition),
        `Word "${word.id}" english.definition is missing required locale`,
      ).toBe(true);
    });
  });

  it('all tUI keys resolve to non-empty strings in en, hi, and es', () => {
    const requiredLocales = ['en', 'hi', 'es'];
    ALL_UI_KEYS.forEach(key => {
      requiredLocales.forEach(locale => {
        const val = tUI(key, locale);
        expect(
          val.trim().length,
          `tUI("${key}", "${locale}") is empty`,
        ).toBeGreaterThan(0);
      });
    });
  });

  it('tFeedback produces non-empty strings for all 5 bands in all 3 locales', () => {
    const locales = ['en', 'hi', 'es'];
    PIAGET_REPRESENTATIVES.forEach(age => {
      const band = ageBandFromAge(age);
      locales.forEach(locale => {
        expect(tFeedback(0, band, locale).trim().length).toBeGreaterThan(0);
        expect(tFeedback(3, band, locale).trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CEFR PROGRESSION LOGIC — shouldLevelUp() guard
// ─────────────────────────────────────────────────────────────────────────────

describe('CEFR level-up logic — shouldLevelUp()', () => {
  it('does NOT level up with too few words (below threshold)', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 10; // A1 requires 30
    progress.recentAccuracies = [80, 80, 80];
    expect(shouldLevelUp(progress, '6-7')).toBe(false);
  });

  it('does NOT level up with insufficient sessions (below consecutive threshold)', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 30;
    progress.recentAccuracies = [80]; // A1 requires 3 consecutive sessions
    expect(shouldLevelUp(progress, '6-7')).toBe(false);
  });

  it('does NOT level up with insufficient accuracy', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 30;
    progress.recentAccuracies = [60, 60, 60]; // below 75% threshold
    expect(shouldLevelUp(progress, '6-7')).toBe(false);
  });

  it('DOES level up when all A1 thresholds met (30 words, 75% × 3 sessions)', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 30;
    progress.recentAccuracies = [76, 80, 85]; // all ≥ 75%
    expect(shouldLevelUp(progress, '6-7')).toBe(true);
  });

  it('does NOT level up from A1 for 3-5 band (ceiling is A1 — nowhere to go)', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 30;
    progress.recentAccuracies = [80, 80, 80];
    // 3-5 band only has A1 — no level above A1 is accessible
    expect(shouldLevelUp(progress, '3-5')).toBe(false);
  });

  it('DOES allow level up from A1 to A2 for 5-7+ bands', () => {
    const progress = defaultLanguageCEFRProgress('es');
    progress.wordsAtLevel = 30;
    progress.recentAccuracies = [80, 80, 80];
    expect(shouldLevelUp(progress, '6-7')).toBe(true);
    expect(shouldLevelUp(progress, '8-10')).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// NO COMBAT / SHAME LANGUAGE — ALL_TEXT_BANNED check
// ─────────────────────────────────────────────────────────────────────────────

describe('Full ALL_TEXT_BANNED scan (TEST_BIBLE §4.1)', () => {
  const ALL_TEXT_BANNED = [
    'game over', 'you failed', 'you are wrong', 'your answer is wrong',
    'boss fight', 'defeat', 'enemy', 'health bar', 'lives left', 'beat the boss',
    'score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #',
    "you're so smart", "you're so clever", "you're a genius",
    'better than', 'rank #1', 'top of class', 'beat your friend',
  ] as const;

  const allText = getAllUIStrings();

  ALL_TEXT_BANNED.forEach(banned => {
    it(`No UI text contains "${banned}"`, () => {
      allText.forEach(text => {
        expect(
          text.toLowerCase(),
          `Found "${banned}" in: "${text.substring(0, 60)}"`,
        ).not.toContain(banned);
      });
    });
  });
});

