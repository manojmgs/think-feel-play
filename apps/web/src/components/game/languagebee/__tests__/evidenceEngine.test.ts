import { describe, it, expect } from 'vitest';
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { EvidenceRecord } from '../types/skillEvidence';
import {
  EVIDENCE_REQUIREMENTS,
  RETENTION_DELAY_DAYS,
  addLocalDays,
  isCountableEvidence,
  summarizeSkillLevel,
} from '../engine/evidenceEngine';

let seq = 0;
function rec(overrides: Partial<EvidenceRecord> = {}): EvidenceRecord {
  seq += 1;
  const localDay = overrides.localDay ?? '2026-10-01';
  return {
    id: `e${seq}`,
    profileId: 'p1',
    targetLanguage: 'es',
    skill: 'reading',
    level: 'A1',
    taskId: `t${seq}`,
    contentId: `c${seq}`,
    sessionId: 's1',
    purpose: 'practice',
    qualityRank: 0,
    assisted: false,
    scorer: 'rules',
    ageBand: '8-10',
    bloomLevel: 'UNDERSTAND',
    taskLength: 'standard',
    occurredAtIso: `${localDay}T${String(Math.floor(seq / 60) % 24).padStart(2, '0')}:${String(seq % 60).padStart(2, '0')}:00.000Z`,
    localDay,
    ...overrides,
  };
}

/** Three distinct tasks/content over two days — meets the A1 rule. */
function meetA1(): EvidenceRecord[] {
  return [
    rec({ localDay: '2026-10-01' }),
    rec({ localDay: '2026-10-01' }),
    rec({ localDay: '2026-10-02' }),
  ];
}

const summarize = (records: EvidenceRecord[], level: CEFRLevel = 'A1') =>
  summarizeSkillLevel(records, 'reading', level);

describe('isCountableEvidence', () => {
  it('counts only unassisted attempts scored 0–1', () => {
    expect(isCountableEvidence(rec({ qualityRank: 1 }))).toBe(true);
    expect(isCountableEvidence(rec({ qualityRank: 2 }))).toBe(false);
    expect(isCountableEvidence(rec({ assisted: true }))).toBe(false);
  });

  it('treats CREATE under 8 as practice only (D2)', () => {
    expect(isCountableEvidence(rec({ bloomLevel: 'CREATE', ageBand: '6-7' as AgeBand }))).toBe(false);
    expect(isCountableEvidence(rec({ bloomLevel: 'CREATE', ageBand: '8-10' }))).toBe(true);
  });
});

describe('addLocalDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addLocalDays('2026-10-28', 7)).toBe('2026-11-04');
    expect(addLocalDays('2026-12-30', 3)).toBe('2027-01-02');
  });
});

describe('summarizeSkillLevel — statuses', () => {
  it('is exploring with no attempts', () => {
    expect(summarize([]).status).toBe('exploring');
  });

  it('is developing after any attempt, including assisted practice', () => {
    expect(summarize([rec({ assisted: true })]).status).toBe('developing');
  });

  it('meets the rule but is not secure before the re-check', () => {
    const s = summarize(meetA1());
    expect(s.status).toBe('developing');
    expect(s.requirementsMet).toBe(true);
    expect(s.retentionDueOn).toBe(addLocalDays('2026-10-02', RETENTION_DELAY_DAYS));
  });

  it('becomes secure after a successful re-check once due', () => {
    const s = summarize([...meetA1(), rec({ purpose: 'retentionCheck', localDay: '2026-10-09' })]);
    expect(s.status).toBe('secure');
  });
});

