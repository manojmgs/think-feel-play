// @languagebee-mode
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import { CEFR_LEVELS_ORDER } from '../domain/cefr';
import type { CEFRLevel, LanguageCEFRProgress } from '../types/languageBeeLanguage';

export type LanguageBeePracticeMode = 'adaptive' | 'focused-practice' | 'review';

export const CEFR_FOCUSED_GAME_TYPES: readonly LanguageGameType[] = [
  'flashcard',
  'meaning-to-word',
  'sentence-to-word',
  'pronunciation',
  'emotion-matching',
];

export function selectablePracticeLevels(
  progress: LanguageCEFRProgress,
  _ageBand: AgeBand,
): CEFRLevel[] {
  return CEFR_LEVELS_ORDER.filter(level => progress.unlockedLevels.includes(level));
}

export function supportsFocusedPractice(gameType: LanguageGameType): boolean {
  return CEFR_FOCUSED_GAME_TYPES.includes(gameType);
}

export function shouldRecordAdaptiveProgress(
  currentLevel: CEFRLevel,
  practicedLevel: CEFRLevel,
): boolean {
  return currentLevel === practicedLevel;
}

export function resolvePracticeMode(
  currentLevel: CEFRLevel,
  focusedLevel: CEFRLevel | null,
): LanguageBeePracticeMode {
  if (!focusedLevel) return 'adaptive';
  const currentIdx = CEFR_LEVELS_ORDER.indexOf(currentLevel);
  const focusedIdx = CEFR_LEVELS_ORDER.indexOf(focusedLevel);
  return focusedIdx < currentIdx ? 'review' : 'focused-practice';
}