// @languagebee-mode
/**
 * LanguageBee — Grammar selection engine (PURE).
 *
 * Picks grammar concepts + practice items for a session by target language,
 * CEFR level, and age band. NO React / DOM / IO / Date / Math.random — selection
 * is deterministic so it is unit-testable and replay-safe. Choice shuffling is a
 * UI concern (mirrors the vocab games).
 *
 * Age gating is DATA-DRIVEN: a concept is eligible only when the age band can
 * access its CEFR level AND the band is listed in the concept's `ageBands`. A2
 * grammar is authored for ages 8+, so 3–7 learners never receive it (Bloom
 * ANALYZE gate + working-memory limits).
 *
 * @see types/languageBeeGrammar.ts — GrammarConcept contract
 * @see data/grammar/es/index.ts — ES_GRAMMAR_CONCEPTS aggregator
 */
import type { GrammarConcept, GrammarPracticeItem } from '../types/languageBeeGrammar';
import { ES_GRAMMAR_CONCEPTS } from '../data/grammar/es/index';
import { FR_GRAMMAR_CONCEPTS } from '../data/grammar/fr/index';
import { AGE_BAND_CEFR_ACCESS, CEFR_LEVELS_ORDER } from '../domain/cefr';
import type { TargetLanguage, CEFRLevel } from '@pequemente/shared/types/languagebee';

/** One practice item paired with its parent concept context. */
export interface GrammarSessionItem {
  readonly conceptId: string;
  readonly topic: string;
  readonly item: GrammarPracticeItem;
}

/** Spanish + French grammar are authored; other targets fall back to vocab games. */
function conceptsForLanguage(language: TargetLanguage): readonly GrammarConcept[] {
  if (language === 'es') return ES_GRAMMAR_CONCEPTS;
  if (language === 'fr') return FR_GRAMMAR_CONCEPTS;
  return [];
}

function canAccessLevel(ageBand: string, cefr: CEFRLevel): boolean {
  return (AGE_BAND_CEFR_ACCESS[ageBand] ?? ['A1']).includes(cefr);
}

/**
 * The grammar level actually served for a requested CEFR: the highest AUTHORED
 * grammar level at or below `cefr`, walking down the canonical CEFR order.
 * Spanish grammar is authored A1–C2, so a requested C2 returns C2; a language
 * with sparser content falls back to its highest authored level at/below the
 * request instead of hitting an empty "coming soon" dead-end. Returns null when
 * nothing is authored at/below the request (e.g. an unauthored target language).
 */
export function effectiveGrammarLevel(language: TargetLanguage, cefr: CEFRLevel): CEFRLevel | null {
  const ceiling = CEFR_LEVELS_ORDER.indexOf(cefr);
  if (ceiling < 0) return null;
  const authored = new Set(conceptsForLanguage(language).map((c) => c.cefr));
  for (let i = ceiling; i >= 0; i--) {
    if (authored.has(CEFR_LEVELS_ORDER[i])) return CEFR_LEVELS_ORDER[i];
  }
  return null;
}

/**
 * Grammar concepts eligible for this learner at the given CEFR level.
 * Used for the teaching panel (explanation + worked examples).
 */
export function getGrammarConcepts(
  language: TargetLanguage,
  cefr: CEFRLevel,
  ageBand: string,
): GrammarConcept[] {
  if (!canAccessLevel(ageBand, cefr)) return [];
  const level = effectiveGrammarLevel(language, cefr);
  if (!level) return [];
  return conceptsForLanguage(language).filter(
    (c) => c.cefr === level && c.ageBands.includes(ageBand) && c.practice.length > 0,
  );
}

/**
 * Select practice items for a grammar session. Deterministic round-robin across
 * eligible concepts so a session spans multiple topics instead of drilling one.
 * Returns at most `count` items (default = all eligible items).
 */
export function getGrammarByTarget(
  language: TargetLanguage,
  cefr: CEFRLevel,
  ageBand: string,
  count?: number,
): GrammarSessionItem[] {
  const items = roundRobin(getGrammarConcepts(language, cefr, ageBand));
  return count === undefined ? items : items.slice(0, Math.max(0, count));
}

/**
 * Look up specific grammar concepts by id (Mistake Garden repair / focus mode),
 * preserving the requested order and skipping ids with no practice items or ids
 * not in this language's pool. NOT age/CEFR-gated: a repair targets exactly the
 * concept the child already missed, regardless of the current session level.
 */
export function getGrammarConceptsByIds(
  language: TargetLanguage,
  ids: readonly string[],
): GrammarConcept[] {
  const byId = new Map(conceptsForLanguage(language).map((c) => [c.conceptId, c]));
  return ids.flatMap((id) => {
    const c = byId.get(id);
    return c && c.practice.length > 0 ? [c] : [];
  });
}

/**
 * Select practice items for the given concept ids only (Mistake Garden repair).
 * Round-robins across the focused concepts so a multi-concept repair varies the
 * topic. Returns at most `count` items (default = all practice items).
 */
export function getGrammarByConceptIds(
  language: TargetLanguage,
  ids: readonly string[],
  count?: number,
): GrammarSessionItem[] {
  const items = roundRobin(getGrammarConceptsByIds(language, ids));
  return count === undefined ? items : items.slice(0, Math.max(0, count));
}

/** Interleave one item per concept per pass — topic variety before depth. */
function roundRobin(concepts: readonly GrammarConcept[]): GrammarSessionItem[] {
  const out: GrammarSessionItem[] = [];
  const maxLen = concepts.reduce((m, c) => Math.max(m, c.practice.length), 0);
  for (let i = 0; i < maxLen; i++) {
    for (const c of concepts) {
      const item = c.practice[i];
      if (item) out.push({ conceptId: c.conceptId, topic: c.topic, item });
    }
  }
  return out;
}
