/**
 * Clock Master — Level 10-12 Generator Tests
 *
 * Tests for timezone (L10), DST (L11), and global challenge (L12) generators.
 * Pure logic — no I/O, no storage, no network.
 *
 * NOTE: All three generators use DRAG_CLOCK (not MCQ) per Commandment #1.
 * Consequence-based: child drags clock hands to the correct time.
 */
import { describe, expect, it } from 'vitest';
import { generateLevel10Questions } from '../engine/generators/level10';
import { generateLevel11Questions } from '../engine/generators/level11';
import { generateLevel12Questions } from '../engine/generators/level12';
import type { ClockMasterQuestion } from '../types/core';

// ─── shared validators ───────────────────────────────────────────────────────

function assertValidQuestion(q: ClockMasterQuestion): void {
  expect(typeof q.id).toBe('string');
  expect(q.id.length).toBeGreaterThan(0);
  expect(q.localizedPrompt.en.length).toBeGreaterThan(0);
  expect(q.evaluationConfig).toBeDefined();
  expect(q.difficultyBand).toMatch(/^(easy|medium|hard)$/);
  expect(q.interactionType).toMatch(/^(MCQ|DRAG_CLOCK|MATCH|TIMELINE|INPUT)$/);
}

function assertUniqueIds(questions: ClockMasterQuestion[]): void {
  const ids = questions.map((q) => q.id);
  expect(new Set(ids).size).toBe(ids.length);
}

// ─── Level 10 — World Clock (Timezone Conversion) ───────────────────────────

