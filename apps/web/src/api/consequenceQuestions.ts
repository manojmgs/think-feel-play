import { getConsequenceQuestions, getConsequenceQuestionCount, getConsequenceQuestionCountByAgeGroup } from '@/components/game/think-feel/data';
import {
  getLocalizedConsequenceQuestions,
  getLocalizedConsequenceQuestion,
  getTranslationCoverage,
  hasTranslation,
  type SupportedLanguage,
} from '@/services/LocalizedConsequenceService';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export type ConsequenceQuestionQuery = {
  skill?: string;
  ageGroup?: string;
  difficulty?: string;
  count?: number;
};

/**
 * Single import point for Consequence Questions.
 *
 * Prefer using this module from components/services instead of importing individual
 * data files directly.
 */
export const ConsequenceQuestionsAPI = {
  /** Returns English questions (no localization). */
  list(options?: ConsequenceQuestionQuery): ConsequenceQuestion[] {
    return getConsequenceQuestions(options);
  },

  /** Returns localized questions (deep-merged from translations). */
  listLocalized(language: string, options?: ConsequenceQuestionQuery): ConsequenceQuestion[] {
    return getLocalizedConsequenceQuestions(language, options);
  },

  /** Find a question by id (English). */
  getById(id: string): ConsequenceQuestion | undefined {
    return getConsequenceQuestions().find(q => q.id === id);
  },

  /** Find a question by id and localize it (if translation exists). */
  getByIdLocalized(id: string, language: string): ConsequenceQuestion | undefined {
    const q = this.getById(id);
    if (!q) return undefined;
    return getLocalizedConsequenceQuestion(q, language);
  },

  counts: {
    total(): number {
      return getConsequenceQuestionCount();
    },
    byAgeGroup(): Record<string, number> {
      return getConsequenceQuestionCountByAgeGroup();
    },
    translationCoverage(): Record<SupportedLanguage, number> {
      return getTranslationCoverage();
    },
  },

  i18n: {
    hasTranslation(questionId: string, language: string): boolean {
      return hasTranslation(questionId, language);
    },
  },
} as const;

export default ConsequenceQuestionsAPI;
