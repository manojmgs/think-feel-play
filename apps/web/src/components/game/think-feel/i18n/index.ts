import type {
  ConsequenceQuestion,
  ReflectionPrompt,
  Scenario,
  TextContent,
} from '@pequemente/shared/types/consequence';
import {
  allConsequenceQuestions,
  getConsequenceQuestions,
} from '../data';
import {
  getLanguageFallbackChain,
  resolveSupportedLanguage,
  type SupportedLanguageCode,
} from '@/i18n/languageRegistry';
import {
  thinkFeelConsequenceQuestionsAR,
  thinkFeelConsequenceQuestionsDE,
  thinkFeelConsequenceQuestionsES,
  thinkFeelConsequenceQuestionsFR,
  thinkFeelConsequenceQuestionsHI,
} from './packs';

export type ThinkFeelLanguage = SupportedLanguageCode;

type ConsequenceTranslationPack = Partial<Record<string, Partial<ConsequenceQuestion>>>;

const THINK_FEEL_TRANSLATION_PACKS: Record<ThinkFeelLanguage, ConsequenceTranslationPack> = {
  en: {},
  es: thinkFeelConsequenceQuestionsES,
  fr: thinkFeelConsequenceQuestionsFR,
  ar: thinkFeelConsequenceQuestionsAR,
  hi: thinkFeelConsequenceQuestionsHI,
  de: thinkFeelConsequenceQuestionsDE,
};

const QUESTIONS_BY_ID = new Map(allConsequenceQuestions.map((question) => [question.id, question]));


function resolveTextContent(value: TextContent | undefined, locale: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === 'string') {
    return value;
  }

  for (const language of getLanguageFallbackChain(locale)) {
    const translated = value[language];
    if (typeof translated === 'string' && translated.trim().length > 0) {
      return translated;
    }
  }

  return value.en;
}

function localizeScenario(scenario: Scenario, locale: string): Scenario {
  return {
    ...scenario,
    setup: resolveTextContent(scenario.setup, locale) ?? '',
  };
}

function localizeReflection(reflection: ReflectionPrompt | undefined, locale: string): ReflectionPrompt | undefined {
  if (!reflection) {
    return undefined;
  }

  return {
    prompt: resolveTextContent(reflection.prompt, locale) ?? '',
    insightToReveal: resolveTextContent(reflection.insightToReveal, locale) ?? '',
  };
}

function localizeBaseQuestion(question: ConsequenceQuestion, locale: string): ConsequenceQuestion {
  return {
    ...question,
    scenario: localizeScenario(question.scenario, locale),
    challenge: resolveTextContent(question.challenge, locale) ?? '',
    choices: question.choices.map((choice) => ({
      ...choice,
      action: resolveTextContent(choice.action, locale) ?? '',
      consequence: {
        ...choice.consequence,
        immediate: resolveTextContent(choice.consequence.immediate, locale) ?? '',
        longTermHint: resolveTextContent(choice.consequence.longTermHint, locale),
      },
    })),
    reflection: localizeReflection(question.reflection, locale),
  };
}

