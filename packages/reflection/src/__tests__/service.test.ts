import { describe, it, expect } from 'vitest';
import { ReflectionService } from '../service';
import { MetadataOnlyStore } from '../stores/metadataOnly';
import { ConsentGuardedStore } from '../consentGuard';
import { StaticReflectionPolicyProvider, createDefaultPolicy } from '../policy';
import type { ReflectionPolicy, ReflectionPolicyInput } from '../policy';
import { reflectionIdempotencyKey } from '../idempotency';
import { REFLECTION_TEXT_MAX_LEN, REFLECTION_SCHEMA_VERSION } from '../types';
import type { ReflectionRecordInput, ReflectionEntry } from '../types';

const base: ReflectionRecordInput = {
  childProfileId: 'child-1',
  sessionId: 'sess-1',
  moduleId: 'logic-detectives',
  questionId: 'q-1',
  deviceId: 'dev-1',
  kind: 'free-text',
  ageBand: '11-13',
};

const fixedId = () => 'fixed-id';

describe('reflectionIdempotencyKey', () => {
  it('is deterministic and free-text free', () => {
    const key = reflectionIdempotencyKey({
      childProfileId: 'child-1', moduleId: 'logic-detectives',
      sessionId: 'sess-1', questionId: 'q-1', kind: 'free-text',
    });
    expect(key).toBe('child-1::logic-detectives::sess-1::q-1::free-text');
  });
});

describe('ReflectionService.record', () => {
  it('returns validation-error when identity is missing', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    const r = await svc.record({ ...base, sessionId: '' });
    expect(r.success).toBe(false);
    expect(r.reason).toBe('validation-error');
  });

  it('stamps sync-ready fields + capture semantics', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    const r = await svc.record({ ...base, kind: 'strategy-mc', choiceId: 'c2', ageBand: '8-10' });
    const e = r.entry as ReflectionEntry;
    expect(e.reflectionId).toBe('fixed-id');
    expect(e.idempotencyKey).toBe('child-1::logic-detectives::sess-1::q-1::strategy-mc');
    expect(e.ageBandAtCapture).toBe('8-10');
    expect(e.reflectionKindAtCapture).toBe('strategy-mc');
    expect(e.schemaVersion).toBe(REFLECTION_SCHEMA_VERSION);
    expect(e.createdAt).toBe(e.updatedAt);
  });

  it('saves metadata; never carries free text for non-text tiers', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    const r = await svc.record({ ...base, kind: 'strategy-mc', text: 'secret', choiceId: 'c2' });
    expect(r.metadataSaved).toBe(true);
    expect(r.textSaved).toBe(false);
    expect(r.entry?.text).toBeNull();
  });

  it('drops empty/whitespace text with reason empty-text', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    const r = await svc.record({ ...base, text: '   ' });
    expect(r.metadataSaved).toBe(true);
    expect(r.textSaved).toBe(false);
    expect(r.reason).toBe('empty-text');
  });

  it('rejects over-length text with reason max-length', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    const r = await svc.record({ ...base, text: 'a'.repeat(REFLECTION_TEXT_MAX_LEN + 1) });
    expect(r.textSaved).toBe(false);
    expect(r.reason).toBe('max-length');
  });

  it('returns structured store-error, never silent null', async () => {
    const failing = {
      save: async () => { throw new Error('disk'); },
      loadForChild: async () => [],
      eraseForChild: async () => {},
      purgeBefore: async () => {},
    };
    const svc = new ReflectionService(failing, fixedId);
    const r = await svc.record({ ...base, text: 'hi' });
    expect(r.success).toBe(false);
    expect(r.metadataSaved).toBe(false);
    expect(r.reason).toBe('store-error');
  });
});

describe('ConsentGuardedStore', () => {
  const deny = new StaticReflectionPolicyProvider(createDefaultPolicy(false));

  it('strips free text when retention denied, keeps metadata', async () => {
    const inner = new MetadataOnlyStore();
    const svc = new ReflectionService(new ConsentGuardedStore(inner, deny), fixedId);
    const r = await svc.record({ ...base, text: 'I felt brave' });
    expect(r.metadataSaved).toBe(true);
    expect(r.textSaved).toBe(false);
    expect(r.reason).toBe('consent-denied');
  });

  it('retains free text when text storage allowed', async () => {
    const rows: { text: string | null }[] = [];
    const faithful = {
      save: async (e: { text: string | null }) => { rows.push({ text: e.text }); return { textSaved: !!e.text }; },
      loadForChild: async () => [],
      eraseForChild: async () => {},
      purgeBefore: async () => {},
    };
    const allow = new StaticReflectionPolicyProvider(createDefaultPolicy(true));
    const svc = new ReflectionService(new ConsentGuardedStore(faithful, allow), fixedId);
    const r = await svc.record({ ...base, text: 'kept' });
    expect(r.textSaved).toBe(true);
    expect(rows[0].text).toBe('kept');
  });

  it('analytics consent does NOT permit text storage', async () => {
    const inner = new MetadataOnlyStore();
    const policy: ReflectionPolicy = { reflectionTextStorageAllowed: false, reflectionCloudSyncAllowed: false, reflectionAiUseAllowed: false, analyticsAllowed: true };
    const svc = new ReflectionService(new ConsentGuardedStore(inner, new StaticReflectionPolicyProvider(policy)), fixedId);
    const r = await svc.record({ ...base, text: 'private' });
    expect(r.textSaved).toBe(false);
  });

  it('AI/cloud consent does NOT imply text storage', async () => {
    const inner = new MetadataOnlyStore();
    const policy: ReflectionPolicy = { reflectionTextStorageAllowed: false, reflectionCloudSyncAllowed: true, reflectionAiUseAllowed: true, analyticsAllowed: true };
    const svc = new ReflectionService(new ConsentGuardedStore(inner, new StaticReflectionPolicyProvider(policy)), fixedId);
    const r = await svc.record({ ...base, text: 'private' });
    expect(r.textSaved).toBe(false);
  });

  it('cloudSyncAllowed=true triggers no cloud behavior; entry stays local', async () => {
    let pushed = 0;
    const inner = { save: async () => { pushed++; return { textSaved: true }; }, loadForChild: async () => [], eraseForChild: async () => {}, purgeBefore: async () => {} };
    const policy: ReflectionPolicy = { reflectionTextStorageAllowed: true, reflectionCloudSyncAllowed: true, reflectionAiUseAllowed: true, analyticsAllowed: true };
    const svc = new ReflectionService(new ConsentGuardedStore(inner, new StaticReflectionPolicyProvider(policy)), fixedId);
    const r = await svc.record({ ...base, text: 'hi' });
    expect(r.success).toBe(true);
    expect(pushed).toBe(1); // only the local store, no sync hop
  });

  it('provider receives capture context', async () => {
    let seen: ReflectionPolicyInput | null = null;
    const provider = { getPolicy: (i: ReflectionPolicyInput) => { seen = i; return createDefaultPolicy(false); } };
    const svc = new ReflectionService(new ConsentGuardedStore(new MetadataOnlyStore(), provider), fixedId);
    await svc.record({ ...base, ageBand: '14-18', text: 'x' });
    expect(seen!.moduleId).toBe('logic-detectives');
    expect(seen!.reflectionKindAtCapture).toBe('free-text');
    expect(seen!.ageBandAtCapture).toBe('14-18');
  });

  it('erases all reflections for a child', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore(), fixedId);
    await svc.record({ ...base, kind: 'strategy-mc', choiceId: 'c1' });
    await svc.eraseForChild('child-1');
    expect(await svc.loadForChild('child-1')).toHaveLength(0);
  });
});
