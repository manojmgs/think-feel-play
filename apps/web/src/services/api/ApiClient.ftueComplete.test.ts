import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getAccessTokenSafe: vi.fn(),
  getSessionSafe: vi.fn(),
  supabaseFrom: vi.fn(),
}));

vi.mock('@/contexts/auth/sessionAccess', () => ({
  getAccessTokenSafe: mocks.getAccessTokenSafe,
  getSessionSafe: mocks.getSessionSafe,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: { from: mocks.supabaseFrom },
}));

import ApiClient from './ApiClient';

describe('ApiClient.ftue.complete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getAccessTokenSafe.mockResolvedValue('access-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    })));
  });

  it('uses the same-origin Vercel API instead of Supabase Edge Functions', async () => {
    const response = await ApiClient.ftue.complete({
      role: 'parent',
      parentName: 'Parent User',
      childProfile: { name: 'Child User', avatar: 'lion', age: 6, dob: '2020-01-01' },
    });

    expect(response.error).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain('/api/ftue-complete');
    expect(String(url)).not.toContain('/functions/v1/ftue-complete');
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer access-token' });
  });
});