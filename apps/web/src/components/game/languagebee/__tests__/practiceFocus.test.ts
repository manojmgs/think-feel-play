// @languagebee-mode
import { describe, expect, it } from 'vitest';
import {
  selectablePracticeLevels,
  resolvePracticeMode,
  shouldRecordAdaptiveProgress,
  supportsFocusedPractice,
} from '../engine/practiceFocus';
import { defaultLanguageCEFRProgress } from '../types/languageBeeLanguage';

describe('LanguageBee focused CEFR practice', () => {
  it('offers only unlocked levels within the age-band ceiling', () => {
    const progress = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'B1' as const,
      unlockedLevels: ['A1', 'A2', 'B1', 'B2'] as const,
    };

    expect(selectablePracticeLevels(progress, '8-10')).toEqual(['A1', 'A2', 'B1']);
  });

  it('allows active games that consume sessionKey.cefrLevel in focused practice', () => {
    expect(supportsFocusedPractice('flashcard')).toBe(true);
    expect(supportsFocusedPractice('meaning-to-word')).toBe(true);
    expect(supportsFocusedPractice('sentence-to-word')).toBe(true);
    expect(supportsFocusedPractice('pronunciation')).toBe(true);
    expect(supportsFocusedPractice('emotion-matching')).toBe(true);
  });

  it('does not record adaptive progress when practicing another level', () => {
    expect(shouldRecordAdaptiveProgress('B1', 'B1')).toBe(true);
    expect(shouldRecordAdaptiveProgress('B1', 'A2')).toBe(false);
  });

  it('labels adaptive, focused, and review practice modes', () => {
    expect(resolvePracticeMode('B1', null)).toBe('adaptive');
    expect(resolvePracticeMode('B1', 'B1')).toBe('focused-practice');
    expect(resolvePracticeMode('B1', 'A2')).toBe('review');
  });

  it('exposes C2 focused practice only when it is age-accessible AND unlocked', () => {
    // 14-18 at C2 with C2 unlocked → C2 is selectable.
    const unlockedC2 = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'C2' as const,
      unlockedLevels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const,
    };
    expect(selectablePracticeLevels(unlockedC2, '14-18')).toContain('C2');

    // 14-18 but C2 not yet earned → C2 is NOT selectable (no arbitrary jump).
    const lockedC2 = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'C1' as const,
      unlockedLevels: ['A1', 'A2', 'B1', 'B2', 'C1'] as const,
    };
    expect(selectablePracticeLevels(lockedC2, '14-18')).not.toContain('C2');

    // 11-13 can never access C2 even if a stale record lists it unlocked.
    const youngerWithStaleC2 = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'B2' as const,
      unlockedLevels: ['A1', 'A2', 'B1', 'B2', 'C2'] as const,
    };
    expect(selectablePracticeLevels(youngerWithStaleC2, '11-13')).not.toContain('C2');
  });
});