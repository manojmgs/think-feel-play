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

describe('ApiClient.profiles.create', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getAccessTokenSafe.mockResolvedValue('access-token');
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-1' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      id: 'child-1',
      nickname: 'Ava',
      avatar_url: 'fox',
      age_band: '5-7',
      date_of_birth: '2020-01-01',
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    })));
  });

  it('routes creates through the same-origin server boundary with source and clientActionId', async () => {
    const response = await ApiClient.profiles.create({
      name: 'Ava',
      avatar: 'fox',
      age: 6,
      dob: '2020-01-01',
    });

    expect(response.error).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain('/api/profiles-create');
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer access-token' });
    expect(JSON.parse(String(init?.body))).toMatchObject({
      name: 'Ava',
      avatar: 'fox',
      date_of_birth: '2020-01-01',
      source: 'parent-dashboard',
      clientActionId: 'child-create:uuid-1',
    });
  });

  it('derives a conservative DOB when legacy callers only provide age', async () => {
    await ApiClient.profiles.create({ name: 'Maya', avatar: 'owl', age: 7 });

    const [, init] = vi.mocked(fetch).mock.calls[0];
    const body = JSON.parse(String(init?.body)) as { date_of_birth?: string };
    expect(body.date_of_birth).toMatch(/^\d{4}-01-01$/);
  });
});
