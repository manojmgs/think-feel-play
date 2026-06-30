// @languagebee-mode
/**
 * LanguageBee — French grammar content compliance.
 *
 * Auto-grades every AUTHORED French grammar concept against the structural +
 * pedagogy contract. Empty skeletons are skipped, so the suite stays green as
 * topics are authored one at a time.
 *
 * Mirrors grammarContent.compliance.test.ts (Spanish) but keyed to the `fr`
 * barrel and `grammar-fr-*` conceptId / targetLanguage 'fr'.
 *
 * What it CANNOT check (still needs human review):
 *   - whether a mistakeType is semantically the right one for an item
 *   - whether support translations are accurate
 *   - shame-free tone beyond the curated banned-word scan
 */
import { describe, it, expect } from 'vitest';
import * as frGrammar from '../data/grammar/fr/index';
import type { GrammarConcept, GrammarMistakeType } from '../types/languageBeeGrammar';

const VALID_CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const VALID_AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'];
const VALID_MISTAKE_TYPES: GrammarMistakeType[] = [
  'recall',
  'meaning',
  'pronunciation',
  'word-order',
  'gender-article',
  'false-friend',
  'comprehension',
];
const SUPPORT_KEYS = ['en', 'es', 'fr', 'de', 'hi'] as const;

const EXAMPLE_COUNT = 4;
const PRACTICE_COUNT = 10;
const MAX_OPTIONS = 4; // answer + up to 3 distractors

/**
 * Curated shame-word scan (EN support text only — that is where shaming framing
 * appears).
 */
const BANNED = /\b(wrong|incorrect|stupid|dumb|oops|game over|failure)\b/i;

/** Collect every authored concept from the fr barrel (skeletons are empty). */
const concepts: GrammarConcept[] = Object.values(frGrammar)
  .filter(Array.isArray)
  .flat()
  .filter(
    (c): c is GrammarConcept =>
      !!c && typeof c === 'object' && 'schemaVersion' in c,
  );

describe('fr grammar content — compliance', () => {
  it('finds at least one authored concept', () => {
    expect(concepts.length).toBeGreaterThan(0);
  });

  describe.each(concepts.map((c) => [c.conceptId, c] as const))(
    '%s',
    (_id, concept) => {
      it('has a well-formed conceptId matching cefr + topic', () => {
        const cefrLower = concept.cefr.toLowerCase();
        expect(concept.conceptId).toBe(
          `grammar-fr-${cefrLower}-${concept.topic}`,
        );
      });

      it('has valid cefr, targetLanguage and ageBands', () => {
        expect(VALID_CEFR).toContain(concept.cefr);
        expect(concept.targetLanguage).toBe('fr');
        expect(concept.ageBands.length).toBeGreaterThan(0);
        for (const band of concept.ageBands) {
          expect(VALID_AGE_BANDS).toContain(band);
        }
      });

      it('has fully-localized title and explanation (en/es/fr/de/hi)', () => {
        for (const field of [concept.title, concept.explanation]) {
          for (const key of SUPPORT_KEYS) {
            expect((field as Record<string, string>)[key]?.trim()).toBeTruthy();
          }
        }
      });

      it(`has exactly ${EXAMPLE_COUNT} examples with sequential ids`, () => {
        expect(concept.examples).toHaveLength(EXAMPLE_COUNT);
        concept.examples.forEach((ex, i) => {
          expect(ex.id).toBe(`ex-${i + 1}`);
          expect(ex.target.trim()).toBeTruthy();
        });
      });

      it(`has exactly ${PRACTICE_COUNT} practice items with sequential, unique ids`, () => {
        expect(concept.practice).toHaveLength(PRACTICE_COUNT);
        const ids = concept.practice.map((p) => p.id);
        expect(new Set(ids).size).toBe(PRACTICE_COUNT);
        concept.practice.forEach((p, i) => {
          expect(p.id).toBe(`${concept.topic}-${i + 1}`);
        });
      });

      it('practice items are well-formed (options <= 4, valid mistakeType, answer not a distractor)', () => {
        for (const p of concept.practice) {
          for (const key of SUPPORT_KEYS) {
            expect((p.prompt as Record<string, string>)[key]?.trim()).toBeTruthy();
          }
          expect(p.answer.trim()).toBeTruthy();
          expect(p.distractors.length).toBeGreaterThanOrEqual(1);
          expect(1 + p.distractors.length).toBeLessThanOrEqual(MAX_OPTIONS);
          expect(p.distractors).not.toContain(p.answer);
          expect(new Set(p.distractors).size).toBe(p.distractors.length);
          expect(VALID_MISTAKE_TYPES).toContain(p.mistakeType);
        }
      });

      it('optional gloss (when present) is fully localized and keeps the blank', () => {
        for (const p of concept.practice) {
          if (!p.gloss) continue;
          for (const key of SUPPORT_KEYS) {
            const text = (p.gloss as Record<string, string>)[key];
            expect(text?.trim()).toBeTruthy();
            expect(text).toContain('____');
          }
        }
      });

      it('contains no shaming language in EN support text', () => {
        const enText = [
          concept.title.en,
          concept.explanation.en,
          ...concept.practice.map((p) => p.prompt.en),
        ].join(' \u2022 ');
        expect(enText).not.toMatch(BANNED);
      });
    },
  );
});
