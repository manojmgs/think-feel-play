import { contentRepository } from '@/services/storage/contentRepository';
import { SupportedLanguage } from '@/contexts/LanguageContext';

export interface AuditEntry {
  questionId: string;
  missingStory?: SupportedLanguage[];
  missingQuestion?: SupportedLanguage[];
  missingOptions?: { optionIndex: number; missingLangs: SupportedLanguage[] }[];
}

export const auditTranslations = (languages: SupportedLanguage[] = ['es','hi']): AuditEntry[] => {
  const all = contentRepository.getMultiLangQuestions();
  const report: AuditEntry[] = [];

  for (const q of all) {
    const entry: AuditEntry = { questionId: q.id };

    // Check story
    const missingStory: SupportedLanguage[] = [];
    for (const lang of languages) {
      if (!q.story || !q.story[lang]) missingStory.push(lang);
    }
    if (missingStory.length) entry.missingStory = missingStory;

    // Check question
    const missingQuestion: SupportedLanguage[] = [];
    for (const lang of languages) {
      if (!q.question || !q.question[lang]) missingQuestion.push(lang);
    }
    if (missingQuestion.length) entry.missingQuestion = missingQuestion;

    // Check options
    const missingOptions: { optionIndex: number; missingLangs: SupportedLanguage[] }[] = [];
    (q.options || []).forEach((opt, idx) => {
      const missingLangs: SupportedLanguage[] = [];
      for (const lang of languages) {
        const textObj = (typeof opt.text === 'string') ? ({ en: opt.text } as Partial<Record<SupportedLanguage, string>>) : (opt.text as Partial<Record<SupportedLanguage, string>> | undefined);
        const text = textObj ? textObj[lang] : undefined;
        if (!text) missingLangs.push(lang);
      }
      if (missingLangs.length) missingOptions.push({ optionIndex: idx, missingLangs });
    });

    if (missingOptions.length) entry.missingOptions = missingOptions;

    if (entry.missingStory || entry.missingQuestion || entry.missingOptions) report.push(entry);
  }

  return report;
};

// Attach to window for quick runtime QA in the browser console (dev only)
declare global {
  interface Window { __translationAudit?: (langs?: SupportedLanguage[]) => AuditEntry[] }
}
if (typeof window !== 'undefined') {
  window.__translationAudit = auditTranslations;
}
