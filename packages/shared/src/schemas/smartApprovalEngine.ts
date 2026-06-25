/**
 * Smart Approval Engine for EQ Question Uploads.
 *
 * Runs a multi-layered validation on the submitted question payload.
 * If all checks pass, the question is auto-approved (status = 'active').
 * If any check fails, the question is placed in 'pending' (status = 'draft', is_approved = false)
 * with failure reasons recorded in `question_data._autoReview`.
 *
 * This engine is MODULE-AGNOSTIC and can be reused by any pillar (LOGIC, CREATIVITY, EXEC)
 * by swapping the `ModuleValidationConfig` passed in.
 *
 * NEVER writes to child progress tables.
 *
 * @module @pequemente/shared/schemas/smartApprovalEngine
 */

import {
  BLOOM_GATING_BY_AGE,
  isBloomAllowedForAge,
} from '../types/bloom';
import { isLocalizationComplete } from '../types/localizedString';
import type { LocalizedString } from '../types/localizedString';
import type { AgeBand } from '../types/question';
import type { BloomLevel } from '../types/bloom';

// ── Module-agnostic config ─────────────────────────────────────────────────────

/** Configuration per module so the same engine works for EQ, LOGIC, CREATIVITY, etc. */
export interface ModuleValidationConfig {
  /** Name of the module (for error messages) */
  moduleName: string;
  /** Max choices allowed per age band */
  maxChoicesByAge: Record<string, number>;
  /** Age bands that require a reflection block */
  reflectionRequiredBands: readonly string[];
  /** Allowed sub-skills for this module */
  allowedSubSkills: readonly string[];
  /** Banned words/phrases that must not appear in child-facing text */
  bannedPatterns: readonly RegExp[];
}

/** Default EQ module config */
export const EQ_VALIDATION_CONFIG: ModuleValidationConfig = {
  moduleName: 'Think-Feel (EQ)',
  maxChoicesByAge: { '3-5': 3, '6-7': 4, '8-10': 4, '11-13': 5, '14-18': 5 },
  reflectionRequiredBands: ['8-10', '11-13', '14-18'],
  allowedSubSkills: [
    'EQ_EMOTION_AWARENESS', 'EQ_SELF_AWARENESS', 'EQ_EMOTION_UNDERSTANDING',
    'EQ_SELF_REGULATION', 'EQ_EMPATHY', 'EQ_SOCIAL_SKILLS',
    'EQ_CONFLICT_RESOLUTION', 'EQ_RELATIONSHIPS', 'EQ_ETHICS', 'EQ_RESILIENCE',
  ],
  bannedPatterns: [
    /\bwrong\b/i,
    /\bincorrect\b/i,
    /\bgame\s*over\b/i,
    /\bbad\s*choice\b/i,
    /\bisCorrect\b/,
  ],
};

// ── Review result ──────────────────────────────────────────────────────────────

export interface ReviewCheckResult {
  /** Check identifier */
  check: string;
  /** Pass/fail */
  passed: boolean;
  /** Human-readable reason if failed */
  reason?: string;
  /** Severity: 'block' stops auto-approve, 'warn' is informational */
  severity: 'block' | 'warn';
}

export interface AutoReviewResult {
  /** Whether the question passed auto-review */
  approved: boolean;
  /** All check results */
  checks: ReviewCheckResult[];
  /** Summary of failures */
  failures: string[];
  /** Timestamp of review */
  reviewedAt: string;
}

// ── Helper: extract all child-facing text from question_data ───────────────────

function extractChildFacingText(questionData: Record<string, unknown>): string[] {
  const texts: string[] = [];

  const extractLS = (val: unknown): void => {
    if (!val || typeof val !== 'object') return;
    const obj = val as Record<string, unknown>;
    if (typeof obj.en === 'string') texts.push(obj.en);
    if (typeof obj.hi === 'string') texts.push(obj.hi);
    if (typeof obj.es === 'string') texts.push(obj.es);
  };

  // Scenario setup
  const scenario = questionData.scenario as Record<string, unknown> | undefined;
  if (scenario) extractLS(scenario.setup);

  // Challenge
  extractLS(questionData.challenge);

  // Choices
  const choices = questionData.choices as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(choices)) {
    for (const choice of choices) {
      extractLS(choice.action);
      const consequence = choice.consequence as Record<string, unknown> | undefined;
      if (consequence) {
        extractLS(consequence.immediate);
        extractLS(consequence.longTermHint);
      }
    }
  }

  // Reflection
  const reflection = questionData.reflection as Record<string, unknown> | undefined;
  if (reflection) {
    extractLS(reflection.prompt);
    extractLS(reflection.insightToReveal);
  }

  return texts;
}

