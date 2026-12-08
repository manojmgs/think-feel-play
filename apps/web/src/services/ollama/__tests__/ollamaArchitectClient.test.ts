import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildArchitectSystemPrompt,
  fetchArchitectContext,
  formatModelSizeGiB,
  queryOllamaAsArchitect,
  testOllamaTagsEndpoint,
} from '../ollamaArchitectClient';

function mockFetchOnce(impl: () => Promise<unknown>) {
  vi.stubGlobal('fetch', vi.fn(impl));
}

describe('ollamaArchitectClient', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('parses installed models from /api/tags', async () => {
    mockFetchOnce(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () =>
        JSON.stringify({
          models: [{ name: 'gemma3:4b', model: 'gemma3:4b', size: 3350272403 }],
        }),
    }));

    const result = await testOllamaTagsEndpoint('http://localhost:11434/');
    expect(result.ok).toBe(true);
    expect(result.url).toBe('http://localhost:11434/api/tags');
    expect(result.models[0].name).toBe('gemma3:4b');
    expect(formatModelSizeGiB(3350272403)).toBe('3.12 GiB');
  });

  it('reports network errors cleanly on /api/tags', async () => {
    mockFetchOnce(async () => Promise.reject(new Error('Connection refused')));
    const result = await testOllamaTagsEndpoint('http://localhost:11434');
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Connection refused');
  });

  it('falls back to static brief when dev context endpoint is unavailable', async () => {
    mockFetchOnce(async () => Promise.reject(new Error('404')));
    const ctx = await fetchArchitectContext('How does Supabase auth work?');
    expect(ctx.source).toBe('static-fallback');
    expect(ctx.combinedContext).toContain('PequeMente');
  });

  it('builds architect system prompt and parses /api/chat response', async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => ({
        message: { content: 'apps/web uses React 18.', thinking: 'Checking context...' },
        eval_count: 40,
        eval_duration: 2_000_000_000,
      }),
    }));

    expect(buildArchitectSystemPrompt('pkg: shared')).toContain('Principal Java and React Software Architect');
    const reply = await queryOllamaAsArchitect({
      baseUrl: 'http://localhost:11434',
      model: 'qwen3:4b',
      history: [],
      question: 'Explain frontend architecture.',
      contextText: 'pkg: shared',
    });
    expect(reply.content).toContain('React 18');
    expect(reply.tokensPerSec).toBe(20);
  });
});
