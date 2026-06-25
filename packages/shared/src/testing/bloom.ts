/**
 * Bloom Layer — reusable test assertions.
 *
 * Drop into any module's `__tests__/content.compliance.test.ts` to validate
 * `competencyId` + `bloomLevel` on its question bank.
 *
 * During Phase 2-3 rollout the assertions support a lenient mode
 * (`allowMissing: true`) so modules can opt in incrementally without
 * breaking the build. Phase 4 flips every module to strict.
 *
 * Spec: doc/BLOOM_TAXONOMY_LAYER.md
 *
 * @example
 *   import { assertBloomCompliance } from '@pequemente/shared/testing/bloom';
 *   import allQuestions from '../data';
 *
 *   describe('Bloom compliance', () => {
 *     assertBloomCompliance(allQuestions, { strict: false }); // Phase 2/3
 *   });
 *
 * @module @pequemente/shared/testing/bloom
 */
import { describe, expect, it } from 'vitest';
import {
  BLOOM_LEVELS,
  BLOOM_GATING_BY_AGE,
  isBloomAllowedForAge,
  type BloomLevel,
} from '../types/bloom';
import type { AgeBand } from '../types/question';

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * Minimal shape every question must expose for Bloom compliance.
 * Module-specific fields are ignored.
 */
export interface BloomTaggedQuestion {
  id: string;
  ageBand: AgeBand | string;
  subSkill?: string;
  subSkillId?: string;
  mainSkill?: string;
  competencyId?: string;
  bloomLevel?: BloomLevel | string;
}

/** Minimal competency shape (matches taxonomy `competencies[]` entries). */
export interface BloomCompetency {
  id: string;
  name?: string;
  bloomLevels: readonly string[];
}

/** Minimal taxonomy shape (matches `skill-taxonomy.master.json`). */
export interface BloomTaxonomy {
  subSkills: Record<string, { competencies?: BloomCompetency[]; minAge?: number; maxAge?: number }>;
}

