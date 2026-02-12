import fs from 'fs';
import path from 'path';
import { sampleMultiLangQuestions } from '../data/multiLangQuestions';
import { SupportedLanguage } from '@/contexts/LanguageContext';

const mockTranslate = async (text: string, target: SupportedLanguage): Promise<string> => {
  return text && text.trim() ? `[MT:${target}] ${text}` : '';
};

type Draft = {
  questionId: string;
  language: SupportedLanguage;
  translatedData: any;
  provenance: 'ai';
};

(async () => {
  try {
    const drafts: Draft[] = [];
    const langs: SupportedLanguage[] = ['es', 'hi'];

    for (const q of sampleMultiLangQuestions) {
      const qid = q.id || '(no-id)';
      const storyEn = (q.story && q.story.en) ? q.story.en.trim() : '';
      const questionEn = (q.question && q.question.en) ? q.question.en.trim() : '';

      for (const lang of langs) {
        // Skip if approved already for lang
        if (q.availableLanguages && q.availableLanguages.includes(lang) && q.translationStatus === 'approved') continue;

        if (!storyEn && !questionEn && (!q.options || q.options.length === 0)) continue;

        const storyTranslated = storyEn ? await mockTranslate(storyEn, lang) : undefined;
        const questionTranslated = questionEn ? await mockTranslate(questionEn, lang) : undefined;

        const optionsTranslated = (q.options || []).map(opt => {
          const existingText = (typeof opt.text === 'string') ? { en: opt.text } : (opt.text || { en: '' });
          const existingFeedback = (typeof opt.feedback === 'string') ? { en: opt.feedback } : (opt.feedback || { en: '' });
          const newOpt: any = {
            text: { ...(existingText || { en: '' }), [lang]: existingText.en ? `[MT:${lang}] ${existingText.en}` : '' },
            emoji: opt.emoji || '',
            isCorrect: !!opt.isCorrect,
            feedback: { ...(existingFeedback || { en: '' }), [lang]: existingFeedback.en ? `[MT:${lang}] ${existingFeedback.en}` : '' }
          };
          if (opt.wrongReason) {
            const existingWrong = (typeof opt.wrongReason === 'string') ? { en: opt.wrongReason } : opt.wrongReason;
            if (existingWrong && existingWrong.en) newOpt.wrongReason = { ...(existingWrong || { en: '' }), [lang]: `[MT:${lang}] ${existingWrong.en}` };
          }
          return newOpt;
        });

        const translatedData: any = {};
        if (storyTranslated) translatedData.story = { en: storyEn || '', [lang]: storyTranslated };
        if (questionTranslated) translatedData.question = { en: questionEn || '', [lang]: questionTranslated };
        if (optionsTranslated.length) translatedData.options = optionsTranslated;

        drafts.push({ questionId: qid, language: lang, translatedData, provenance: 'ai' });
      }
    }

    const outPath = path.resolve(process.cwd(), 'translation-drafts.json');
    fs.writeFileSync(outPath, JSON.stringify(drafts, null, 2), 'utf-8');
    console.log('Wrote', drafts.length, 'drafts to', outPath);
  } catch (err) {
    console.error('Dry run failed', err);
    process.exit(1);
  }
})();
