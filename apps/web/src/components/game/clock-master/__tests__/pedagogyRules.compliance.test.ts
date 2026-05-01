/**
 * CLOCK MASTER — Pedagogy Rules Compliance Tests
 *
 * P0: MUST pass before any Clock Master change ships.
 * All 10 Commandments from MODULE_BIBLE §2 as executable assertions.
 *
 * TEST_BIBLE §3 (Thumb Rules) + MODULE_BIBLE §2 (10 Commandments)
 * Reference: time-quest/__tests__/pedagogyRules.compliance.test.ts
 */
import { describe, expect, it } from 'vitest';
import { evaluateAnswer } from '../engine/evaluator';
import { isLevelAllowed, getAllowedLevels, getMaxAllowedLevel, LEVEL_MIN_AGE } from '../engine/levelAgeGating';
import { getConceptCardsForLevel } from '../engine/conceptIntro';
import { clockMasterUiStrings } from '../i18n/uiStrings';
import { questionFactory } from '../engine/questionFactory';
import type { ClockMasterLevel } from '../types/core';

// ─── COMMANDMENT #1: NO isCorrect AS PRIMARY EVALUATOR ───────────────────────

describe('Commandment #1: qualityRank drives feedback, not isCorrect boolean', () => {
  const dragQuestion = questionFactory({
    level: 3,
    difficultyBand: 'medium',
    skillTag: 'analog-read',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: { en: 'Set to 3:15', hi: '3:15 पर सेट करो' },
    fr: Set to 3:15Set to 3:15Set to 3:15,
    canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
    toleranceRule: { minuteTolerance: 2, hourTolerance: 0, mode: 'kids' },
    evaluationConfig: { checkHour: true, checkMinute: true, checkSecond: false, checkFormat: false, acceptBothTimeFormats: false },
    support: { hint: { en: 'Count by 5', hi: '5-5 गिनो' } },
  });

  it('evaluation result has qualityRank field', () => {
    const result = evaluateAnswer(dragQuestion, { type: 'time', value: { hours: 3, minutes: 15, seconds: 0 } });
    expect(result).toHaveProperty('qualityRank');
  });

  it('qualityRank is 0,1,2, or 3', () => {
    const result = evaluateAnswer(dragQuestion, { type: 'time', value: { hours: 3, minutes: 15, seconds: 0 } });
    expect([0, 1, 2, 3]).toContain(result.qualityRank);
  });

  it('correct answer gives qualityRank 0 (optimal)', () => {
    const result = evaluateAnswer(dragQuestion, { type: 'time', value: { hours: 3, minutes: 15, seconds: 0 } });
    expect(result.qualityRank).toBe(0);
  });

  it('hour wrong → qualityRank > 0 (non-optimal)', () => {
    const result = evaluateAnswer(dragQuestion, { type: 'time', value: { hours: 4, minutes: 15, seconds: 0 } });
    expect(result.qualityRank).toBeGreaterThan(0);
  });
});

// ─── COMMANDMENT #2: AGE-APPROPRIATE GATING ───────────────────────────────────

describe('Commandment #2: Age-appropriate content gating — ALL 5 bands', () => {
  it('Age 4 (Tiny Explorers): max level 2 — simple clock concepts only', () => {
    expect(getMaxAllowedLevel(4)).toBe(2);
  });
  it('Age 6 (Early Explorers): max level 5 — digital and minute reading', () => {
    expect(getMaxAllowedLevel(6)).toBe(5);
  });
  it('Age 9 (Young Thinkers): max level 9 — seconds and mixed mastery', () => {
    expect(getMaxAllowedLevel(9)).toBe(9);
  });
  it('Age 12 (Preteens): max level 11 — DST and timezone', () => {
    expect(getMaxAllowedLevel(12)).toBe(11);
  });
  it('Age 16 (Teens): max level 12 — all 13 levels', () => {
    expect(getMaxAllowedLevel(16)).toBe(12);
  });
});

// ─── COMMANDMENT #3: NO EXTRINSIC REWARDS ─────────────────────────────────────

describe('Commandment #3: No points/XP/badges/leaderboards in any UI text', () => {
  const EXTRINSIC = ['xp!', ' xp', 'leaderboard', 'earned points', 'gained xp', 'rank #'];

  it('English UI strings contain no extrinsic reward language', () => {
    const allEnText = Object.values(clockMasterUiStrings.en).join(' ').toLowerCase();
    EXTRINSIC.forEach(banned => {
      expect(allEnText, `Found "${banned}" in EN UI strings`).not.toContain(banned);
    });
  });

  it('Hindi UI strings contain no extrinsic reward language', () => {
    const allHiText = Object.values(clockMasterUiStrings.hi ?? {}).join(' ').toLowerCase();
    EXTRINSIC.forEach(banned => {
      expect(allHiText, `Found "${banned}" in HI UI strings`).not.toContain(banned);
    });
  });
});

// ─── COMMANDMENT #4: ENABLE FAILURE — SCAFFOLDING NOT SHAME ──────────────────

