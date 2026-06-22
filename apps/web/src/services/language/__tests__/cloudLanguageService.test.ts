import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CloudLanguageService } from '../cloudLanguageService';

const LANGUAGE_CACHE_KEY = 'pequemente_language_cache_v1';
const LANGUAGE_SYNC_QUEUE_KEY = 'pequemente_language_sync_queue_v1';

function mockLanguageResponse(language: string): void {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(
    JSON.stringify({ language, source: 'database', saved: true }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )));
}

describe('CloudLanguageService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('sends the bearer token when fetching an authenticated language preference', async () => {
    mockLanguageResponse('es');

    const language = await CloudLanguageService.getLanguagePreference(true, 'token-1');

    expect(language).toBe('es');
    expect(fetch).toHaveBeenCalledWith('/api/user-preferences?route=language', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-1' },
    });
  });

  it('uses cache without calling the API when auth has no hydrated token yet', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(LANGUAGE_CACHE_KEY, JSON.stringify({ language: 'fr' }));

    const language = await CloudLanguageService.getLanguagePreference(true);

    expect(language).toBe('fr');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('queues authenticated saves until an access token is available', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const synced = await CloudLanguageService.setLanguagePreference('de', true);

    expect(synced).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    const queue = JSON.parse(localStorage.getItem(LANGUAGE_SYNC_QUEUE_KEY) ?? '[]') as Array<{ language: string }>;
    expect(queue).toEqual([expect.objectContaining({ language: 'de' })]);
  });
});
