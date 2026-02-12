import fs from 'fs';
import path from 'path';
import { auditTranslations } from '../services/translation/translationAudit';
import { sampleMultiLangQuestions } from '../data/multiLangQuestions';

// Simple local audit runner that uses either the runtime audit (browser) or sample data (Node)
const auditWithSamples = (languages: string[] = ['es','hi']) => {
  const report = [] as any[];
  for (const q of sampleMultiLangQuestions) {
    const entry: any = { questionId: q.id };
    const missingStory: string[] = [];
    const missingQuestion: string[] = [];
    const missingOptions: any[] = [];

    for (const lang of languages) {
      if (!q.story || !q.story[lang]) missingStory.push(lang);
      if (!q.question || !q.question[lang]) missingQuestion.push(lang);
    }

    (q.options || []).forEach((opt, idx) => {
      const missingLangs: string[] = [];
      for (const lang of languages) {
        const textObj = (typeof opt.text === 'string') ? ({ en: opt.text } as any) : (opt.text || { en: '' });
        if (!textObj[lang]) missingLangs.push(lang);
      }
      if (missingLangs.length) missingOptions.push({ optionIndex: idx, missingLangs });
    });

    if (missingStory.length) entry.missingStory = missingStory;
    if (missingQuestion.length) entry.missingQuestion = missingQuestion;
    if (missingOptions.length) entry.missingOptions = missingOptions;
    if (entry.missingStory || entry.missingQuestion || entry.missingOptions) report.push(entry);
  }
  return report;
};

(async () => {
  try {
    console.log('[audit] cwd=', process.cwd());
    // Run sample-based audit in Node
    const report = auditWithSamples(['es','hi']);
    console.log('[audit] report entries =', report.length);
    const outPath = path.resolve(process.cwd(), 'translation-audit-report.json');
    console.log('[audit] writing to', outPath);
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf-8');
    console.log('Wrote translation audit report to', outPath);
    if (report.length && report.length <= 10) console.log('[audit] sample:', JSON.stringify(report.slice(0, 10), null, 2));
  } catch (err) {
    console.error('Translation audit failed:', err);
    process.exit(2);
  }
})();
