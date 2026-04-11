import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
// ── MODULE_BIBLE §3.2: import from module's data/, not @/data/ ───────────────
import { consequenceQuestions as englishQuestions } from '@/components/game/think-feel/data';
import { additionalConsequenceQuestions } from '@/components/game/think-feel/data';
import { consequenceQuestionsES } from './es/consequenceQuestions';
import consequenceQuestionsAR from './ar/consequenceQuestions';
import consequenceQuestionsHI from './hi/consequenceQuestions';
import consequenceQuestionsDE from './de/consequenceQuestions';

const allEnglish = [...englishQuestions, ...additionalConsequenceQuestions];
const englishById: Record<string, ConsequenceQuestion> = {};
allEnglish.forEach(q => { englishById[q.id] = q; });

type LangCode = 'en' | 'es' | 'hi' | 'ar' | 'de';
const translations: Record<string, Partial<Record<string, Partial<ConsequenceQuestion>>>> = {
  es: consequenceQuestionsES as any,
  hi: consequenceQuestionsHI as any,
  ar: consequenceQuestionsAR as any,
  de: consequenceQuestionsDE as any,
};

function mergeDeep<T extends Record<string, any>>(base: T, partial?: Partial<T>): T {
  if (!partial) return base;
  const out: any = { ...base };
  Object.keys(partial).forEach(key => {
    const p = (partial as any)[key];
    const b = (base as any)[key];
    if (Array.isArray(b) && Array.isArray(p)) {
      // arrays - prefer merging by id for objects
      out[key] = p;
    } else if (b && typeof b === 'object' && p && typeof p === 'object') {
      out[key] = { ...b, ...p };
    } else {
      out[key] = p ?? b;
    }
  });
  return out as T;
}

function mergeChoice(base: any, partial: any) {
  if (!partial) return base;
  // merge nested objects safely
  return mergeDeep(base, partial);
}

function mergeQuestion(base: ConsequenceQuestion, partial?: Partial<ConsequenceQuestion>): ConsequenceQuestion {
  if (!partial) return base;
  const merged: any = { ...base };

  // Merge scenario deeply (keep character, emotion etc from base if missing)
  merged.scenario = mergeDeep(base.scenario as any, partial.scenario as any);

  // Challenge fallback
  merged.challenge = partial.challenge ?? base.challenge;

  // Merge consequence top-level if provided
  if ((partial as any).consequence) {
    merged.consequence = mergeDeep((base as any).consequence ?? {}, (partial as any).consequence as any);
  }

  // Merge other metadata fields if present
  ['difficulty', 'ageGroup', 'skills', 'tags'].forEach(k => {
    if ((partial as any)[k] !== undefined) merged[k] = (partial as any)[k];
  });

  // Merge choices: prefer matching by id, then index
  if (partial.choices && Array.isArray(partial.choices)) {
    const partialById: Record<string, any> = {};
    (partial.choices as any[]).forEach((c: any) => { if (c?.id) partialById[c.id] = c; });

    const mergedChoices = base.choices.map((c, i) => {
      const byId = c.id && partialById[c.id];
      const byIndex = (partial.choices as any[])[i];
      const p = byId ?? byIndex;
      return p ? mergeChoice(c, p) : c;
    });

    // Append any extra partial choices that don't match base by id
    const extra = (partial.choices as any[]).filter((c: any) => c?.id && !base.choices.find(bc => bc.id === c.id));
    if (extra.length) mergedChoices.push(...extra.map((c: any) => mergeDeep({ id: c.id }, c)));

    merged.choices = mergedChoices;
  }

  return merged as ConsequenceQuestion;
}

export function getLocalizedQuestion(id: string, lang: LangCode = 'en'): ConsequenceQuestion | null {
  try {
    const base = englishById[id];
    if (!base) return null;
    if (lang === 'en') return base;
    const langMap = translations[lang];
    if (!langMap) return base;
    const partial = (langMap as any)[id];
    if (!partial) return base;
    return mergeQuestion(base, partial);
  } catch (err) {
    // In case of unexpected issues, fall back to English source
    // eslint-disable-next-line no-console
    console.error('[consequenceMerger] error merging question', id, lang, err);
    return englishById[id] ?? null;
  }
}

export function getAllLocalizedQuestions(lang: LangCode = 'en') {
  return allEnglish.map(q => getLocalizedQuestion(q.id, lang) as ConsequenceQuestion);
}

// Utility: report translation coverage for consequence questions
export function getTranslationCoverage() {
  const allIds = allEnglish.map(q => q.id);
  const report: Record<string, { total: number; translated: number; missingIds: string[] }> = {} as any;
  ['es', 'hi', 'ar', 'de'].forEach((lang) => {
    const map = translations[lang] || {} as any;
    let translated = 0;
    const missingIds: string[] = [];
    allIds.forEach(id => {
      const partial = map[id];
      if (partial && (partial.scenario || partial.challenge || partial.choices)) translated++;
      else missingIds.push(id);
    });
    report[lang] = { total: allIds.length, translated, missingIds };
  });
  return report;
}

export default { getLocalizedQuestion, getAllLocalizedQuestions, getTranslationCoverage };
