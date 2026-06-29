import { describe, it, expect } from 'vitest';
import { ReflectionService } from '../service';
import { MetadataOnlyStore } from '../stores/metadataOnly';
import { ConsentGuardedStore } from '../consentGuard';
import { REFLECTION_TEXT_MAX_LEN } from '../types';
import type { ReflectionRecordInput } from '../types';

const base: ReflectionRecordInput = {
  childProfileId: 'child-1',
  questionId: 'q-1',
  kind: 'free-text',
  ageBandAtTime: '11-13',
};

describe('ReflectionService.record', () => {
  it('drops input with missing identity', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    expect(await svc.record({ ...base, childProfileId: '' })).toBeNull();
    expect(await svc.record({ ...base, questionId: '' })).toBeNull();
  });

  it('never carries free text for non-text tiers', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const entry = await svc.record({ ...base, kind: 'strategy-mc', text: 'secret', choiceId: 'c2' });
    expect(entry?.text).toBeNull();
    expect(entry?.fired).toBe(true);
  });

  it('trims and caps free text; empty becomes null', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    const long = await svc.record({ ...base, text: 'a'.repeat(REFLECTION_TEXT_MAX_LEN + 50) });
    expect(long?.text?.length).toBe(REFLECTION_TEXT_MAX_LEN);
    const blank = await svc.record({ ...base, text: '   ' });
    expect(blank?.text).toBeNull();
  });

  it('swallows store failures (reflection never blocks gameplay)', async () => {
    const failing = {
      save: async () => { throw new Error('disk'); },
      loadForChild: async () => [],
      eraseForChild: async () => {},
    };
    const svc = new ReflectionService(failing);
    expect(await svc.record({ ...base, text: 'hi' })).toBeNull();
  });
});

describe('ConsentGuardedStore', () => {
  it('strips free text when retention denied, keeps metadata', async () => {
    const inner = new MetadataOnlyStore();
    const svc = new ReflectionService(new ConsentGuardedStore(inner, () => false));
    await svc.record({ ...base, text: 'I felt brave' });
    const stored = await inner.loadForChild('child-1');
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBeNull();
  });

  it('retains free text when consent granted', async () => {
    const rows: { text: string | null }[] = [];
    const faithful = {
      save: async (e: { text: string | null }) => { rows.push({ text: e.text }); },
      loadForChild: async () => [],
      eraseForChild: async () => {},
    };
    const guarded = new ConsentGuardedStore(faithful, () => true);
    await guarded.save({
      childProfileId: 'child-1', questionId: 'q', kind: 'free-text',
      choiceId: null, text: 'kept', fired: true, ageBandAtTime: '14-18',
      createdAt: new Date().toISOString(),
    });
    expect(rows[0].text).toBe('kept');
  });

  it('erases all reflections for a child', async () => {
    const svc = new ReflectionService(new MetadataOnlyStore());
    await svc.record({ ...base, kind: 'strategy-mc', choiceId: 'c1' });
    await svc.eraseForChild('child-1');
    expect(await svc.loadForChild('child-1')).toHaveLength(0);
  });
});
