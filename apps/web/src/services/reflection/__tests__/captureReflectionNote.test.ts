/**
 * Tests for captureReflectionNote handler.
 * Verifies identifiers flow, empty-note handling, failure is non-blocking,
 * and no localStorage/sessionStorage is used for reflection text.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureReflectionNote, resolveLocalProfileId, type CaptureNoteContext } from '../captureReflectionNote';
import { ReflectionService } from '@pequemente/reflection';
import { MetadataOnlyStore } from '@pequemente/reflection';

const ctx: CaptureNoteContext = {
  childProfileId: 'child-1', sessionId: 's1', questionId: 'q1',
  deviceId: 'd1', ageBand: '11-13', moduleId: 'logic-detectives',
};

afterEach(() => vi.restoreAllMocks());

describe('resolveLocalProfileId', () => {
  it('uses the learner profileId when present', () => {
    expect(resolveLocalProfileId('child-uuid', 'dev-1')).toBe('child-uuid');
  });

  it('falls back to an explicit demo/local id, never the raw deviceId', () => {
    const id = resolveLocalProfileId(undefined, 'dev-1');
    expect(id).toBe('demo-local:dev-1');
    expect(id).not.toBe('dev-1');
  });
});

describe('captureReflectionNote', () => {
  it('passes all required identifiers + strategy-derived kind to the service', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const spy = vi.spyOn(svc, 'record');
    await captureReflectionNote(svc, ctx, 'I checked the clues twice');
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({
      childProfileId: 'child-1', sessionId: 's1', questionId: 'q1',
      deviceId: 'd1', moduleId: 'logic-detectives', ageBand: '11-13', kind: 'free-text',
    }));
  });

  it('empty/whitespace note does not block and persists no text', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const r = await captureReflectionNote(svc, ctx, '   ');
    expect(r.metadataSaved).toBe(true);
    expect(r.textSaved).toBe(false);
    expect(r.reason).toBe('empty-text');
  });

  it('store failure returns structured result, never throws', async () => {
    const failing = { save: async () => { throw new Error('x'); }, loadForChild: async () => [], eraseForChild: async () => {}, purgeBefore: async () => {} };
    const svc = new ReflectionService(failing);
    const r = await captureReflectionNote(svc, ctx, 'note');
    expect(r.success).toBe(false);
    expect(r.reason).toBe('store-error');
  });

  it('does not write reflection text to localStorage/sessionStorage', async () => {
    const ls = vi.spyOn(Storage.prototype, 'setItem');
    const svc = new ReflectionService(new MetadataOnlyStore());
    await captureReflectionNote(svc, ctx, 'private thought');
    expect(ls).not.toHaveBeenCalled();
  });
});
