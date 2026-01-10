import { SupportedLanguage } from '@/contexts/LanguageContext';
import { Question } from '@/data/questions';
import { thinkFeelQuestions } from './games/thinkFeelQuestions';
import { contentRepository } from '@/services/storage/contentRepository';
import { optionFallbacks } from '@/locales/optionFallbacks';

// Use optionFallbacks from locales to keep fallback translations with other locale assets
const fallbackTranslations = optionFallbacks;

// Multi-language question content
export interface MultiLangQuestionOption {
  text: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  emoji: string;
  isCorrect: boolean;
  feedback: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  wrongReason?: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
}

export interface MultiLangQuestion {
  id: string;
  story: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  question: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  options: MultiLangQuestionOption[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard';
  ageGroup?: '5-8' | '9-12' | 'college';
  isPremium?: boolean;
  imageUrl?: string;
  competitionId?: string;
}

// Convert multi-lang question to single-lang for gameplay
export const getLocalizedQuestion = (
  question: MultiLangQuestion,
  language: SupportedLanguage
): Question => {
  const getText = (field: Partial<Record<SupportedLanguage, string>> & Record<'en', string>): string => {
    if (field[language]) return field[language] as string;
    // try fallback translations for this language
    const fallback = fallbackTranslations[language as SupportedLanguage];
    if (fallback && fallback[field.en]) return fallback[field.en];
    // final fallback to English
    return field.en;
  };

  return {
    id: question.id,
    story: getText(question.story),
    question: getText(question.question),
    options: question.options.map(opt => ({
      text: opt.text[language] || fallbackTranslations[language as SupportedLanguage]?.[opt.text.en] || opt.text.en,
      emoji: opt.emoji,
      isCorrect: opt.isCorrect,
      feedback: opt.feedback[language] || fallbackTranslations[language as SupportedLanguage]?.[opt.feedback.en] || opt.feedback.en,
      wrongReason: opt.wrongReason
        ? (opt.wrongReason[language] || fallbackTranslations[language as SupportedLanguage]?.[opt.wrongReason.en] || opt.wrongReason.en)
        : undefined,
    })),
    skill: question.skill,
    difficulty: question.difficulty,
    ageGroup: question.ageGroup,
    isPremium: question.isPremium,
    imageUrl: question.imageUrl,
    competitionId: question.competitionId,
  };
};

// Sample multi-language questions (admin can add more)
export const sampleMultiLangQuestions: MultiLangQuestion[] = [
  ...thinkFeelQuestions,
];

// Storage key for multi-lang questions
const MULTI_LANG_QUESTIONS_KEY = 'thinkfeel_multilang_questions';

// Get stored multi-lang questions or use samples
export const getStoredMultiLangQuestions = (): MultiLangQuestion[] => {
  const stored = contentRepository.getMultiLangQuestions();
  // If no multi-lang questions saved (or only samples returned when we expected stored),
  // we might want to check if migration is needed.
  // However, contentRepository returns samples if null.
  // Let's check if we need to migrate from single lang if the result equals samples
  // This logic is a bit tricky with the repository pattern returning defaults.
  // For now, we can rely on the repository.

  // Migration logic was here. Let's keep it but use repository.
  // If we want to force migration check:
  // const raw = storageService.getItem(MULTI_LANG_QUESTIONS_KEY);
  // But we want to abstract storageService.

  // Simplified: Just return what repository gives. Migration can be a separate admin tool or run once on app init.
  return stored;
};

// Save multi-lang questions
export const saveMultiLangQuestions = (questions: MultiLangQuestion[]) => {
  contentRepository.saveMultiLangQuestions(questions);
};

// Migration: Convert existing single-language questions into MultiLangQuestion format
export const migrateSingleToMultiLang = (): MultiLangQuestion[] => {
  try {
    const questions = contentRepository.getQuestions();
    if (!questions || questions.length === 0) return [];

    const converted: MultiLangQuestion[] = questions.map((q) => ({
      id: q.id,
      story: { en: q.story, es: q.story, hi: q.story },
      question: { en: q.question, es: q.question, hi: q.question },
      options: q.options.map(opt => ({
        text: { en: opt.text, es: opt.text, hi: opt.text },
        emoji: opt.emoji,
        isCorrect: opt.isCorrect,
        feedback: { en: opt.feedback, es: opt.feedback, hi: opt.feedback },
        wrongReason: opt.wrongReason ? { en: opt.wrongReason, es: opt.wrongReason, hi: opt.wrongReason } : undefined,
      })),
      skill: q.skill,
      difficulty: q.difficulty,
    }));

    // Save migrated set so future calls use it
    saveMultiLangQuestions(converted);
    console.info('Migrated single-language questions to multi-lang store');
    return converted;
  } catch (e) {
    console.warn('Migration to multi-lang failed:', e);
    return [];
  }
};
