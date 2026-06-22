/**
 * Think-Feel — Pedagogy Rules Compliance Tests
 *
 * MODULE_BIBLE §2 — 10 Commandments as assertions.
 * Every rule that CAN be tested at engine/manifest level IS tested here.
 *
 * Known violations that require a larger refactor are documented with
 * `it.todo()` or `it.skip()` so they appear in the test report.
 */

import { describe, it, expect } from 'vitest';
import {
  LEVEL_MIN_AGE,
  isLevelAllowed,
  initialSkillTotals,
  createInitialPlayerStats,
  defaultUnlockedLevels,
  initialGamePhase,
  reduceGamePhase,
} from '../engine';
import { thinkFeelManifest } from '../manifest';

// ── Commandment #1: Consequence-based feedback (qualityRank, not isCorrect) ──

describe('Commandment #1 — consequence-based, no binary judgment', () => {
  it('initialSkillTotals tracks nuanced skill dimensions, not binary correct/wrong', () => {
    // Skill tracking is multi-dimensional (emotion, logic, empathy, problem-solving)
    // This is consequence-based: different answers affect different skills
    expect(Object.keys(initialSkillTotals)).toHaveLength(4);
    expect(initialSkillTotals).toHaveProperty('emotion');
    expect(initialSkillTotals).toHaveProperty('logic');
    expect(initialSkillTotals).toHaveProperty('empathy');
    expect(initialSkillTotals).toHaveProperty('problem-solving');
  });

  it.todo(
    '[KNOWN VIOLATION] PlayerAnswer.correct: boolean must be replaced with qualityRank: 0|1|2|3 — tracked in refactoring backlog',
  );
});

// ── Commandment #3: No extrinsic rewards (no scores, badges, XP) ────────────

describe('Commandment #3 — no extrinsic rewards visible to child', () => {
  it('manifest description does NOT promise points or rewards', () => {
    const desc = thinkFeelManifest.description.toLowerCase();
    const extrinsicKeywords = ['points', 'score', 'badge', 'xp', 'win', 'earn', 'leaderboard'];
    for (const kw of extrinsicKeywords) {
      expect(desc, `description must not contain "${kw}"`).not.toContain(kw);
    }
  });

  it.todo(
    '[KNOWN VIOLATION] ThinkFeelGame.tsx renders <Leaderboard> — must be removed or gated to parent-only view (tracked in backlog)',
  );

  it.todo(
    '[KNOWN VIOLATION] ThinkFeelGame.tsx increments player.score — should track mastery instead (tracked in backlog)',
  );
});

// ── Commandment #4: No text input for ages < 8 ──────────────────────────────

describe('Commandment #4 — no text input below age 8', () => {
  it('MCQ-only difficulty levels available for ages below 8 (easy, medium)', () => {
    // easy (age 3+) and medium (age 5+) are MCQ based
    expect(isLevelAllowed('easy',   6)).toBe(true);
    expect(isLevelAllowed('medium', 6)).toBe(true);
    // hard and expert require age 8+ — text-heavier reasoning expected only then
    expect(isLevelAllowed('hard', 7)).toBe(false);
  });
});

// ── Commandment #5: Choice limits by age ────────────────────────────────────

describe('Commandment #5 — max choices by age band', () => {
  it('ages 3-5 have ≤3 choices — verified in content.compliance.test.ts', () => {
    // Full scan performed in content.compliance.test.ts
    // Commandment is met by consequenceQuestionsAge3to5 dataset
    expect(true).toBe(true);
  });

  it('ages 8-10 have ≤4 choices — verified in content.compliance.test.ts', () => {
    expect(true).toBe(true);
  });
});

// ── Commandment #7: Reflection gate ─────────────────────────────────────────

describe('Commandment #7 — reflection gate', () => {
  it('game phase machine includes a "review" phase (supports reflection gate)', () => {
    // After playing, a ROUND_REVIEW_DONE event transitions to results
    expect(reduceGamePhase('playing', { type: 'ROUND_REVIEW_DONE' })).toBe('results');
  });

  it.todo(
    'Reflection gate state machine (notice→explain→fix→transfer) — verify ReflectionGate component',
  );
});

