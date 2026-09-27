// @languagebee-mode
/**
 * LanguageBee — eight-skill profile for parents/teachers (D3/D5). Pure.
 *
 * Profile first: each skill shows its highest SECURE level, or "not yet".
 * An overall level exists only when EVERY age-applicable skill is secure, and it
 * is the lowest of those levels — never an average that hides a weaker skill.
 * Skills that cannot be assessed yet (e.g. no on-device speech) block the overall
 * level rather than being silently skipped. Never shown to children as a code.
 */
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import {
  LANGUAGE_SKILLS,
  type EvidenceRecord,
  type LanguageSkill,
  type SkillAvailability,
} from '../types/skillEvidence';
import { CEFR_LEVELS_ORDER } from '../domain/cefr';
import { summarizeSkillLevel } from './evidenceEngine';

/** Skills that do not apply yet for an age band (pre-readers). */
export const SKILLS_NOT_APPLICABLE_BY_AGE: Readonly<Partial<Record<AgeBand, readonly LanguageSkill[]>>> = {
  '3-5': ['reading', 'writtenProduction', 'writtenInteraction'],
};

/** Skills whose evidence needs the child's voice (on-device speech-to-text, D12). */
export const VOICE_SKILLS: readonly LanguageSkill[] = ['spokenProduction', 'spokenInteraction'];

export interface ProfileContext {
  readonly ageBand: AgeBand;
  /** On-device speech-to-text is available on this learner's device. */
  readonly voiceInputAvailable: boolean;
}

export interface SkillProfileEntry {
  readonly skill: LanguageSkill;
  readonly availability: SkillAvailability;
  /** Highest level at which the skill is secure, or null ("not yet"). */
  readonly secureLevel: CEFRLevel | null;
}

export interface SkillProfile {
  readonly entries: readonly SkillProfileEntry[];
  /** Lowest secure level across all applicable skills; null unless every one is secure. */
  readonly overallLevel: CEFRLevel | null;
  /** Skills sharing the highest secure level (empty until something is secure). */
  readonly strongest: readonly LanguageSkill[];
  /** Available skill furthest behind the strongest, to grow next; null when nothing stands out. */
  readonly growingNext: LanguageSkill | null;
}

export function skillAvailability(skill: LanguageSkill, context: ProfileContext): SkillAvailability {
  if (SKILLS_NOT_APPLICABLE_BY_AGE[context.ageBand]?.includes(skill)) return 'notApplicableForAge';
  if (VOICE_SKILLS.includes(skill) && !context.voiceInputAvailable) return 'notYetAssessable';
  return 'available';
}

function rank(level: CEFRLevel | null): number {
  return level === null ? -1 : CEFR_LEVELS_ORDER.indexOf(level);
}

export function highestSecureLevel(records: readonly EvidenceRecord[], skill: LanguageSkill): CEFRLevel | null {
  const secure = CEFR_LEVELS_ORDER.filter((level) => summarizeSkillLevel(records, skill, level).status === 'secure');
  return secure[secure.length - 1] ?? null;
}

function overallLevel(applicable: readonly SkillProfileEntry[]): CEFRLevel | null {
  if (applicable.length === 0 || applicable.some((e) => e.secureLevel === null)) return null;
  const lowest = Math.min(...applicable.map((e) => rank(e.secureLevel)));
  return CEFR_LEVELS_ORDER[lowest];
}

function strongestSkills(entries: readonly SkillProfileEntry[]): LanguageSkill[] {
  const top = Math.max(-1, ...entries.map((e) => rank(e.secureLevel)));
  return top < 0 ? [] : entries.filter((e) => rank(e.secureLevel) === top).map((e) => e.skill);
}

function growingNextSkill(entries: readonly SkillProfileEntry[], strongest: readonly LanguageSkill[]): LanguageSkill | null {
  if (strongest.length === 0) return null;
  const candidates = entries.filter((e) => e.availability === 'available' && !strongest.includes(e.skill));
  if (candidates.length === 0) return null;
  const lowest = Math.min(...candidates.map((e) => rank(e.secureLevel)));
  return candidates.find((e) => rank(e.secureLevel) === lowest)?.skill ?? null;
}

export function buildSkillProfile(records: readonly EvidenceRecord[], context: ProfileContext): SkillProfile {
  const entries: SkillProfileEntry[] = LANGUAGE_SKILLS.map((skill) => {
    const availability = skillAvailability(skill, context);
    const secureLevel = availability === 'notApplicableForAge' ? null : highestSecureLevel(records, skill);
    return { skill, availability, secureLevel };
  });
  const applicable = entries.filter((e) => e.availability !== 'notApplicableForAge');
  const strongest = strongestSkills(applicable);
  return {
    entries,
    overallLevel: overallLevel(applicable),
    strongest,
    growingNext: growingNextSkill(applicable, strongest),
  };
}