export interface BloomComplianceOptions {
  /**
   * If true, every question MUST declare competencyId + bloomLevel.
   * If false, untagged questions are reported but don't fail (Phase 2/3 mode).
   */
  strict?: boolean;
  /** Taxonomy to validate competency IDs against. Required for strict mode. */
  taxonomy?: BloomTaxonomy;
  /**
   * Minimum questions required per (competencyId × bloomLevel × ageBand) triple.
   * Default 2 per `BLOOM_TAXONOMY_LAYER.md §5`.
   */
  minPerTriple?: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSubSkill(q: BloomTaggedQuestion): string | undefined {
  return q.subSkill ?? q.subSkillId ?? q.mainSkill;
}

const FORBIDDEN_BY_AGE: Array<{ level: BloomLevel; bands: AgeBand[] }> = [
  { level: 'CREATE',   bands: ['3-5', '6-7', '8-10', '11-13'] },
  { level: 'EVALUATE', bands: ['3-5', '6-7', '8-10'] },
  { level: 'ANALYZE',  bands: ['3-5', '6-7'] },
  { level: 'APPLY',    bands: ['3-5'] },
];

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Runs the standard Bloom compliance suite against a question bank.
 *
 * Idiomatic usage inside any module's `content.compliance.test.ts`:
 *   describe('Bloom Layer', () => {
 *     assertBloomCompliance(allModuleQuestions, { strict: false });
 *   });
 *
 * Wraps each assertion in its own `it()` so failures localise per rule.
 */
export function assertBloomCompliance(
  questions: readonly BloomTaggedQuestion[],
  opts: BloomComplianceOptions = {},
): void {
  const { strict = false, taxonomy, minPerTriple = 2 } = opts;
  const tagged = questions.filter((q) => q.competencyId && q.bloomLevel);

  it('every question declares competencyId AND bloomLevel', () => {
    const missing = questions.filter((q) => !q.competencyId || !q.bloomLevel);
    if (strict) {
      expect(missing, `${missing.length} untagged questions`).toHaveLength(0);
    } else if (missing.length > 0) {
      // eslint-disable-next-line no-console
      console.warn(
        `[bloom-compliance] WARN: ${missing.length}/${questions.length} questions missing competencyId/bloomLevel (Phase 2/3 lenient).`,
      );
    }
  });

  it('every declared bloomLevel is a valid Bloom level', () => {
    tagged.forEach((q) => {
      expect(BLOOM_LEVELS, `q=${q.id}`).toContain(q.bloomLevel as BloomLevel);
    });
  });

  it('every declared bloomLevel is permitted for the question ageBand', () => {
    tagged.forEach((q) => {
      const allowed = isBloomAllowedForAge(q.bloomLevel as BloomLevel, q.ageBand as AgeBand);
      expect(allowed, `q=${q.id} bloom=${q.bloomLevel} age=${q.ageBand}`).toBe(true);
    });
  });

  if (taxonomy) {
    it('every competencyId is declared in the taxonomy for its sub-skill', () => {
      tagged.forEach((q) => {
        const sub = getSubSkill(q);
        expect(sub, `q=${q.id} missing subSkill`).toBeTruthy();
        const subDef = taxonomy.subSkills[sub as string];
        expect(subDef, `unknown sub-skill ${sub}`).toBeTruthy();
        const comp = subDef.competencies?.find((c) => c.id === q.competencyId);
        expect(comp, `q=${q.id} unknown competency ${q.competencyId}`).toBeTruthy();
      });
    });

    it("every bloomLevel is in its competency's declared bloomLevels[]", () => {
      tagged.forEach((q) => {
        const sub = getSubSkill(q);
        const subDef = taxonomy.subSkills[sub as string];
        const comp = subDef?.competencies?.find((c) => c.id === q.competencyId);
        if (!comp) return; // already failed above
        expect(comp.bloomLevels, `q=${q.id}`).toContain(q.bloomLevel as string);
      });
    });
  }

  if (strict) {
    it(`≥${minPerTriple} questions per (competencyId × bloomLevel × ageBand) triple`, () => {
      const counts = new Map<string, number>();
      tagged.forEach((q) => {
        const k = `${q.competencyId}|${q.bloomLevel}|${q.ageBand}`;
        counts.set(k, (counts.get(k) ?? 0) + 1);
      });
      counts.forEach((n, k) => {
        expect(n, `triple "${k}" has only ${n}`).toBeGreaterThanOrEqual(minPerTriple);
      });
    });
  }
}

/**
 * Hard-gate enforcement: NEVER serve a Bloom level above the cognitive ceiling
 * for the age band. Always strict — these are pedagogical safety rules.
 */
export function assertBloomAgeGates(questions: readonly BloomTaggedQuestion[]): void {
  describe('Bloom × Age — hard gates (never violate)', () => {
    FORBIDDEN_BY_AGE.forEach(({ level, bands }) => {
      bands.forEach((band) => {
        it(`No ${level} questions for age ${band}`, () => {
          const violators = questions.filter(
            (q) => q.ageBand === band && q.bloomLevel === level,
          );
          expect(violators, `Found ${violators.length} ${level}@${band}`).toHaveLength(0);
        });
      });
    });
  });
}

/**
 * Distribution health check — at least N distinct Bloom levels appear
 * for an age band, given the band has ≥N eligible levels.
 */
export function assertBloomDistribution(
  questions: readonly BloomTaggedQuestion[],
  opts: { minDistinctLevels?: number } = {},
): void {
  const { minDistinctLevels = 2 } = opts;
  describe('Bloom distribution per age band', () => {
    (Object.keys(BLOOM_GATING_BY_AGE) as AgeBand[]).forEach((band) => {
      const eligible = BLOOM_GATING_BY_AGE[band];
      const target = Math.min(minDistinctLevels, eligible.length);
      it(`age ${band} uses ≥${target} distinct Bloom levels`, () => {
        const used = new Set(
          questions
            .filter((q) => q.ageBand === band && q.bloomLevel)
            .map((q) => q.bloomLevel as BloomLevel),
        );
        if (used.size === 0) return; // no questions for band — skip
        expect(used.size).toBeGreaterThanOrEqual(target);
      });
    });
  });
}

