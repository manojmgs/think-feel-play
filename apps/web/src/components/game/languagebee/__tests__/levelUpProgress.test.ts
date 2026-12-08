// @languagebee-mode
/**
 * LanguageBee — getLevelUpProgress engine tests.
 *
 * Guards the level-up view-model AND its parity with shouldLevelUp(): the strip
 * must never tell a child "you're ready" unless the promotion engine agrees.
 */
import { describe, it, expect } from 'vitest';
import { getLevelUpProgress } from '../engine/levelUpProgress';
import { defaultLanguageCEFRProgress, shouldLevelUp } from '../engine/adaptiveLevel';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';

function progress(overrides: Partial<LanguageCEFRProgress>): LanguageCEFRProgress {
  return { ...defaultLanguageCEFRProgress('es'), ...overrides };
}

describe('getLevelUpProgress — word gate', () => {
  it('fresh A1 learner: full requirement remaining, 0% done, climbs to A2', () => {
    const view = getLevelUpProgress(defaultLanguageCEFRProgress('es'), '8-10');
    expect(view.currentLevel).toBe('A1');
    expect(view.nextLevel).toBe('A2');
    expect(view.atCeiling).toBe(false);
    expect(view.wordsNeeded).toBe(30);
    expect(view.wordsRemaining).toBe(30);
    expect(view.wordsPercent).toBe(0);
    expect(view.isReady).toBe(false);
  });

  it('counts and percent clamp when words exceed the requirement', () => {
    const view = getLevelUpProgress(progress({ wordsAtLevel: 45 }), '8-10');
    expect(view.wordsDone).toBe(30);
    expect(view.wordsRemaining).toBe(0);
    expect(view.wordsPercent).toBe(100);
  });

  it('reports partial progress as a rounded percent', () => {
    const view = getLevelUpProgress(progress({ wordsAtLevel: 15 }), '8-10');
    expect(view.wordsRemaining).toBe(15);
    expect(view.wordsPercent).toBe(50);
  });
});

describe('getLevelUpProgress — accuracy gate & readiness', () => {
  it('is ready when word gate met AND last N sessions clear the threshold', () => {
    const view = getLevelUpProgress(
      progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] }),
      '8-10',
    );
    expect(view.accuracyMet).toBe(true);
    expect(view.sessionsQualifying).toBe(3);
    expect(view.isReady).toBe(true);
  });

  it('is NOT ready when one recent session dips below the threshold', () => {
    const view = getLevelUpProgress(
      progress({ wordsAtLevel: 30, recentAccuracies: [80, 70, 80] }),
      '8-10',
    );
    expect(view.accuracyMet).toBe(false);
    expect(view.isReady).toBe(false);
  });

  it('is NOT ready when the word gate is unmet despite high accuracy', () => {
    const view = getLevelUpProgress(
      progress({ wordsAtLevel: 10, recentAccuracies: [95, 95, 95] }),
      '8-10',
    );
    expect(view.wordsRemaining).toBeGreaterThan(0);
    expect(view.isReady).toBe(false);
  });
});

describe('getLevelUpProgress — highest level', () => {
  it('C2 is the highest learning level but does not establish mastery', () => {
    const view = getLevelUpProgress(
      progress({ currentLevel: 'C2', wordsAtLevel: 200, recentAccuracies: [99, 99, 99, 99] }),
      '14-18',
    );
    expect(view.atCeiling).toBe(true);
    expect(view.isAtHighestLevel).toBe(true);
    expect(view.nextLevel).toBeNull();
    expect(view.isMasteryComplete).toBe(false);
    expect(view.lockedNextLevel).toBeNull();
    expect(view.isReady).toBe(false);
  });

  it('A1 at 3-5 can continue to A2 when the unchanged evidence thresholds are met', () => {
    const view = getLevelUpProgress(
      progress({ currentLevel: 'A1', wordsAtLevel: 99, recentAccuracies: [99, 99, 99] }),
      '3-5',
    );
    expect(view.atCeiling).toBe(false);
    expect(view.isAtHighestLevel).toBe(false);
    expect(view.nextLevel).toBe('A2');
    expect(view.isMasteryComplete).toBe(false);
    expect(view.lockedNextLevel).toBeNull();
    expect(view.isReady).toBe(true);
  });
});

describe('getLevelUpProgress — parity with shouldLevelUp (single policy)', () => {
  const cases: Array<{ p: LanguageCEFRProgress; band: string }> = [
    { p: defaultLanguageCEFRProgress('es'), band: '8-10' },
    { p: progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] }), band: '8-10' },
    { p: progress({ wordsAtLevel: 30, recentAccuracies: [80, 70, 80] }), band: '8-10' },
    { p: progress({ currentLevel: 'C2', wordsAtLevel: 200, recentAccuracies: [99, 99, 99, 99] }), band: '14-18' },
    { p: progress({ currentLevel: 'A1', wordsAtLevel: 99, recentAccuracies: [99, 99, 99] }), band: '3-5' },
  ];

  it('isReady always equals shouldLevelUp', () => {
    for (const { p, band } of cases) {
      expect(getLevelUpProgress(p, band).isReady).toBe(shouldLevelUp(p, band));
    }
  });

  it('returns identical progress decisions for identical evidence across age bands', () => {
    const evidence = progress({ wordsAtLevel: 30, recentAccuracies: [80, 80, 80] });
    const views = ['3-5', '6-7', '8-10', '11-13', '14-18']
      .map((band) => getLevelUpProgress(evidence, band));
    for (const view of views) expect(view).toEqual(views[0]);
  });
});
