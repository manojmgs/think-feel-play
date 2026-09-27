// @languagebee-mode
/**
 * LanguageBee — rule-based rubric scorer for A1–B2 structured replies (D6-R). Pure.
 *
 * qualityRank (0 = best, 3 = needs scaffolding — never shown to the child as a score):
 *   0 — every key idea conveyed and every target form used
 *   1 — every key idea conveyed and at least half of the target forms used
 *   2 — at least half of the key ideas conveyed
 *   3 — less than half of the key ideas conveyed
 * Meaning comes from an injectable meaning checker (lexical by default; an
 * on-device model later). Target forms are exact whole-word phrase matches after
 * case/accent/punctuation folding — no typo tolerance for form.
 */
import type { IMeaningCheckPort } from '@pequemente/shared/ports/IMeaningCheckPort';
import type { EvidenceQualityRank } from '../types/skillEvidence';
import {
  isSupportLanguageRubric,
  type AuthoredRubric,
  type RubricTargetForm,
  type TaskRubric,
} from '../types/taskRubric';
import { createLexicalMeaningChecker } from './meaningCheck';
import { normalizeForMeaning } from './textNormalize';

export interface ResolvedRubric {
  readonly rubric: TaskRubric;
  /** Language the answer is written/spoken in. */
  readonly answerLanguage: string;
}

/** Picks the scoring rubric for this child's languages; null when the support language is not covered. */
export function resolveRubric(
  rubric: AuthoredRubric,
  targetLanguage: string,
  supportLanguage: string,
): ResolvedRubric | null {
  if (!isSupportLanguageRubric(rubric)) return { rubric, answerLanguage: targetLanguage };
  const keyIdeas = rubric.keyIdeasByLanguage[supportLanguage];
  return keyIdeas?.length ? { rubric: { keyIdeas }, answerLanguage: supportLanguage } : null;
}

export interface RubricScore {
  readonly qualityRank: EvidenceQualityRank;
  /** Indices of key ideas that were not conveyed (drives gentle next-step hints). */
  readonly missingIdeas: readonly number[];
  /** Ids of target forms that were not used (supporting signal for parents/teachers). */
  readonly missingForms: readonly string[];
}

const defaultMeaningChecker = createLexicalMeaningChecker();

function containsPhrase(normalizedReply: string, phrase: string, lang: string): boolean {
  const target = normalizeForMeaning(phrase, lang);
  return target.length > 0 && ` ${normalizedReply} `.includes(` ${target} `);
}

function formUsed(normalizedReply: string, form: RubricTargetForm, lang: string): boolean {
  return form.accepted.some((phrase) => containsPhrase(normalizedReply, phrase, lang));
}

function toQualityRank(ideasRatio: number, formsRatio: number): EvidenceQualityRank {
  if (ideasRatio === 1 && formsRatio === 1) return 0;
  if (ideasRatio === 1 && formsRatio >= 0.5) return 1;
  if (ideasRatio >= 0.5) return 2;
  return 3;
}

async function findMissingIdeas(
  response: string,
  rubric: TaskRubric,
  lang: string,
  meaning: IMeaningCheckPort,
): Promise<number[]> {
  const results = await Promise.all(rubric.keyIdeas.map((idea) => meaning.check(response, idea, lang)));
  return results.flatMap((result, index) => (result.matches ? [] : [index]));
}

export async function scoreResponse(
  response: string,
  rubric: TaskRubric,
  lang: string,
  meaning: IMeaningCheckPort = defaultMeaningChecker,
): Promise<RubricScore> {
  if (rubric.keyIdeas.length === 0) throw new Error('A rubric needs at least one key idea');
  const missingIdeas = await findMissingIdeas(response, rubric, lang, meaning);
  const normalizedReply = normalizeForMeaning(response, lang);
  const forms = rubric.targetForms ?? [];
  const missingForms = forms.filter((form) => !formUsed(normalizedReply, form, lang)).map((form) => form.id);

  const ideasRatio = 1 - missingIdeas.length / rubric.keyIdeas.length;
  const formsRatio = forms.length === 0 ? 1 : 1 - missingForms.length / forms.length;
  return { qualityRank: toQualityRank(ideasRatio, formsRatio), missingIdeas, missingForms };
}