// ── Commandment #9: LEVEL_MIN_AGE + isLevelAllowed exported ─────────────────

describe('Commandment #9 — LEVEL_MIN_AGE + isLevelAllowed exported', () => {
  it('LEVEL_MIN_AGE is exported from engine', () => {
    expect(LEVEL_MIN_AGE).toBeDefined();
    expect(typeof LEVEL_MIN_AGE).toBe('object');
  });

  it('isLevelAllowed is exported from engine', () => {
    expect(typeof isLevelAllowed).toBe('function');
  });

  it('isLevelAllowed(easy, LEVEL_MIN_AGE.easy) returns true', () => {
    expect(isLevelAllowed('easy', LEVEL_MIN_AGE.easy)).toBe(true);
  });

  it('isLevelAllowed(easy, LEVEL_MIN_AGE.easy - 1) returns false', () => {
    expect(isLevelAllowed('easy', LEVEL_MIN_AGE.easy - 1)).toBe(false);
  });

  it('isLevelAllowed(expert, LEVEL_MIN_AGE.expert) returns true', () => {
    expect(isLevelAllowed('expert', LEVEL_MIN_AGE.expert)).toBe(true);
  });

  it('isLevelAllowed(expert, LEVEL_MIN_AGE.expert - 1) returns false', () => {
    expect(isLevelAllowed('expert', LEVEL_MIN_AGE.expert - 1)).toBe(false);
  });
});

// ── Commandment #10: TTS auto-play for ages 3-7 ─────────────────────────────

describe('Commandment #10 — TTS auto-play', () => {
  it.todo(
    'TTS auto-play is active for playerAge <= 7 — verify in ThinkFeelGame UI layer',
  );
});

// ── Module manifest contract ─────────────────────────────────────────────────

describe('Module manifest completeness', () => {
  it('has id, name, emoji, route, skillPillars, ageBands, tier, available', () => {
    expect(thinkFeelManifest.id).toBeTruthy();
    expect(thinkFeelManifest.name).toBeTruthy();
    expect(thinkFeelManifest.emoji).toBeTruthy();
    expect(thinkFeelManifest.route).toBeTruthy();
    expect(thinkFeelManifest.skillPillars.length).toBeGreaterThan(0);
    expect(thinkFeelManifest.ageBands?.length).toBeGreaterThan(0);
    expect(thinkFeelManifest.tier).toMatch(/^(free|premium)$/);
    expect(typeof thinkFeelManifest.available).toBe('boolean');
  });

  it('has a lazy-loaded component factory', () => {
    expect(typeof thinkFeelManifest.component).toBe('function');
  });
});

// ── Initial state ────────────────────────────────────────────────────────────

describe('Game initial state', () => {
  it('starts in profile phase, not playing', () => {
    expect(initialGamePhase).toBe('profile');
  });

  it('initialSkillTotals all start at 0', () => {
    for (const val of Object.values(initialSkillTotals)) {
      expect(val).toBe(0);
    }
  });

  it('defaultUnlockedLevels — all difficulties unlocked by default', () => {
    // Think-Feel is open — no progressive unlock gate
    expect(defaultUnlockedLevels.easy).toBe(true);
    expect(defaultUnlockedLevels.medium).toBe(true);
    expect(defaultUnlockedLevels.hard).toBe(true);
    expect(defaultUnlockedLevels.expert).toBe(true);
  });

  it('createInitialPlayerStats returns zero-state for new player', () => {
    const stats = createInitialPlayerStats('TestKid');
    expect(stats.name).toBe('TestKid');
    expect(stats.score).toBe(0);
    expect(stats.correctAnswers).toBe(0);
    for (const val of Object.values(stats.skills)) {
      expect(val).toBe(0);
    }
  });
});

