import { describe, it, expect } from 'vitest';
import type { CEFRLevel } from '@pequemente/shared/types/languagebee';
import { LANGUAGE_SKILLS, type EvidenceRecord, type LanguageSkill } from '../types/skillEvidence';
import { EVIDENCE_REQUIREMENTS } from '../engine/evidenceEngine';
import {
  buildSkillProfile,
  highestSecureLevel,
  skillAvailability,
} from '../engine/skillProfile';

let seq = 0;
function rec(skill: LanguageSkill, level: CEFRLevel, localDay: string, extra: Partial<EvidenceRecord> = {}): EvidenceRecord {
  seq += 1;
  return {
    id: `e${seq}`, profileId: 'p1', targetLanguage: 'es', skill, level,
    taskId: `t${seq}`, contentId: `c${seq}`, sessionId: 's1', purpose: 'practice',
    qualityRank: 0, assisted: false, scorer: 'rules', ageBand: '8-10', bloomLevel: 'UNDERSTAND',
    taskLength: 'standard', occurredAtIso: `${localDay}T${String(seq % 24).padStart(2, '0')}:00:00.000Z`,
    localDay, ...extra,
  };
}

/** Evidence that makes `skill` secure at `level`. */
function secureAt(skill: LanguageSkill, level: CEFRLevel): EvidenceRecord[] {
  const { tasks, extendedTask } = EVIDENCE_REQUIREMENTS[level];
  const records = Array.from({ length: tasks }, (_, i) =>
    rec(skill, level, i === 0 ? '2026-10-01' : '2026-10-02', {
      taskLength: extendedTask && i === 0 ? 'extended' : 'standard',
    }));
  return [...records, rec(skill, level, '2026-10-09', { purpose: 'retentionCheck' })];
}

const all = (level: CEFRLevel, skills: readonly LanguageSkill[] = LANGUAGE_SKILLS) =>
  skills.flatMap((skill) => secureAt(skill, level));

const withVoice = { ageBand: '8-10' as const, voiceInputAvailable: true };

describe('skillAvailability', () => {
  it('marks reading and writing as not applicable for pre-readers (3–5)', () => {
    const ctx = { ageBand: '3-5' as const, voiceInputAvailable: true };
    expect(skillAvailability('reading', ctx)).toBe('notApplicableForAge');
    expect(skillAvailability('writtenProduction', ctx)).toBe('notApplicableForAge');
    expect(skillAvailability('listening', ctx)).toBe('available');
  });

  it('marks voice skills not yet assessable without on-device speech', () => {
    const ctx = { ageBand: '8-10' as const, voiceInputAvailable: false };
    expect(skillAvailability('spokenProduction', ctx)).toBe('notYetAssessable');
    expect(skillAvailability('spokenInteraction', ctx)).toBe('notYetAssessable');
    expect(skillAvailability('writtenInteraction', ctx)).toBe('available');
  });
});

describe('highestSecureLevel', () => {
  it('returns the highest secure level, independent of lower levels', () => {
    expect(highestSecureLevel(secureAt('reading', 'B1'), 'reading')).toBe('B1');
    expect(highestSecureLevel([...secureAt('reading', 'A1'), ...secureAt('reading', 'A2')], 'reading')).toBe('A2');
    expect(highestSecureLevel([], 'reading')).toBeNull();
  });
});

describe('buildSkillProfile (D5)', () => {
  it('lists all eight skills in display order', () => {
    const profile = buildSkillProfile([], withVoice);
    expect(profile.entries.map((e) => e.skill)).toEqual([...LANGUAGE_SKILLS]);
    expect(profile.overallLevel).toBeNull();
    expect(profile.strongest).toEqual([]);
    expect(profile.growingNext).toBeNull();
  });

  it('shows an overall level only when every applicable skill is secure — the lowest one', () => {
    const records = [...all('A2'), ...secureAt('reading', 'B1'), ...secureAt('listening', 'B1')];
    const profile = buildSkillProfile(records, withVoice);
    expect(profile.overallLevel).toBe('A2');
  });

  it('never over-claims: one skill without proof means no overall level', () => {
    const skills = LANGUAGE_SKILLS.filter((s) => s !== 'writtenProduction');
    const profile = buildSkillProfile(all('B1', skills), withVoice);
    expect(profile.overallLevel).toBeNull();
  });

  it('keeps voice skills in the overall rule even when not yet assessable', () => {
    const skills = LANGUAGE_SKILLS.filter((s) => s !== 'spokenProduction' && s !== 'spokenInteraction');
    const profile = buildSkillProfile(all('A1', skills), { ageBand: '8-10', voiceInputAvailable: false });
    expect(profile.overallLevel).toBeNull();
    expect(profile.entries.find((e) => e.skill === 'spokenProduction')?.availability).toBe('notYetAssessable');
  });

  it('excludes skills that do not apply for the age band', () => {
    const skills = LANGUAGE_SKILLS.filter((s) => !['reading', 'writtenProduction', 'writtenInteraction'].includes(s));
    const profile = buildSkillProfile(all('A1', skills), { ageBand: '3-5', voiceInputAvailable: true });
    expect(profile.overallLevel).toBe('A1');
    expect(profile.entries.find((e) => e.skill === 'reading')).toMatchObject({
      availability: 'notApplicableForAge', secureLevel: null,
    });
  });

  it('reports the strongest skills and the one to grow next', () => {
    const records = [
      ...secureAt('reading', 'B2'),
      ...secureAt('listening', 'B2'),
      ...secureAt('spokenProduction', 'B1'),
    ];
    const profile = buildSkillProfile(records, withVoice);
    expect(profile.strongest).toEqual(['listening', 'reading']);
    expect(profile.growingNext).toBe('writtenProduction');
  });

  it('never picks a not-yet-assessable skill as the one to grow next', () => {
    const records = LANGUAGE_SKILLS
      .filter((s) => s !== 'spokenProduction' && s !== 'spokenInteraction' && s !== 'reading')
      .flatMap((s) => secureAt(s, 'A2'))
      .concat(secureAt('reading', 'B1'));
    const profile = buildSkillProfile(records, { ageBand: '8-10', voiceInputAvailable: false });
    expect(profile.strongest).toEqual(['reading']);
    expect(profile.growingNext).toBe('listening');
  });

  it('has no "grow next" when every available skill is equally strong', () => {
    const profile = buildSkillProfile(all('A1'), withVoice);
    expect(profile.overallLevel).toBe('A1');
    expect(profile.growingNext).toBeNull();
  });
});