describe('generateLevel10Questions', () => {
  const questions = generateLevel10Questions(8);

  it('returns requested count of questions', () => {
    expect(questions).toHaveLength(8);
  });

  it('defaults to 8 when no count specified', () => {
    expect(generateLevel10Questions()).toHaveLength(8);
  });

  it('every question has level = 10', () => {
    for (const q of questions) {
      expect(q.level).toBe(10);
    }
  });

  it('every question has skillTag = "timezone-convert"', () => {
    for (const q of questions) {
      expect(q.skillTag).toBe('timezone-convert');
    }
  });

  it('every question uses DRAG_CLOCK interaction type (Commandment #1 — consequence-based)', () => {
    for (const q of questions) {
      expect(q.interactionType).toBe('DRAG_CLOCK');
    }
  });

  it('every question has valid structure', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('all questions have unique IDs', () => {
    assertUniqueIds(questions);
  });

  it('every question has a cityId', () => {
    for (const q of questions) {
      expect(q.cityId).toBeDefined();
      expect(typeof q.cityId).toBe('string');
      expect(q.cityId!.length).toBeGreaterThan(0);
    }
  });

  it('every question has a canonicalTime', () => {
    for (const q of questions) {
      expect(q.canonicalTime).toBeDefined();
      expect(q.canonicalTime!.hours).toBeGreaterThanOrEqual(0);
      expect(q.canonicalTime!.hours).toBeLessThan(24);
    }
  });

  it('every question checks hour and minute', () => {
    for (const q of questions) {
      expect(q.evaluationConfig.checkHour).toBe(true);
      expect(q.evaluationConfig.checkMinute).toBe(true);
      expect(q.evaluationConfig.checkSecond).toBe(false);
    }
  });

  it('prompts mention UTC', () => {
    for (const q of questions) {
      expect(q.localizedPrompt.en).toContain('UTC');
    }
  });

  it('every question has a support hint', () => {
    for (const q of questions) {
      expect(q.support?.hint.en.length).toBeGreaterThan(0);
    }
  });

  it('prompts include localized text (en + es + hi)', () => {
    for (const q of questions) {
      expect(q.localizedPrompt.en.length).toBeGreaterThan(0);
      expect(q.localizedPrompt.es?.length).toBeGreaterThan(0);
      expect(q.localizedPrompt.hi?.length).toBeGreaterThan(0);
    }
  });

  it('half-hour offset cities get "hard" difficulty', () => {
    // Run a larger sample to increase chance of hitting half-hour offsets
    const bigSample = generateLevel10Questions(50);
    const hardOnes = bigSample.filter((q) => q.difficultyBand === 'hard');
    // At least some should be hard (Delhi/Mumbai have 5.5 offset)
    expect(hardOnes.length).toBeGreaterThan(0);
  });
});

// ─── Level 11 — DST Explorer ────────────────────────────────────────────────

describe('generateLevel11Questions', () => {
  const questions = generateLevel11Questions(8);

  it('returns requested count of questions', () => {
    expect(questions).toHaveLength(8);
  });

  it('defaults to 8 when no count specified', () => {
    expect(generateLevel11Questions()).toHaveLength(8);
  });

  it('every question has level = 11', () => {
    for (const q of questions) {
      expect(q.level).toBe(11);
    }
  });

  it('every question has skillTag = "dst-awareness"', () => {
    for (const q of questions) {
      expect(q.skillTag).toBe('dst-awareness');
    }
  });

  it('every question uses DRAG_CLOCK interaction type (Commandment #1 — consequence-based)', () => {
    for (const q of questions) {
      expect(q.interactionType).toBe('DRAG_CLOCK');
    }
  });

  it('every question has valid structure', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('all questions have unique IDs', () => {
    assertUniqueIds(questions);
  });

  it('every question has a cityId', () => {
    for (const q of questions) {
      expect(q.cityId).toBeDefined();
      expect(typeof q.cityId).toBe('string');
    }
  });

  it('mixes spring/fall and DST-offset question types', () => {
    const springFall = questions.filter((q) => q.id.startsWith('l11-sf'));
    const dstOffset = questions.filter((q) => q.id.startsWith('l11-dst'));
    expect(springFall.length).toBeGreaterThan(0);
    expect(dstOffset.length).toBeGreaterThan(0);
  });

  it('spring/fall questions check hour (not minute)', () => {
    const sfQ = questions.find((q) => q.id.startsWith('l11-sf'));
    expect(sfQ).toBeDefined();
    expect(sfQ?.evaluationConfig.checkHour).toBe(true);
  });

  it('DST offset questions check both hour and minute', () => {
    const dstQ = questions.find((q) => q.id.startsWith('l11-dst'));
    expect(dstQ).toBeDefined();
    expect(dstQ?.evaluationConfig.checkHour).toBe(true);
    expect(dstQ?.evaluationConfig.checkMinute).toBe(true);
  });

  it('every question has a support hint', () => {
    for (const q of questions) {
      expect(q.support?.hint.en.length).toBeGreaterThan(0);
    }
  });

  it('prompts include localized text (en + es + hi)', () => {
    for (const q of questions) {
      expect(q.localizedPrompt.en.length).toBeGreaterThan(0);
      expect(q.localizedPrompt.es?.length).toBeGreaterThan(0);
      expect(q.localizedPrompt.hi?.length).toBeGreaterThan(0);
    }
  });

  it('spring/fall questions mention "spring forward" or "fall back"', () => {
    const sfQ = questions.find((q) => q.id.startsWith('l11-sf'));
    const en = sfQ?.localizedPrompt.en.toLowerCase() ?? '';
    expect(en.includes('spring') || en.includes('fall')).toBe(true);
  });
});

// ─── Level 12 — Global Challenge ────────────────────────────────────────────

describe('generateLevel12Questions', () => {
  const questions = generateLevel12Questions(8);

  it('returns requested count of questions', () => {
    expect(questions).toHaveLength(8);
  });

  it('defaults to 8 when no count specified', () => {
    expect(generateLevel12Questions()).toHaveLength(8);
  });

  it('every question has level = 12', () => {
    for (const q of questions) {
      expect(q.level).toBe(12);
    }
  });

  it('every question has skillTag = "seasonal-predict"', () => {
    for (const q of questions) {
      expect(q.skillTag).toBe('seasonal-predict');
    }
  });

  it('every question uses DRAG_CLOCK interaction type (Commandment #1 — consequence-based)', () => {
    for (const q of questions) {
      expect(q.interactionType).toBe('DRAG_CLOCK');
    }
  });

  it('every question has valid structure', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('all questions have unique IDs', () => {
    assertUniqueIds(questions);
  });

  it('every question has difficultyBand = "hard"', () => {
    for (const q of questions) {
      expect(q.difficultyBand).toBe('hard');
    }
  });

  it('every question has a cityId', () => {
    for (const q of questions) {
      expect(q.cityId).toBeDefined();
    }
  });

  it('mixes cross-timezone and seasonal-predict question types', () => {
    const crossTz = questions.filter((q) => q.id.startsWith('l12-global'));
    const seasonal = questions.filter((q) => q.id.startsWith('l12-seasonal'));
    expect(crossTz.length).toBeGreaterThan(0);
    expect(seasonal.length).toBeGreaterThan(0);
  });

  it('cross-timezone questions mention flight', () => {
    const crossTz = questions.find((q) => q.id.startsWith('l12-global'));
    expect(crossTz?.localizedPrompt.en).toContain('flight');
  });

  it('seasonal questions mention summer or winter', () => {
    const seasonal = questions.find((q) => q.id.startsWith('l12-seasonal'));
    const en = seasonal?.localizedPrompt.en ?? '';
    expect(en.includes('summer') || en.includes('winter')).toBe(true);
  });

  it('cross-timezone questions check hour and minute', () => {
    const crossTz = questions.find((q) => q.id.startsWith('l12-global'));
    expect(crossTz?.evaluationConfig.checkHour).toBe(true);
    expect(crossTz?.evaluationConfig.checkMinute).toBe(true);
  });

  it('every question has a support hint', () => {
    for (const q of questions) {
      expect(q.support?.hint.en.length).toBeGreaterThan(0);
    }
  });

  it('canonical time hours are within valid 0-23 range', () => {
    for (const q of questions) {
      if (q.canonicalTime) {
        expect(q.canonicalTime.hours).toBeGreaterThanOrEqual(0);
        expect(q.canonicalTime.hours).toBeLessThan(24);
      }
    }
  });
});

