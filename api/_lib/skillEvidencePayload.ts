/**
 * LanguageBee skill-evidence payload validation + row mapping (D4/D13).
 * Server-side: never trust client shape. Pure — no I/O.
 */
import {
  LANGUAGE_SKILLS,
  type EvidenceRecord,
} from '../../apps/web/src/components/game/languagebee/types/skillEvidence';
import { CEFR_LEVELS_ORDER } from '../../apps/web/src/components/game/languagebee/domain/cefr';
import { AGE_BAND_ORDER } from '../../packages/config/src/ageBands';
import { BLOOM_LEVELS } from '../../packages/shared/src/types/bloom';

export const MAX_EVIDENCE_RECORDS_PER_REQUEST = 100;

export interface EvidenceRow {
  id: string;
  child_profile_id: string;
  target_language: string;
  skill: string;
  cefr_level: string;
  task_id: string;
  content_id: string;
  session_id: string;
  purpose: string;
  quality_rank: number;
  assisted: boolean;
  scorer: string;
  age_band: string;
  bloom_level: string;
  task_length: string;
  occurred_at: string;
  local_day: string;
}

type Check = (value: unknown) => boolean;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANGUAGE_TAG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;
const LOCAL_DAY = /^\d{4}-\d{2}-\d{2}$/;

const oneOf = (allowed: readonly string[]): Check => (v) => typeof v === 'string' && allowed.includes(v);
const isUuid: Check = (v) => typeof v === 'string' && UUID.test(v);
const isId: Check = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 128;
const isIsoDate: Check = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const isLocalDay: Check = (v) => typeof v === 'string' && LOCAL_DAY.test(v) && isIsoDate(`${v}T00:00:00Z`);

const FIELD_CHECKS: Readonly<Record<keyof EvidenceRecord, Check>> = {
  id: isUuid,
  profileId: isUuid,
  targetLanguage: (v) => typeof v === 'string' && v.length <= 35 && LANGUAGE_TAG.test(v),
  skill: oneOf(LANGUAGE_SKILLS),
  level: oneOf(CEFR_LEVELS_ORDER),
  taskId: isId,
  contentId: isId,
  sessionId: isId,
  purpose: oneOf(['practice', 'placement', 'retentionCheck']),
  qualityRank: (v) => Number.isInteger(v) && Number(v) >= 0 && Number(v) <= 3,
  assisted: (v) => typeof v === 'boolean',
  scorer: oneOf(['rules', 'meaningCheck', 'adult']),
  ageBand: oneOf(AGE_BAND_ORDER),
  bloomLevel: oneOf(BLOOM_LEVELS),
  taskLength: oneOf(['standard', 'extended']),
  occurredAtIso: isIsoDate,
  localDay: isLocalDay,
};

const FIELDS = Object.keys(FIELD_CHECKS) as (keyof EvidenceRecord)[];

function isRecordObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Validates one client record; extra fields are dropped. */
export function parseEvidenceRecord(value: unknown): EvidenceRecord | null {
  if (!isRecordObject(value)) return null;
  if (!FIELDS.every((field) => FIELD_CHECKS[field](value[field]))) return null;
  return Object.fromEntries(FIELDS.map((field) => [field, value[field]])) as unknown as EvidenceRecord;
}

export type EvidenceBatchResult =
  | { readonly ok: true; readonly childProfileId: string; readonly records: EvidenceRecord[] }
  | { readonly ok: false; readonly error: string };

/** A batch must be 1–100 valid records, all for the same child. */
export function parseEvidenceBatch(body: unknown): EvidenceBatchResult {
  const raw = isRecordObject(body) ? body.records : undefined;
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: 'records are required' };
  if (raw.length > MAX_EVIDENCE_RECORDS_PER_REQUEST) return { ok: false, error: 'too many records' };
  const records = raw.map(parseEvidenceRecord);
  if (records.some((r) => r === null)) return { ok: false, error: 'invalid evidence record' };
  const valid = records as EvidenceRecord[];
  const childProfileId = valid[0].profileId;
  if (valid.some((r) => r.profileId !== childProfileId)) return { ok: false, error: 'mixed child profiles' };
  return { ok: true, childProfileId, records: valid };
}

export function toEvidenceRow(r: EvidenceRecord): EvidenceRow {
  return {
    id: r.id,
    child_profile_id: r.profileId,
    target_language: r.targetLanguage,
    skill: r.skill,
    cefr_level: r.level,
    task_id: r.taskId,
    content_id: r.contentId,
    session_id: r.sessionId,
    purpose: r.purpose,
    quality_rank: r.qualityRank,
    assisted: r.assisted,
    scorer: r.scorer,
    age_band: r.ageBand,
    bloom_level: r.bloomLevel,
    task_length: r.taskLength,
    occurred_at: r.occurredAtIso,
    local_day: r.localDay,
  };
}

/** Maps a stored row back to a record; null when the row no longer validates. */
export function fromEvidenceRow(row: EvidenceRow): EvidenceRecord | null {
  return parseEvidenceRecord({
    id: row.id,
    profileId: row.child_profile_id,
    targetLanguage: row.target_language,
    skill: row.skill,
    level: row.cefr_level,
    taskId: row.task_id,
    contentId: row.content_id,
    sessionId: row.session_id,
    purpose: row.purpose,
    qualityRank: row.quality_rank,
    assisted: row.assisted,
    scorer: row.scorer,
    ageBand: row.age_band,
    bloomLevel: row.bloom_level,
    taskLength: row.task_length,
    occurredAtIso: new Date(row.occurred_at).toISOString(),
    localDay: String(row.local_day).slice(0, 10),
  });
}
