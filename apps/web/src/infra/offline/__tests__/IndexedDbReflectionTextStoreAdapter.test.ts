/**
 * Unit tests for IndexedDbReflectionTextStoreAdapter.
 *
 * jsdom + fake-indexeddb is wired by vitest.setup.ts. Confirms IndexedDB-only
 * text storage, upsert-by-idempotencyKey, purge, and NO localStorage fallback.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { IndexedDbReflectionTextStoreAdapter } from '../IndexedDbReflectionTextStoreAdapter';
import { resetOfflineDb } from '@/services/storage/offlineDb';
import type { ReflectionEntry } from '@pequemente/reflection';

function makeEntry(over: Partial<ReflectionEntry> = {}): ReflectionEntry {
  const now = new Date().toISOString();
  return {
    reflectionId: 'r1', childProfileId: 'child-1', sessionId: 's1', moduleId: 'logic-detectives',
    questionId: 'q1', deviceId: 'd1', choiceId: null, text: 'I felt proud', textVersion: 1,
    fired: true, ageBandAtCapture: '11-13', reflectionKindAtCapture: 'free-text',
    idempotencyKey: 'child-1::logic-detectives::s1::q1::free-text', schemaVersion: 1,
    createdAt: now, updatedAt: now, ...over,
  };
}

describe('IndexedDbReflectionTextStoreAdapter', () => {
  let store: IndexedDbReflectionTextStoreAdapter;

  beforeEach(async () => {
    resetOfflineDb();
    store = new IndexedDbReflectionTextStoreAdapter();
    await store.eraseForChild('child-1');
  });
  afterEach(() => vi.restoreAllMocks());

  it('saves free-text into IndexedDB and reads it back', async () => {
    const r = await store.save(makeEntry());
    expect(r.textSaved).toBe(true);
    const rows = await store.loadForChild('child-1');
    expect(rows).toHaveLength(1);
    expect(rows[0].text).toBe('I felt proud');
    expect(rows[0].schemaVersion).toBe(1);
    expect(rows[0].idempotencyKey).toBe('child-1::logic-detectives::s1::q1::free-text');
    expect(rows[0].ageBandAtCapture).toBe('11-13');
    expect(rows[0].reflectionKindAtCapture).toBe('free-text');
  });

  it('upsert by idempotencyKey does not duplicate', async () => {
    await store.save(makeEntry());
    await store.save(makeEntry({ reflectionId: 'r2', text: 'updated' }));
    const rows = await store.loadForChild('child-1');
    expect(rows).toHaveLength(1);
    expect(rows[0].text).toBe('updated');
    expect(rows[0].textVersion).toBe(2);
  });

  it('does NOT fall back to localStorage when IndexedDB fails', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    const orig = window.indexedDB;
    Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true });
    const r = await store.save(makeEntry());
    Object.defineProperty(window, 'indexedDB', { value: orig, configurable: true });
    expect(r.textSaved).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('erases all reflections for a child', async () => {
    await store.save(makeEntry());
    await store.eraseForChild('child-1');
    expect(await store.loadForChild('child-1')).toHaveLength(0);
  });

  it('purgeBefore removes older reflections only', async () => {
    await store.save(makeEntry({ reflectionId: 'old', idempotencyKey: 'k-old', createdAt: '2020-01-01T00:00:00Z' }));
    await store.save(makeEntry({ reflectionId: 'new', idempotencyKey: 'k-new', createdAt: '2099-01-01T00:00:00Z' }));
    await store.purgeBefore('2025-01-01T00:00:00Z');
    const rows = await store.loadForChild('child-1');
    expect(rows.map((r) => r.reflectionId)).toEqual(['new']);
  });
});
