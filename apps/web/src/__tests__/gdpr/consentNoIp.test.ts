import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  insertMock: vi.fn(),
  singleMock: vi.fn(),
  upsertMock: vi.fn(),
  fromMock: vi.fn(),
  verifyRequestMock: vi.fn(),
}));

vi.mock('../../../../../api/_lib/auth', () => ({
  verifyRequest: mocks.verifyRequestMock,
  jsonError: (message: string, status: number) => Response.json({ error: message }, { status }),
}));

vi.mock('../../../../../api/_lib/supabaseAdmin', () => ({
  createSupabaseAdminClient: vi.fn(),
}));

import handler from '../../../../../api/consent-accept';

describe('consent-accept GDPR handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.singleMock.mockResolvedValue({
      data: {
        id: 'consent-1',
        consent_type: 'privacy_policy',
        accepted: true,
        accepted_at: '2026-05-25T00:00:00.000Z',
        rejected_at: null,
      },
      error: null,
    });
    mocks.upsertMock.mockReturnValue({ select: () => ({ single: mocks.singleMock }) });
    mocks.insertMock.mockResolvedValue({ error: null });
    mocks.fromMock.mockReturnValue({ upsert: mocks.upsertMock, insert: mocks.insertMock });
    mocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1' },
      profile: { id: 'profile-1' },
      supabase: { from: mocks.fromMock },
    });
  });

  it('does not write raw IP fields into consent_records', async () => {
    const response = await handler(new Request('http://localhost/api/consent-accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-1' },
      body: JSON.stringify({
        consent_type: 'privacy_policy',
        accepted: true,
        persona_role: 'parent',
        ip_address: '203.0.113.10',
        user_agent: 'test-agent',
        consent_version: '2026-05-10-v1',
      }),
    }));

    expect(response.status).toBe(200);
    expect(mocks.fromMock).toHaveBeenCalledWith('consent_records');
    expect(mocks.upsertMock).toHaveBeenCalledTimes(1);
    expect(mocks.upsertMock.mock.calls[0][0]).toHaveProperty('auth_user_id', 'auth-user-1');
    expect(mocks.upsertMock.mock.calls[0][0]).toHaveProperty('consent_version', '2026-05-10');
    expect(mocks.upsertMock.mock.calls[0][0]).not.toHaveProperty('ip_address');
    expect(mocks.upsertMock.mock.calls[0][0]).not.toHaveProperty('ip_hash');
    expect(mocks.insertMock.mock.calls[0][0]).toHaveProperty('consent_version', '2026-05-10');
  });

  it('ships a migration that drops IP columns from consent_records', () => {
    const migrationPath = join(process.cwd(), '..', '..', 'supabase', 'migrations', '2026052501_remove_ip_from_consent.sql');
    const migration = readFileSync(migrationPath, 'utf8');

    expect(migration).toContain('DROP COLUMN IF EXISTS ip_address');
    expect(migration).toContain('DROP COLUMN IF EXISTS ip_hash');
  });
});