function mergeConsequenceQuestion(
  original: ConsequenceQuestion,
  translation: Partial<ConsequenceQuestion>,
): ConsequenceQuestion {
  const merged: ConsequenceQuestion = { ...original };

  if (translation.scenario) {
    merged.scenario = {
      ...original.scenario,
      ...translation.scenario,
    };
  }

  if (translation.challenge) {
    merged.challenge = translation.challenge;
  }

  if (translation.choices && Array.isArray(translation.choices)) {
    merged.choices = original.choices.map((originalChoice, index) => {
      const translatedChoice = translation.choices?.[index];
      if (!translatedChoice) {
        return originalChoice;
      }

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

  if (translation.reflection) {
    merged.reflection = {
      ...(original.reflection ?? { prompt: '', insightToReveal: '' }),
      ...translation.reflection,
    };
  }

  return merged;
}

function getQuestionTranslationPack(
  questionId: string,
  locale: string,
): Partial<ConsequenceQuestion> | undefined {
  for (const language of getLanguageFallbackChain(locale)) {
    if (language === 'en') {
      continue;
    }

    const translation = THINK_FEEL_TRANSLATION_PACKS[language][questionId];
    if (translation) {
      return translation;
    }
  }

  return undefined;
}

function fieldHasLanguage(value: TextContent | undefined, language: ThinkFeelLanguage): boolean {
  if (!value || typeof value === 'string') {
    return false;
  }

  const translated = value[language];
  return typeof translated === 'string' && translated.trim().length > 0;
}

function hasInlineLocalization(question: ConsequenceQuestion, language: ThinkFeelLanguage): boolean {
  if (language === 'en') {
    return true;
  }

  if (!fieldHasLanguage(question.scenario.setup, language)) {
    return false;
  }

  if (!fieldHasLanguage(question.challenge, language)) {
    return false;
  }

  const allChoicesLocalized = question.choices.every((choice) => {
    if (!fieldHasLanguage(choice.action, language)) {
      return false;
    }

    if (!fieldHasLanguage(choice.consequence.immediate, language)) {
      return false;
    }

    return !choice.consequence.longTermHint
      || fieldHasLanguage(choice.consequence.longTermHint, language);
  });

  if (!allChoicesLocalized) {
    return false;
  }

  if (!question.reflection) {
    return true;
  }

  return fieldHasLanguage(question.reflection.prompt, language)
    && fieldHasLanguage(question.reflection.insightToReveal, language);
}

/**
 * Localize a Think-Feel consequence question.
 *
 * Resolution order:
 * 1. Module-owned translation pack for the requested locale/base language.
 * 2. Inline LocalizedString fields on the canonical question data.
 * 3. English fallback.
 */
export function getLocalizedThinkFeelConsequenceQuestion(
  question: ConsequenceQuestion,
  locale: string,
): ConsequenceQuestion {
  const localizedBaseQuestion = localizeBaseQuestion(question, locale);
  const translation = getQuestionTranslationPack(question.id, locale);
  return translation
    ? mergeConsequenceQuestion(localizedBaseQuestion, translation)
    : localizedBaseQuestion;
}

export function getLocalizedThinkFeelConsequenceQuestions(
  locale: string,
  options?: {
    skill?: string;
    ageGroup?: string;
    difficulty?: string;
    count?: number;
  },
): ConsequenceQuestion[] {
  return getConsequenceQuestions(options).map((question) =>
    getLocalizedThinkFeelConsequenceQuestion(question, locale));
}

export function hasThinkFeelTranslation(questionId: string, locale: string): boolean {
  const normalized = locale.trim().replace(/_/g, '-').toLowerCase();
  const [baseCandidate] = normalized.split('-');
  // Only count as English if the locale actually starts with 'en'
  if (baseCandidate === 'en') {
    return true;
  }

  const language = resolveSupportedLanguage(locale);
  // If it fell back to 'en' (unsupported locale like pt-BR), translation is unavailable
  if (language === 'en') {
    return false;
  }

  const question = QUESTIONS_BY_ID.get(questionId);
  if (!question) {
    return false;
  }

  return Boolean(
    THINK_FEEL_TRANSLATION_PACKS[language][questionId]
    || hasInlineLocalization(question, language),
  );
}

export function getThinkFeelTranslationCoverage(): Record<ThinkFeelLanguage, number> {
  return (Object.keys(THINK_FEEL_TRANSLATION_PACKS) as ThinkFeelLanguage[]).reduce(
    (coverage, language) => {
      coverage[language] = allConsequenceQuestions.filter((question) =>
        hasThinkFeelTranslation(question.id, language)).length;
      return coverage;
    },
    {} as Record<ThinkFeelLanguage, number>,
  );
}

export { THINK_FEEL_TRANSLATION_PACKS };