describe('summarizeSkillLevel — proof rules (D4)', () => {
  it('does not count repeats of one task', () => {
    const records = ['2026-10-01', '2026-10-02', '2026-10-03'].map((localDay) =>
      rec({ localDay, taskId: 'same', contentId: `c-${localDay}` }));
    const s = summarize(records);
    expect(s.countableTasks).toBe(1);
    expect(s.requirementsMet).toBe(false);
  });

  it('needs at least two distinct content items', () => {
    const records = meetA1().map((r) => ({ ...r, contentId: 'one-story' }));
    expect(summarize(records).requirementsMet).toBe(false);
  });

  it('needs at least two different days — one lucky day is never enough', () => {
    const records = [rec(), rec(), rec(), rec()];
    expect(summarize(records).requirementsMet).toBe(false);
  });

  it('ignores assisted and weak attempts as proof', () => {
    const records = [...meetA1().slice(0, 2), rec({ localDay: '2026-10-02', assisted: true })];
    expect(summarize(records).requirementsMet).toBe(false);
    const weak = [...meetA1().slice(0, 2), rec({ localDay: '2026-10-02', qualityRank: 2 })];
    expect(summarize(weak).requirementsMet).toBe(false);
  });

  it('requires more proof at higher levels', () => {
    expect(EVIDENCE_REQUIREMENTS.A1.tasks).toBe(3);
    expect(EVIDENCE_REQUIREMENTS.B1.tasks).toBe(4);
    expect(EVIDENCE_REQUIREMENTS.C1.tasks).toBe(5);
    const threeAtB1 = meetA1().map((r) => ({ ...r, level: 'B1' as CEFRLevel }));
    expect(summarize(threeAtB1, 'B1').requirementsMet).toBe(false);
  });

  it('requires an extended task at C1–C2', () => {
    const days = ['2026-10-01', '2026-10-01', '2026-10-02', '2026-10-02', '2026-10-03'];
    const standard = days.map((localDay) => rec({ localDay, level: 'C1' }));
    expect(summarize(standard, 'C1').requirementsMet).toBe(false);
    const withExtended = [...standard.slice(0, 4), rec({ localDay: '2026-10-03', level: 'C1', taskLength: 'extended' })];
    expect(summarize(withExtended, 'C1').requirementsMet).toBe(true);
  });

  it('counts placement answers as day-1 evidence but never secures from placement alone (D9)', () => {
    const placement = [rec({ purpose: 'placement' }), rec({ purpose: 'placement' }), rec({ purpose: 'placement' })];
    expect(summarize(placement).requirementsMet).toBe(false);
    const s = summarize([...placement, rec({ localDay: '2026-10-02' })]);
    expect(s.requirementsMet).toBe(true);
    expect(s.status).not.toBe('secure');
  });

  it('ignores other skills and levels', () => {
    const records = meetA1().map((r) => ({ ...r, skill: 'listening' as const }));
    expect(summarize(records).status).toBe('exploring');
  });
});

describe('summarizeSkillLevel — retention re-check (D4)', () => {
  it('ignores a re-check taken before it is due', () => {
    const s = summarize([...meetA1(), rec({ purpose: 'retentionCheck', localDay: '2026-10-05' })]);
    expect(s.status).toBe('developing');
    expect(s.requirementsMet).toBe(true);
  });

  it('silently returns to developing and restarts collection after a failed re-check', () => {
    const s = summarize([...meetA1(), rec({ purpose: 'retentionCheck', localDay: '2026-10-09', qualityRank: 3 })]);
    expect(s.status).toBe('developing');
    expect(s.requirementsMet).toBe(false);
    expect(s.countableTasks).toBe(0);
    expect(s.retentionDueOn).toBeNull();
  });

  it('can become secure again with fresh evidence after a failed re-check', () => {
    const fresh = [
      rec({ localDay: '2026-10-10' }),
      rec({ localDay: '2026-10-10' }),
      rec({ localDay: '2026-10-11' }),
      rec({ purpose: 'retentionCheck', localDay: '2026-10-18' }),
    ];
    const failed = rec({ purpose: 'retentionCheck', localDay: '2026-10-09', qualityRank: 3 });
    expect(summarize([...meetA1(), failed, ...fresh]).status).toBe('secure');
  });

  it('processes records in time order regardless of input order', () => {
    const records = [rec({ purpose: 'retentionCheck', localDay: '2026-10-09' }), ...meetA1()].reverse();
    expect(summarize(records).status).toBe('secure');
  });

  it('a later failed re-check after security returns the skill to developing', () => {
    const records = [
      ...meetA1(),
      rec({ purpose: 'retentionCheck', localDay: '2026-10-09' }),
      rec({ purpose: 'retentionCheck', localDay: '2026-11-09', assisted: true }),
    ];
    expect(summarize(records).status).toBe('developing');
  });
});
