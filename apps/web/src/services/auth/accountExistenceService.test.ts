// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { rpcMock, fromMock, selectMock, eqMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  fromMock: vi.fn(),
  selectMock: vi.fn(),
  eqMock: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    rpc: rpcMock,
    from: fromMock,
  },
}));

vi.mock('@/services/api/serverlessBaseUrl', () => ({
  getServerlessBaseUrlCandidates: () => ['http://localhost:8080'],
  buildServerlessUrl: (baseUrl: string, path: string) => `${baseUrl}${path}`,
}));

import { checkAccountExistsByEmail } from './accountExistenceService';

describe('accountExistenceService', () => {
  beforeEach(() => {
    rpcMock.mockReset();
    fromMock.mockReset();
    selectMock.mockReset();
    eqMock.mockReset();
    vi.restoreAllMocks();

    fromMock.mockReturnValue({ select: selectMock });
    selectMock.mockReturnValue({ eq: eqMock });
    eqMock.mockResolvedValue({ count: 0, error: null });
  });

  it('falls back to the serverless endpoint when the RPC is missing', async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: {
        code: 'PGRST202',
        message: 'Could not find the function public.email_exists_for_ftue(p_email) in the schema cache',
      },
    });

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ exists: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })));

    const result = await checkAccountExistsByEmail('manoj.geet@gmail.com');

    expect(result).toEqual({ exists: true, source: 'serverless' });
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/parent-pin?route=email-exists&email=manoj.geet%40gmail.com',
      { method: 'GET' },
    );
  });

  it('uses pending_consents as the final fallback instead of the removed parent_consents table', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { code: 'PGRST202', message: 'missing function' } });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html lang="en"></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    })));
    eqMock.mockResolvedValue({ count: 1, error: null });

    const result = await checkAccountExistsByEmail('fallback@example.com');

    expect(fromMock).toHaveBeenCalledWith('pending_consents');
    expect(result).toEqual({ exists: true, source: 'consent-fallback' });
  });
});