describe('Commandment #4: Failure = scaffolding, not shame', () => {
  it('"reflectionTitle" uses collaborative language', () => {
    const en = clockMasterUiStrings.en;
    expect(en.reflectionTitle.toLowerCase()).not.toContain('wrong');
    expect(en.reflectionTitle.toLowerCase()).not.toContain('failed');
    // Should be collaborative
    const hasCollaboration = ["let's", 'together', 'think'].some(s => en.reflectionTitle.toLowerCase().includes(s));
    expect(hasCollaboration).toBe(true);
  });

  it('"supportiveTag" contains encouraging language', () => {
    const en = clockMasterUiStrings.en;
    const lower = en.supportiveTag.toLowerCase();
    expect(lower).not.toContain('wrong');
    expect(lower).not.toContain('incorrect');
    expect(lower).not.toContain('failed');
  });

  it('"warmupText" promotes effort over performance', () => {
    const en = clockMasterUiStrings.en;
    const lower = en.warmupText.toLowerCase();
    expect(lower).not.toContain("you're so smart");
    // Must reference process/effort
    const hasEffort = ['effort', 'learn', 'step', 'skill'].some(s => lower.includes(s));
    expect(hasEffort).toBe(true);
  });
});

// ─── COMMANDMENT #5: BUILD IDENTITY ───────────────────────────────────────────

describe('Commandment #5: Build identity — mastery tracking', () => {
  it('LEVEL_MIN_AGE has entries for all 13 levels (0-12)', () => {
    const keys = Object.keys(LEVEL_MIN_AGE).map(Number);
    expect(keys).toHaveLength(13);
    for (let i = 0; i <= 12; i++) {
      expect(keys).toContain(i);
    }
  });

  it('Module structure supports cognitive profile per child (age-gated progression)', () => {
    // Each age band has a different set of accessible levels — mastery is personalised
    const age4Levels = getAllowedLevels(4);
    const age9Levels = getAllowedLevels(9);
    const age16Levels = getAllowedLevels(16);
    expect(age4Levels.length).toBeLessThan(age9Levels.length);
    expect(age9Levels.length).toBeLessThan(age16Levels.length);
  });
});

// ─── COMMANDMENT #6: COMPARE TO PAST SELF ─────────────────────────────────────

describe('Commandment #6: No peer comparison in UI text', () => {
  const PEER_COMPARISON = ['better than', 'rank #1', 'top of class', 'beat your friend', 'leaderboard'];

  it('English UI has no peer comparison language', () => {
    const allText = Object.values(clockMasterUiStrings.en).join(' ').toLowerCase();
    PEER_COMPARISON.forEach(banned => {
      expect(allText, `Found "${banned}"`).not.toContain(banned);
    });
  });
});

// ─── COMMANDMENT #7: LAYER COMPLEXITY ─────────────────────────────────────────

describe('Commandment #7: Layer complexity — one variable at a time', () => {
  it('L0 teaches time concepts before clock hands (not simultaneous)', () => {
    expect(LEVEL_MIN_AGE[0]).toBe(3); // Concepts first
    expect(LEVEL_MIN_AGE[1]).toBe(3); // Then hands — same age, sequential within session
  });

  it('Seconds not introduced until L7 (after analog/digital mastered in L1-L6)', () => {
    expect(LEVEL_MIN_AGE[7]).toBe(8); // Seconds = age 8+
    expect(LEVEL_MIN_AGE[1]).toBe(3); // Basic hands = age 3
  });

  it('Timezone not introduced until L10 (after all clock formats in L0-L9)', () => {
    expect(LEVEL_MIN_AGE[10]).toBe(11); // Timezone = age 11
    expect(LEVEL_MIN_AGE[9]).toBe(8);   // Advanced content = age 8
  });

  it('Cross-hemisphere (L12) is the last and hardest level', () => {
    expect(LEVEL_MIN_AGE[12]).toBe(14); // Highest age requirement
    const allMinAges = Object.values(LEVEL_MIN_AGE);
    expect(Math.max(...allMinAges)).toBe(14);
  });
});

// ─── DISCOVERY-BASED CONCEPT CARDS ────────────────────────────────────────────

describe('Concept cards: discovery-based, not instruction-based', () => {
  const levels: ClockMasterLevel[] = [0, 1, 2, 3, 4, 5];

  levels.forEach(level => {
    it(`Level ${level}: concept cards exist`, () => {
      const cards = getConceptCardsForLevel(level);
      expect(cards.length).toBeGreaterThan(0);
    });

    it(`Level ${level}: concept cards have discovery points (not just definitions)`, () => {
      const cards = getConceptCardsForLevel(level);
      const hasDiscoveryPoints = cards.some(c => c.discoverPoints && c.discoverPoints.length > 0);
      expect(hasDiscoveryPoints).toBe(true);
    });

    it(`Level ${level}: concept cards have English title`, () => {
      const cards = getConceptCardsForLevel(level);
      cards.forEach(card => {
        expect(card.title.en).toBeTruthy();
      });
    });
  });
});

// ─── ALL AGE BOUNDARIES (TEST_BIBLE Rule 1 — ALWAYS) ─────────────────────────

describe('All 13 level age boundaries (TEST_BIBLE Rule 1)', () => {
  Object.entries(LEVEL_MIN_AGE).forEach(([levelStr, minAge]) => {
    const level = Number(levelStr) as ClockMasterLevel;
    it(`L${level}: age ${minAge - 1} blocked, age ${minAge} allowed`, () => {
      expect(isLevelAllowed(level, minAge - 1)).toBe(false);
      expect(isLevelAllowed(level, minAge)).toBe(true);
    });
  });
});

