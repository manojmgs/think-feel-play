import type { SupportedLanguage } from '@/contexts/i18n';
import { Question } from '@/data/questions';
import { contentRepository } from '@/services/storage/contentRepository';
import { optionFallbacks } from '@/locales/optionFallbacks';
import type { SkillType } from '@pequemente/shared/types/skillType';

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
  // language-keyed content (core text separated from logic)
  story: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  question: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  options: MultiLangQuestionOption[];

  // Legacy single-skill field for backward compatibility
  skill?: SkillType;

  // Skills are dynamic, configurable identifiers (not hardcoded enums)
  // A question can map to multiple skills/sub-skills
  skills?: string[];                 // e.g. ['EQ_EMPATHY', 'EQ_SELF_AWARENESS']
  subSkills?: string[];

  // Difficulty and age metadata
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  ageGroup?: string;                // use flexible age group IDs like '3-5', '5-7', etc.
  isPremium?: boolean;
  imageUrl?: string;
  competitionId?: string;

  // Provenance, versions and translation metadata
  originalLanguage?: SupportedLanguage;                  // language the content was authored in
  availableLanguages?: SupportedLanguage[];              // locales that have approved translations
  translationStatus?: 'original-only' | 'pending-review' | 'approved';
  provenance?: 'human' | 'ai' | 'mixed';                 // source of content
  version?: number;
  createdBy?: 'admin' | 'teacher' | 'parent' | 'system' | 'ai';
  createdAt?: number;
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
    // Backwards-compatible single 'skill' field: prefer first skill when multiple provided
    skill: Array.isArray((question as any).skills) ? (question as any).skills[0] : ((question as any).skills || ((question as any).skill || '')),
    // Preferred modern field for multiple skills
    skills: (question as any).skills || ((question as any).skill ? [ (question as any).skill ] : []),
    difficulty: question.difficulty as any,
    ageGroup: question.ageGroup,
    isPremium: question.isPremium,
    imageUrl: question.imageUrl,
    competitionId: question.competitionId,
    // Pass through provenance and metadata for audit and UI
    originalLanguage: question.originalLanguage || 'en',
    availableLanguages: question.availableLanguages || ['en'],
    translationStatus: question.translationStatus || 'original-only',
    provenance: question.provenance || 'human',
    version: question.version || 1,
  };
};

// Sample multi-language questions seed — admin panel starts empty, user adds via dashboard
// (V1 thinkFeelQuestions removed — was pre-Bible format with isCorrect: boolean)
export const sampleMultiLangQuestions: MultiLangQuestion[] = [];

// Get stored multi-lang questions or use samples (direct repository call)
export const getStoredMultiLangQuestions = (): MultiLangQuestion[] => {
  return contentRepository.getMultiLangQuestions();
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
      // Do NOT auto-fill other locales. Only preserve the original English text and mark as original-only.
      story: { en: q.story },
      question: { en: q.question },
      options: q.options.map(opt => ({
        text: { en: opt.text },
        emoji: opt.emoji,
        isCorrect: opt.isCorrect,
        feedback: { en: opt.feedback },
        wrongReason: opt.wrongReason ? { en: opt.wrongReason } : undefined,
      })),
      skills: Array.isArray((q as any).skills) ? (q as any).skills : [q.skill],
      difficulty: q.difficulty,
      ageGroup: q.ageGroup,
      isPremium: q.isPremium,
      imageUrl: q.imageUrl,

      // Translation metadata: mark as original-only and only list English as available
      originalLanguage: 'en',
      availableLanguages: ['en'],
      translationStatus: 'original-only',
      provenance: 'human',
      version: 1,
      createdBy: 'system',
      createdAt: Date.now(),
    }));

    // Save migrated set so future calls use it
    saveMultiLangQuestions(converted);
    console.info('Migrated single-language questions to multi-lang store (no auto-filled locales)');
    return converted;
  } catch (e) {
    console.warn('Migration to multi-lang failed:', e);
    return [];
  }
};
