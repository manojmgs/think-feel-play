/**
 * Localized Consequence Questions Service
 *
 * Architecture: this file is now a thin app-level adapter.
 * The canonical content translation ownership lives inside the
 * Think-Feel module (`components/game/think-feel/i18n`).
 */

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import {
  getLocalizedThinkFeelConsequenceQuestion,
  getLocalizedThinkFeelConsequenceQuestions,
  getThinkFeelTranslationCoverage,
  hasThinkFeelTranslation,
  type ThinkFeelLanguage,
} from '@/components/game/think-feel/i18n';

export type SupportedLanguage = ThinkFeelLanguage;

export const getLocalizedConsequenceQuestion = (
  question: ConsequenceQuestion,
  language: string,
): ConsequenceQuestion => getLocalizedThinkFeelConsequenceQuestion(question, language);

export const getLocalizedConsequenceQuestions = (
  language: string,
  options?: {
    skill?: string;
    ageGroup?: string;
    difficulty?: string;
    count?: number;
  },
): ConsequenceQuestion[] => getLocalizedThinkFeelConsequenceQuestions(language, options);

export const getTranslationCoverage = (): Record<SupportedLanguage, number> =>
  getThinkFeelTranslationCoverage();

export const hasTranslation = (questionId: string, language: string): boolean =>
  hasThinkFeelTranslation(questionId, language);

export default {
  getLocalizedConsequenceQuestion,
  getLocalizedConsequenceQuestions,
  getTranslationCoverage,
  hasTranslation,
};
