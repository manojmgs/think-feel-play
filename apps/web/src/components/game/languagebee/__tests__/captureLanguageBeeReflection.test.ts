// @languagebee-mode
/**
 * Tests for captureLanguageBeeReflection — the free-text bridge to the canonical
 * ReflectionService. Verifies text-mode routing, tap-only no-op, identifiers,
 * demo/local fallback, and non-blocking failure.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ReflectionService, MetadataOnlyStore } from '@pequemente/reflection';
import { captureLanguageBeeReflection } from '../domain/captureLanguageBeeReflection';
import type { ReflectionResult } from '../../engine/reflection';

afterEach(() => vi.restoreAllMocks());

function textResult(overrides: Partial<ReflectionResult> = {}): ReflectionResult {
  return {
    mode: 'text',
    ageBand: '11-13',
    responseText: 'I read the sentence twice before answering',
    engaged: true,
    skipped: false,
    reflectionTimeMs: 4200,
    createdAtIso: '2026-06-01T10:00:00.000Z',
    sessionId: 'sess-1',
    language: 'es',
    cefrLevel: 'B2',
    ...overrides,
  };
}

const identity = { profileId: 'child-1', deviceId: 'dev-9', ageBand: '11-13' as const };

describe('captureLanguageBeeReflection', () => {
  it('routes text-mode free text to ReflectionService with frozen capture metadata', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    await captureLanguageBeeReflection(svc, identity, textResult());
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({
      childProfileId: 'child-1',
      moduleId: 'languagebee',
      sessionId: 'sess-1',
      questionId: 'es-B2',
      deviceId: 'dev-9',
      ageBand: '11-13',
      kind: 'free-text',
      text: 'I read the sentence twice before answering',
    }));
  });

  it('no-ops for tap-only modes (no service call, no PII)', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    const strategy = textResult({ mode: 'strategy', responseText: undefined, responseId: 'reread' });
    const r = await captureLanguageBeeReflection(svc, identity, strategy);
    expect(r).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('no-ops for empty/whitespace text', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    const r = await captureLanguageBeeReflection(svc, identity, textResult({ responseText: '   ' }));
    expect(r).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('missing profile files under an explicit demo/local id, never the raw deviceId', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    await captureLanguageBeeReflection(svc, { ...identity, profileId: undefined }, textResult());
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ childProfileId: 'demo-local:dev-9' }));
  });

  it('falls back to module-id questionId when language/CEFR are absent', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    await captureLanguageBeeReflection(svc, identity, textResult({ language: undefined, cefrLevel: undefined }));
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ questionId: 'languagebee' }));
  });

  it('never writes free text to localStorage/sessionStorage', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const svc = new ReflectionService(new MetadataOnlyStore());
    await captureLanguageBeeReflection(svc, identity, textResult());
    expect(setItem).not.toHaveBeenCalled();
  });

  it('store failure is non-blocking — returns a structured result, never throws', async () => {
    const failing = {
      save: async () => { throw new Error('boom'); },
      loadForChild: async () => [],
      eraseForChild: async () => {},
      purgeBefore: async () => {},
    };
    const svc = new ReflectionService(failing);
    const r = await captureLanguageBeeReflection(svc, identity, textResult());
    expect(r?.success).toBe(false);
    expect(r?.reason).toBe('store-error');
  });
});