function checkLocalized(val: unknown, fieldName: string): ReviewCheckResult {
  if (!val || typeof val !== 'object') {
    return { check: `locale:${fieldName}`, passed: false, reason: `${fieldName} is missing`, severity: 'block' };
  }
  const obj = val as Record<string, string>;
  const asLS: LocalizedString = { en: obj.en ?? '', hi: obj.hi, es: obj.es };
  if (!isLocalizationComplete(asLS)) {
    const missing = ['en', 'hi', 'es'].filter(k => !obj[k]?.trim());
    return {
      check: `locale:${fieldName}`,
      passed: false,
      reason: `${fieldName} missing locales: ${missing.join(', ')}`,
      severity: 'block',
    };
  }
  return { check: `locale:${fieldName}`, passed: true, severity: 'block' };
}

// ── Main engine ────────────────────────────────────────────────────────────────

/**
 * Run the Smart Approval Engine on a question upload payload.
 *
 * @param payload  The full upload payload (ageBand, subSkill, bloomLevel, questionData, etc.)
 * @param config   Module-specific validation config.
 * @returns AutoReviewResult with pass/fail and detailed check results.
 */
export function runSmartApproval(
  payload: Record<string, unknown>,
  config: ModuleValidationConfig = EQ_VALIDATION_CONFIG,
): AutoReviewResult {
  const checks: ReviewCheckResult[] = [];
  const ageBand = payload.ageBand as string;
  const subSkill = payload.subSkill as string;
  const bloomLevel = payload.bloomLevel as string;
  const competencyId = payload.competencyId as string;
  const questionData = payload.questionData as Record<string, unknown> | undefined;

  // ── 1. Required fields present ──────────────────────────────────────────────

  checks.push({
    check: 'required:ageBand',
    passed: !!ageBand,
    reason: !ageBand ? 'ageBand is missing' : undefined,
    severity: 'block',
  });

  checks.push({
    check: 'required:subSkill',
    passed: !!subSkill,
    reason: !subSkill ? 'subSkill is missing' : undefined,
    severity: 'block',
  });

  checks.push({
    check: 'required:bloomLevel',
    passed: !!bloomLevel,
    reason: !bloomLevel ? 'bloomLevel is missing' : undefined,
    severity: 'block',
  });

  checks.push({
    check: 'required:questionData',
    passed: !!questionData,
    reason: !questionData ? 'questionData is missing' : undefined,
    severity: 'block',
  });

  if (!questionData) {
    return buildResult(checks);
  }

  // ── 2. isCorrect prohibition ────────────────────────────────────────────────

  const rawJSON = JSON.stringify(payload);
  const hasIsCorrect = /"isCorrect"/.test(rawJSON);
  checks.push({
    check: 'prohibited:isCorrect',
    passed: !hasIsCorrect,
    reason: hasIsCorrect ? 'Payload contains forbidden "isCorrect" field. Use qualityRank (0-3).' : undefined,
    severity: 'block',
  });

  // ── 3. SubSkill allowed for module ──────────────────────────────────────────

  const subSkillAllowed = config.allowedSubSkills.includes(subSkill);
  checks.push({
    check: 'taxonomy:subSkill',
    passed: subSkillAllowed,
    reason: !subSkillAllowed ? `subSkill "${subSkill}" is not in ${config.moduleName} taxonomy` : undefined,
    severity: 'block',
  });

  // ── 4. Bloom × Age gating ──────────────────────────────────────────────────

  const bloomAllowed = ageBand && bloomLevel
    ? isBloomAllowedForAge(bloomLevel as BloomLevel, ageBand as AgeBand)
    : false;
  checks.push({
    check: 'bloom:ageGate',
    passed: bloomAllowed,
    reason: !bloomAllowed && ageBand && bloomLevel
      ? `Bloom "${bloomLevel}" not allowed for age ${ageBand}. Allowed: ${(BLOOM_GATING_BY_AGE[ageBand as AgeBand] ?? []).join(', ')}`
      : undefined,
    severity: 'block',
  });

  // ── 5. competencyId prefix ──────────────────────────────────────────────────

  const prefixOk = competencyId && subSkill ? competencyId.startsWith(subSkill + '.') : false;
  checks.push({
    check: 'taxonomy:competencyId',
    passed: !!prefixOk,
    reason: !prefixOk ? `competencyId must start with "${subSkill}."` : undefined,
    severity: 'warn', // non-blocking warning
  });

  // ── 6. Localization checks ──────────────────────────────────────────────────

  const scenario = questionData.scenario as Record<string, unknown> | undefined;
  if (scenario) checks.push(checkLocalized(scenario.setup, 'scenario.setup'));
  checks.push(checkLocalized(questionData.challenge, 'challenge'));

  const choices = questionData.choices as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(choices)) {
    choices.forEach((c, i) => {
      checks.push(checkLocalized(c.action, `choices[${i}].action`));
      const consequence = c.consequence as Record<string, unknown> | undefined;
      if (consequence) {
        checks.push(checkLocalized(consequence.immediate, `choices[${i}].consequence.immediate`));
      }
    });
  }

  // ── 7. Choice count ────────────────────────────────────────────────────────

  const choiceCount = Array.isArray(choices) ? choices.length : 0;
  const maxChoices = config.maxChoicesByAge[ageBand] ?? 5;
  checks.push({
    check: 'choices:minCount',
    passed: choiceCount >= 2,
    reason: choiceCount < 2 ? `Minimum 2 choices required, got ${choiceCount}` : undefined,
    severity: 'block',
  });
  checks.push({
    check: 'choices:maxCount',
    passed: choiceCount <= maxChoices,
    reason: choiceCount > maxChoices ? `Max ${maxChoices} choices for age ${ageBand}, got ${choiceCount}` : undefined,
    severity: 'block',
  });

  // ── 8. qualityRank + helpfulness on every choice ───────────────────────────

  if (Array.isArray(choices)) {
    choices.forEach((c, i) => {
      const qr = c.qualityRank;
      const h = c.helpfulness;
      checks.push({
        check: `choices[${i}]:qualityRank`,
        passed: typeof qr === 'number' && [0, 1, 2, 3].includes(qr),
        reason: typeof qr !== 'number' || ![0, 1, 2, 3].includes(qr)
          ? `choices[${i}].qualityRank must be 0-3, got ${qr}`
          : undefined,
        severity: 'block',
      });
      checks.push({
        check: `choices[${i}]:helpfulness`,
        passed: typeof h === 'number' && [1, 2, 3, 4, 5].includes(h),
        reason: typeof h !== 'number' || ![1, 2, 3, 4, 5].includes(h)
          ? `choices[${i}].helpfulness must be 1-5, got ${h}`
          : undefined,
        severity: 'block',
      });
    });
  }

  // ── 9. Reflection required for older bands ─────────────────────────────────

  const needsReflection = config.reflectionRequiredBands.includes(ageBand);
  const hasReflection = !!questionData.reflection;
  if (needsReflection) {
    checks.push({
      check: 'reflection:required',
      passed: hasReflection,
      reason: !hasReflection ? `Reflection is required for age band "${ageBand}"` : undefined,
      severity: 'block',
    });
    if (hasReflection) {
      const reflection = questionData.reflection as Record<string, unknown>;
      checks.push(checkLocalized(reflection.prompt, 'reflection.prompt'));
      checks.push(checkLocalized(reflection.insightToReveal, 'reflection.insightToReveal'));
    }
  }

  // ── 10. Banned-word scan on child-facing text ──────────────────────────────

  const allText = extractChildFacingText(questionData);
  for (const pattern of config.bannedPatterns) {
    const match = allText.find(t => pattern.test(t));
    checks.push({
      check: `banned:${pattern.source}`,
      passed: !match,
      reason: match ? `Child-facing text contains banned pattern "${pattern.source}": "${match.substring(0, 50)}…"` : undefined,
      severity: 'block',
    });
  }


  return buildResult(checks);
}

function buildResult(checks: ReviewCheckResult[]): AutoReviewResult {
  const failures = checks
    .filter(c => !c.passed && c.severity === 'block')
    .map(c => c.reason ?? c.check);
  return {
    approved: failures.length === 0,
    checks,
    failures,
    reviewedAt: new Date().toISOString(),
  };
}

