/**
 * Logic Detectives — Routing Integration Tests
 *
 * These tests replicate the ACTUAL user flow that was broken:
 *   User selects Logic Detectives → game shows blank screen
 *
 * Root cause (FIXED April 2026): useGameSetup called ScenarioQuestionsAPI.list({ ageBand: '8-10' })
 * but all questions use ageBand '8-12' → 0 results → blank.
 *
 * Fix: ScenarioQuestionsAPI.list now maps canonical bands to internal bands.
 *
 * Tests are structured around the ACTUAL flow, not the standalone shell.
 * TEST_BIBLE Rule 2: simulate full journeys for ages 4, 6, 9, 12, 16
 */

// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';
import { createInitialSessionState, startSession, currentQuestion } from '../ui/state/sessionState';
import { allLogicPuzzles, allLogicScenarios } from '../data/index';
import { getThemesByDifficulty, sudokuGridSizes } from '@/data/contentTemplates';
import type { DifficultyLevel } from '@/data/contentTemplates';

// ── FIXED: AgeBand mapping ─────────────────────────────────────────────────
// The API now maps canonical bands ('8-10', '11-13', '14-18') to internal
// storage bands ('8-12', '12-15') so useGameSetup gets results.
describe('REGRESSION FIX: ageBand mapping (was causing blank screen)', () => {
  it('ScenarioQuestionsAPI now returns questions for canonical ageBand "8-10" (was 0 before fix)', () => {
    // Before fix: questions use '8-12', canonical '8-10' returned 0 → blank screen
    // After fix: '8-10' maps to '8-12' internally → returns questions
    const query = ScenarioQuestionsAPI.list({ ageBand: '8-10' });
    expect(query.length).toBeGreaterThan(0);
  });

  it('ScenarioQuestionsAPI returns questions for canonical ageBand "11-13"', () => {
    const query = ScenarioQuestionsAPI.list({ ageBand: '11-13' });
    expect(query.length).toBeGreaterThan(0);
  });

  it('ScenarioQuestionsAPI returns questions for canonical ageBand "14-18"', () => {
    const query = ScenarioQuestionsAPI.list({ ageBand: '14-18' });
    expect(query.length).toBeGreaterThan(0);
  });

  it('ScenarioQuestionsAPI still works with internal ageBand "8-12" directly', () => {
    const correctQuery = ScenarioQuestionsAPI.list({ ageBand: '8-12' });
    expect(correctQuery.length).toBeGreaterThan(0);
  });

  it('ScenarioQuestionsAPI still works with internal ageBand "12-15" directly', () => {
    const correctQuery = ScenarioQuestionsAPI.list({ ageBand: '12-15' });
    expect(correctQuery.length).toBeGreaterThan(0);
  });

  it('difficulty "expert" falls back to "hard" — no blank screen for age 14+', () => {
    const query = ScenarioQuestionsAPI.list({ ageBand: '14-18', difficulty: 'expert' });
    expect(query.length).toBeGreaterThan(0);
  });

  it('difficulty "hard" returns questions for age 14-17', () => {
    const query = ScenarioQuestionsAPI.list({ ageBand: '14-18', difficulty: 'hard' });
    expect(query.length).toBeGreaterThan(0);
  });
});

// ── LogicDetectivesShell session ALWAYS has questions (never blank) ───────────
describe('Logic Detectives Shell: session never produces blank screen', () => {
  const TEST_AGES = [4, 6, 9, 12, 16];

  for (const age of TEST_AGES) {
    it(`age ${age}: createInitialSessionState produces non-empty question list`, () => {
      const state = createInitialSessionState(age, 'en');
      expect(state.questions.length).toBeGreaterThan(0);
    });

    it(`age ${age}: after startSession, currentQuestion is NOT null`, () => {
      const initial = createInitialSessionState(age, 'en');
      const started = startSession(initial);
      const q = currentQuestion(started);
      // If q is null → blank screen
      expect(q).not.toBeNull();
    });

    it(`age ${age}: screen transitions from home to puzzle|scenario (not stuck at home)`, () => {
      const initial = createInitialSessionState(age, 'en');
      expect(initial.screen).toBe('home');
      const started = startSession(initial);
      expect(started.screen).toMatch(/^(puzzle|scenario)$/);
    });
  }
});

// ── Data pool coverage (every age band has at least MIN questions) ────────────
describe('Logic Detectives data pool coverage by age band', () => {
  const MIN_QUESTIONS = 3;

  it('3-5 puzzle pool is non-empty', () => {
    const pool = allLogicPuzzles.filter(q => q.ageBand === '3-5');
    expect(pool.length).toBeGreaterThanOrEqual(MIN_QUESTIONS);
  });

  it('5-7 puzzle pool is non-empty', () => {
    const pool = allLogicPuzzles.filter(q => q.ageBand === '6-7');
    expect(pool.length).toBeGreaterThanOrEqual(MIN_QUESTIONS);
  });

  it('8-12 scenario pool is non-empty', () => {
    const pool = allLogicScenarios.filter(q => q.ageBand === '8-12');
    expect(pool.length).toBeGreaterThanOrEqual(2);
  });

  it('12-15 scenario pool is non-empty', () => {
    const pool = allLogicScenarios.filter(q => q.ageBand === '12-15');
    expect(pool.length).toBeGreaterThanOrEqual(2);
  });

  it('ALL scenario questions use 8-12 or 12-15 ageBand format (NOT 8-10 / 11-13)', () => {
    const validBands = new Set(['8-12', '12-15']);
    const invalid = allLogicScenarios.filter(q => !validBands.has(q.ageBand));
    expect(invalid.map(q => ({ id: q.id, ageBand: q.ageBand }))).toEqual([]);
  });
});

// ── Fallback: if age band has no exact match, still gets questions ────────────
describe('pickQuestions fallback — never returns empty for supported age', () => {
  const SUPPORTED_AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

  for (const age of SUPPORTED_AGES) {
    it(`age ${age} always yields at least 1 question via session state`, () => {
      const state = createInitialSessionState(age, 'en');
      expect(state.questions.length).toBeGreaterThanOrEqual(1);
    });
  }
});

// ── Sudoku theme coverage (was causing empty theme picker) ───────────────────
describe('REGRESSION: Sudoku theme picker — all difficulties have themes', () => {
  const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const;

  for (const diff of DIFFICULTIES) {
    it(`${diff} difficulty returns at least 1 theme`, () => {
      const themes = getThemesByDifficulty(diff);
      expect(themes.length).toBeGreaterThanOrEqual(1);
    });

    it(`${diff} difficulty themes each have enough words for their grid`, () => {
      const gridSize = sudokuGridSizes[diff];
      const themes = getThemesByDifficulty(diff);
      for (const theme of themes) {
        expect(theme.words.length).toBeGreaterThanOrEqual(gridSize);
      }
    });
  }
});

