/**
 * Localized Consequence Questions Service
 * Phase 6: Multi-language Translation per MASTER_DESIGN_FRAMEWORK
 *
 * Provides consequence-based questions in the user's language.
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
// ── MODULE_BIBLE §3.2: import from module's data/, not @/data/ ───────────────
import { consequenceQuestions, getConsequenceQuestions } from '@/components/game/think-feel/data';
import { additionalConsequenceQuestions } from '@/components/game/think-feel/data';
import { consequenceQuestionsES } from '@/locales/es/consequenceQuestions';
import { consequenceQuestionsAR } from '@/locales/ar/consequenceQuestions';
import { consequenceQuestionsHI } from '@/locales/hi/consequenceQuestions';

// Supported languages for consequence questions
export type SupportedLanguage = 'en' | 'es' | 'ar' | 'hi';

// Translation maps by language
const translationMaps: Record<SupportedLanguage, Partial<Record<string, Partial<ConsequenceQuestion>>>> = {
  en: {}, // English is the default, no translation needed
  es: consequenceQuestionsES,
  ar: consequenceQuestionsAR,
  hi: consequenceQuestionsHI,
};

/**
 * Get a single localized consequence question
 */
export const getLocalizedConsequenceQuestion = (
  question: ConsequenceQuestion,
  language: string
): ConsequenceQuestion => {
  // Default to English if language not supported
  const lang = (language as SupportedLanguage) || 'en';

  if (lang === 'en') {
    return question; // Return original for English
  }

  const translations = translationMaps[lang];
  if (!translations) {
    return question; // Return original if no translations
  }

  const translation = translations[question.id];
  if (!translation) {
    return question; // Return original if no translation for this question
  }

  // Deep merge translation with original question
  return mergeConsequenceQuestion(question, translation);
};

/**
 * Get localized consequence questions with filters
 */
export const getLocalizedConsequenceQuestions = (
  language: string,
  options?: {
    skill?: string;
    ageGroup?: string;
    difficulty?: string;
    count?: number;
  }
): ConsequenceQuestion[] => {
  // Get base questions in English
  const baseQuestions = getConsequenceQuestions(options);

  // Localize each question
  return baseQuestions.map(q => getLocalizedConsequenceQuestion(q, language));
};

/**
 * Deep merge a translation into a consequence question
 */
const mergeConsequenceQuestion = (
  original: ConsequenceQuestion,
  translation: Partial<ConsequenceQuestion>
): ConsequenceQuestion => {
  const merged: ConsequenceQuestion = { ...original };

  // Merge scenario
  if (translation.scenario) {
    merged.scenario = {
      ...original.scenario,
      ...translation.scenario,
    };
  }

  // Merge challenge
  if (translation.challenge) {
    merged.challenge = translation.challenge;
  }

  // Merge choices
  if (translation.choices && Array.isArray(translation.choices)) {
    merged.choices = original.choices.map((originalChoice, index) => {
      const translatedChoice = translation.choices?.[index];
      if (!translatedChoice) return originalChoice;

      return {
        ...originalChoice,
        action: translatedChoice.action || originalChoice.action,
        consequence: {
          ...originalChoice.consequence,
          ...translatedChoice.consequence,
        },
        thinkingPattern: translatedChoice.thinkingPattern || originalChoice.thinkingPattern,
      };
    });
  }

  // Merge reflection
  if (translation.reflection) {
    merged.reflection = {
      ...original.reflection,
      ...translation.reflection,
    };
  }

  return merged;
};

/**
 * Get count of translated questions per language
 */
export const getTranslationCoverage = (): Record<SupportedLanguage, number> => {
  const allQuestions = [...consequenceQuestions, ...additionalConsequenceQuestions];
  const total = allQuestions.length;

  return {
    en: total, // English has all questions
    es: Object.keys(consequenceQuestionsES).length,
    ar: Object.keys(consequenceQuestionsAR).length,
    hi: Object.keys(consequenceQuestionsHI).length,
  };
};

/**
 * Check if a specific question has a translation
 */
export const hasTranslation = (questionId: string, language: string): boolean => {
  const lang = (language as SupportedLanguage) || 'en';

  if (lang === 'en') return true;

  const translations = translationMaps[lang];
  return translations ? questionId in translations : false;
};

export default {
  getLocalizedConsequenceQuestion,
  getLocalizedConsequenceQuestions,
  getTranslationCoverage,
  hasTranslation,
};
