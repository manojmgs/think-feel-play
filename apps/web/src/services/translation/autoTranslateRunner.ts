import { contentRepository } from '@/services/storage/contentRepository';
import { TranslationRequestService } from './TranslationRequestService';
import { SupportedLanguage } from '@/contexts/LanguageContext';
import { MultiLangQuestion, MultiLangQuestionOption } from '@/data/multiLangQuestions';

// Mock MT translator: in production swap this with a provider adapter
const mockTranslate = async (text: string, target: SupportedLanguage): Promise<string> => {
  // Very naive mock: prepend language code. Replace with real MT later.
  return text && text.trim() ? `[MT:${target}] ${text}` : '';
};

export const runAutoTranslateAll = async (languages: SupportedLanguage[] = ['es','hi']) => {
  const all = contentRepository.getMultiLangQuestions();
  const results: { questionId: string; language: SupportedLanguage; status: 'skipped' | 'drafted' | 'no-source' | 'error'; reason?: string }[] = [];

  for (const q of all) {
    // Ensure we have an id
    const qid = q.id || '(no-id)';
    for (const lang of languages) {
      try {
        // Skip if already available and approved
        if (q.availableLanguages?.includes(lang) && q.translationStatus === 'approved') {
          results.push({ questionId: qid, language: lang, status: 'skipped', reason: 'already-approved' });
          continue;
        }

        // Source English must exist
        const storyEn = (q.story && q.story.en) ? q.story.en.trim() : '';
        const questionEn = (q.question && q.question.en) ? q.question.en.trim() : '';

        if (!storyEn && !questionEn && (!q.options || q.options.length === 0)) {
          results.push({ questionId: qid, language: lang, status: 'no-source', reason: 'missing-en-source' });
          continue;
        }

        // Translate only non-empty sources
        const storyTranslated = storyEn ? await mockTranslate(storyEn, lang) : '';
        const questionTranslated = questionEn ? await mockTranslate(questionEn, lang) : '';

        // Translate options if present and have english text
        const optionsTranslated: MultiLangQuestionOption[] = (q.options || []).map((opt) => {
          // opt.text may be a string (legacy) or a locale map
          const existingTextObj = (typeof opt.text === 'string')
            ? ({ en: opt.text } as Partial<Record<SupportedLanguage, string>> & Record<'en', string>)
            : (opt.text as Partial<Record<SupportedLanguage, string>> & Record<'en', string>);

          const existingFeedbackObj = (typeof opt.feedback === 'string')
            ? ({ en: opt.feedback } as Partial<Record<SupportedLanguage, string>> & Record<'en', string>)
            : (opt.feedback as Partial<Record<SupportedLanguage, string>> & Record<'en', string>);

          const hasText = !!(existingTextObj && existingTextObj.en && existingTextObj.en.trim());
          const hasFeedback = !!(existingFeedbackObj && existingFeedbackObj.en && existingFeedbackObj.en.trim());

          const newOpt: MultiLangQuestionOption = {
            text: { ...(existingTextObj || { en: '' }), [lang]: hasText ? `[MT:${lang}] ${existingTextObj.en}` : '' },
            emoji: opt.emoji || '',
            isCorrect: !!opt.isCorrect,
            feedback: { ...(existingFeedbackObj || { en: '' }), [lang]: hasFeedback ? `[MT:${lang}] ${existingFeedbackObj.en}` : '' },
            wrongReason: undefined,
          };

          if (opt.wrongReason) {
            const existingWrongObj = (typeof opt.wrongReason === 'string')
              ? ({ en: opt.wrongReason } as Partial<Record<SupportedLanguage, string>> & Record<'en', string>)
              : (opt.wrongReason as Partial<Record<SupportedLanguage, string>> & Record<'en', string>);
            const hasWrong = !!(existingWrongObj && existingWrongObj.en && existingWrongObj.en.trim());
            if (hasWrong) newOpt.wrongReason = { ...(existingWrongObj || { en: '' }), [lang]: `[MT:${lang}] ${existingWrongObj.en}` };
          }

          return newOpt;
        });

        const translatedData: Partial<Pick<MultiLangQuestion, 'story' | 'question' | 'options'>> = {
          story: storyTranslated ? { en: storyEn || '', [lang]: storyTranslated } : undefined,
          question: questionTranslated ? { en: questionEn || '', [lang]: questionTranslated } : undefined,
          options: optionsTranslated.length ? optionsTranslated : undefined,
        };

        // If translatedData is empty (all sources empty) skip
        if (!translatedData.story && !translatedData.question && !translatedData.options) {
          results.push({ questionId: qid, language: lang, status: 'no-source', reason: 'no-content-to-translate' });
          continue;
        }

        // Submit translation draft (provenance=ai) — do not auto-approve
        TranslationRequestService.submitTranslation(qid, lang, translatedData, 'auto-mt', 'ai');

        results.push({ questionId: qid, language: lang, status: 'drafted' });
      } catch (e) {
        const err = e instanceof Error ? e.message : String(e);
        results.push({ questionId: qid, language: lang, status: 'error', reason: err });
      }
    }
  }

  return results;
};
