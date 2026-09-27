import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_EVIDENCE_RECORDS_PER_REQUEST,
  fromEvidenceRow,
  parseEvidenceBatch,
  parseEvidenceRecord,
  toEvidenceRow,
} from '../../../../../api/_lib/skillEvidencePayload';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';

const mocks = vi.hoisted(() => ({ verifyRequestMock: vi.fn() }));

vi.mock('../../../../../api/_lib/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../../api/_lib/auth')>()),
  verifyRequest: mocks.verifyRequestMock,
}));

import handler from '../../../../../api/languagebee-evidence';

const CHILD = '11111111-1111-4111-8111-111111111111';
const OTHER_CHILD = '22222222-2222-4222-8222-222222222222';

function record(overrides: Partial<EvidenceRecord> = {}): EvidenceRecord {
  return {
    id: '33333333-3333-4333-8333-333333333333',
    profileId: CHILD,
    targetLanguage: 'es',
    skill: 'reading',
    level: 'A1',
    taskId: 'task-1',
    contentId: 'story-1',
    sessionId: 'session-1',
    purpose: 'practice',
    qualityRank: 0,
    assisted: false,
    scorer: 'rules',
    ageBand: '8-10',
    bloomLevel: 'UNDERSTAND',
    taskLength: 'standard',
    occurredAtIso: '2026-10-01T10:00:00.000Z',
    localDay: '2026-10-01',
    ...overrides,
  };
}

function makeDb(opts: { owned?: boolean; rows?: unknown[] } = {}) {
  const upsert = vi.fn(async () => ({ error: null }));
  const child = {
    select: () => child, eq: () => child, is: () => child,
    maybeSingle: async () => ({ data: opts.owned === false ? null : { id: CHILD }, error: null }),
  };
  const evidence = {
    select: () => evidence, eq: vi.fn(() => evidence), order: () => evidence,
    limit: async () => ({ data: opts.rows ?? [], error: null }),
    upsert,
  };
  const from = vi.fn((table: string) => (table === 'child_profiles' ? child : evidence));
  return { db: { from }, upsert, evidence };
}

function authAs(db: unknown, profile: unknown = { id: 'owner-1' }) {
  mocks.verifyRequestMock.mockResolvedValue({ user: { id: 'auth-1' }, profile, supabase: db });
}

const post = (body: unknown) => handler(new Request('http://localhost/api/languagebee-evidence?route=record', {
  method: 'POST', headers: { Authorization: 'Bearer t' }, body: JSON.stringify(body),
}));

const get = (query: string) => handler(new Request(`http://localhost/api/languagebee-evidence?route=list&${query}`, {
  method: 'GET', headers: { Authorization: 'Bearer t' },
}));

describe('skillEvidencePayload', () => {
  it('accepts a valid record and drops unknown fields (no free text leaks through)', () => {
    const parsed = parseEvidenceRecord({ ...record(), childAnswerText: 'hola' });
    expect(parsed).toEqual(record());
  });

  it.each([
    ['skill', 'vocabulary'],
    ['level', 'D1'],
    ['qualityRank', 4],
    ['assisted', 'no'],
    ['profileId', 'local_123'],
    ['localDay', '2026-13-45'],
    ['scorer', 'cloudAI'],
  ])('rejects an invalid %s', (field, value) => {
    expect(parseEvidenceRecord({ ...record(), [field]: value })).toBeNull();
  });

  it('rejects empty, oversized and mixed-child batches', () => {
    expect(parseEvidenceBatch({ records: [] })).toMatchObject({ ok: false });
    const many = Array.from({ length: MAX_EVIDENCE_RECORDS_PER_REQUEST + 1 }, () => record());
    expect(parseEvidenceBatch({ records: many })).toEqual({ ok: false, error: 'too many records' });
    expect(parseEvidenceBatch({ records: [record(), record({ profileId: OTHER_CHILD })] }))
      .toEqual({ ok: false, error: 'mixed child profiles' });
  });

  it('round-trips through the database row shape', () => {
    const row = toEvidenceRow(record());
    expect(row).toMatchObject({ child_profile_id: CHILD, cefr_level: 'A1', quality_rank: 0, local_day: '2026-10-01' });
    expect(fromEvidenceRow({ ...row, occurred_at: '2026-10-01T10:00:00+00:00' })).toEqual(record());
  });
});

describe('languagebee-evidence API — record', () => {
  beforeEach(() => vi.clearAllMocks());

  it('forbids callers without a user profile', async () => {
    authAs(makeDb().db, null);
    expect((await post({ records: [record()] })).status).toBe(403);
  });

  it('rejects an invalid batch before touching the database', async () => {
    const { db, upsert } = makeDb();
    authAs(db);
    const response = await post({ records: [record({ skill: 'grammar' as EvidenceRecord['skill'] })] });
    expect(response.status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('never writes evidence for a child the caller does not own', async () => {
    const { db, upsert } = makeDb({ owned: false });
    authAs(db);
    expect((await post({ records: [record()] })).status).toBe(404);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('saves idempotently and returns a minimal response', async () => {
    const { db, upsert } = makeDb();
    authAs(db);
    const response = await post({ records: [record()] });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ saved: 1 });
    expect(upsert).toHaveBeenCalledWith([toEvidenceRow(record())], { onConflict: 'id', ignoreDuplicates: true });
  });
});

describe('languagebee-evidence API — list', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects malformed queries', async () => {
    authAs(makeDb().db);
    expect((await get('profileId=local_1&language=es')).status).toBe(400);
  });

  it('refuses to list another family\'s child', async () => {
    authAs(makeDb({ owned: false }).db);
    expect((await get(`profileId=${CHILD}&language=es`)).status).toBe(404);
  });

  it('returns validated records for the owned child and language', async () => {
    const valid = toEvidenceRow(record());
    const corrupt = { ...valid, id: 'not-a-uuid' };
    const { db, evidence } = makeDb({ rows: [valid, corrupt] });
    authAs(db);
    const response = await get(`profileId=${CHILD}&language=es`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ records: [record()] });
    expect(evidence.eq).toHaveBeenCalledWith('child_profile_id', CHILD);
    expect(evidence.eq).toHaveBeenCalledWith('target_language', 'es');
  });
});
