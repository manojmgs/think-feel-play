// @languagebee-mode
/**
 * LanguageBee — per-skill evidence engine (D4). Pure; no React, no browser APIs.
 *
 * A skill is SECURE at a level only when, after the latest failed re-check:
 *   1. ≥ N distinct unassisted tasks at the level scored qualityRank 0–1,
 *   2. spanning ≥ 2 distinct content items,
 *   3. spanning ≥ 2 learner-local days,
 *   4. (C1–C2) including ≥ 1 extended task,
 *   5. and a retention re-check ≥ 7 days after the rule was met also scored 0–1.
 * A failed re-check silently returns the skill to "developing" and restarts
 * collection — never a demotion, never shown as a loss.
 *
 * Thresholds are PROVISIONAL and must be calibrated in the teacher-rated pilot (D16).
 */
import type { CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { EvidenceRecord, LanguageSkill, SkillLevelStatus } from '../types/skillEvidence';
import { isLanguageBloomEvidenceEligible } from './bloom';

interface LevelRequirement {
  readonly tasks: number;
  readonly extendedTask: boolean;
}

export const EVIDENCE_REQUIREMENTS: Readonly<Record<CEFRLevel, LevelRequirement>> = {
  A1: { tasks: 3, extendedTask: false },
  A2: { tasks: 3, extendedTask: false },
  B1: { tasks: 4, extendedTask: false },
  B2: { tasks: 4, extendedTask: false },
  C1: { tasks: 5, extendedTask: true },
  C2: { tasks: 5, extendedTask: true },
};

export const MIN_DISTINCT_CONTENT = 2;
export const MIN_DISTINCT_DAYS = 2;
export const RETENTION_DELAY_DAYS = 7;
export const MAX_COUNTABLE_QUALITY_RANK = 1;

export interface SkillLevelEvidenceSummary {
  readonly skill: LanguageSkill;
  readonly level: CEFRLevel;
  readonly status: SkillLevelStatus;
  readonly countableTasks: number;
  readonly requiredTasks: number;
  readonly distinctContent: number;
  readonly distinctDays: number;
  readonly hasExtendedTask: boolean;
  /** Collection rule met and awaiting (or passed) the re-check. */
  readonly requirementsMet: boolean;
  /** Learner-local day the retention re-check becomes due; null until the rule is met. */
  readonly retentionDueOn: string | null;
}

/** Proof-eligible: unassisted, scored 0–1, and Bloom-eligible for the child's age (D2). */
export function isCountableEvidence(record: EvidenceRecord): boolean {
  return !record.assisted
    && record.qualityRank <= MAX_COUNTABLE_QUALITY_RANK
    && isLanguageBloomEvidenceEligible(record.bloomLevel, record.ageBand);
}

/** Adds whole days to a YYYY-MM-DD learner-local day. */
export function addLocalDays(localDay: string, days: number): string {
  const [year, month, day] = localDay.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

interface EvidencePool {
  readonly tasks: Set<string>;
  readonly content: Set<string>;
  readonly days: Set<string>;
  extended: boolean;
}

type Phase = 'collecting' | 'awaitingRetention' | 'secure';

interface EngineState {
  phase: Phase;
  pool: EvidencePool;
  retentionDueOn: string | null;
}

function emptyPool(): EvidencePool {
  return { tasks: new Set(), content: new Set(), days: new Set(), extended: false };
}

function addToPool(pool: EvidencePool, record: EvidenceRecord): void {
  pool.tasks.add(record.taskId);
  pool.content.add(record.contentId);
  pool.days.add(record.localDay);
  pool.extended = pool.extended || record.taskLength === 'extended';
}

function poolMeets(pool: EvidencePool, requirement: LevelRequirement): boolean {
  return pool.tasks.size >= requirement.tasks
    && pool.content.size >= MIN_DISTINCT_CONTENT
    && pool.days.size >= MIN_DISTINCT_DAYS
    && (!requirement.extendedTask || pool.extended);
}

function isDueRetentionCheck(state: EngineState, record: EvidenceRecord): boolean {
  return state.phase !== 'collecting'
    && record.purpose === 'retentionCheck'
    && state.retentionDueOn !== null
    && record.localDay >= state.retentionDueOn;
}

function applyRetentionCheck(state: EngineState, record: EvidenceRecord): void {
  if (isCountableEvidence(record)) {
    state.phase = 'secure';
    return;
  }
  state.phase = 'collecting';
  state.pool = emptyPool();
  state.retentionDueOn = null;
}

function applyRecord(state: EngineState, record: EvidenceRecord, requirement: LevelRequirement): void {
  if (isDueRetentionCheck(state, record)) {
    applyRetentionCheck(state, record);
    return;
  }
  if (state.phase !== 'collecting' || !isCountableEvidence(record)) return;
  addToPool(state.pool, record);
  if (poolMeets(state.pool, requirement)) {
    state.phase = 'awaitingRetention';
    state.retentionDueOn = addLocalDays(record.localDay, RETENTION_DELAY_DAYS);
  }
}

function toStatus(phase: Phase, attempts: number): SkillLevelStatus {
  if (phase === 'secure') return 'secure';
  return attempts > 0 ? 'developing' : 'exploring';
}

/** Evidence state of one skill at one level, from that learner's append-only records. */
export function summarizeSkillLevel(
  records: readonly EvidenceRecord[],
  skill: LanguageSkill,
  level: CEFRLevel,
): SkillLevelEvidenceSummary {
  const requirement = EVIDENCE_REQUIREMENTS[level];
  const relevant = records
    .filter((r) => r.skill === skill && r.level === level)
    .sort((a, b) => a.occurredAtIso.localeCompare(b.occurredAtIso));
  const state: EngineState = { phase: 'collecting', pool: emptyPool(), retentionDueOn: null };
  for (const record of relevant) applyRecord(state, record, requirement);

  return {
    skill,
    level,
    status: toStatus(state.phase, relevant.length),
    countableTasks: state.pool.tasks.size,
    requiredTasks: requirement.tasks,
    distinctContent: state.pool.content.size,
    distinctDays: state.pool.days.size,
    hasExtendedTask: state.pool.extended,
    requirementsMet: state.phase !== 'collecting',
    retentionDueOn: state.retentionDueOn,
  };
}
