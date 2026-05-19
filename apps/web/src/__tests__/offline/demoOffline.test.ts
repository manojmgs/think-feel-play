import { beforeEach, describe, expect, it } from 'vitest';
import { demoKidStore, checkAndClearExpiredDemo, loadDemoKidSession } from '../../services/storage/demoKidStore';
import { FTUE_STORAGE_KEYS, FtueRole } from '../../components/ftue/ftue.constants';
import { persistDemoSessionMetadata } from '../../components/ftue/GuestDemoFlow';
import { readDemoSessionMetadata } from '../../components/ftue/ftueState';

const mockDemoAnswer = {
  questionId: 'q-1',
  choiceId: 'c-1',
  helpfulness: 3 as const,
  timeSpentMs: 900,
  bloomLevel: 'UNDERSTAND',
  emotionalProximity: 'self' as const,
};

describe('demo session — offline-first', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('demo session survives browser refresh', async () => {
    await demoKidStore.create('Alex', '5-7');
    await demoKidStore.recordAnswer(mockDemoAnswer);

    const restored = await loadDemoKidSession();
    expect(restored?.sessions[0].answers).toHaveLength(1);
  });

  it('demo data survives remount because it is mirrored to localStorage', async () => {
    await demoKidStore.create('Alex', '5-7');
    await demoKidStore.recordAnswer(mockDemoAnswer);
    const raw = localStorage.getItem('demo:kid');
    expect(raw).not.toBeNull();
  });

  it('expired demo session is cleared on load', () => {
    const expired = {
      version: 2,
      id: 'demo_expired',
      mode: 'demo',
      childName: 'Alex',
      ageGroup: '5-7',
      sessions: [],
      ftueStep: 0,
      conversionAttempts: 0,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
      syncedToCloud: false,
      createdAt: new Date(Date.now() - 2_000).toISOString(),
    };
    localStorage.setItem('demo:kid', JSON.stringify(expired));
    checkAndClearExpiredDemo();
    expect(localStorage.getItem('demo:kid')).toBeNull();
  });

  it('originalRole is set at creation and never mutated', async () => {
    const meta = await persistDemoSessionMetadata(FtueRole.Kid, 6, '5-7');
    localStorage.setItem(
      FTUE_STORAGE_KEYS.demoMetadata,
      JSON.stringify({ ...meta, currentView: FtueRole.Parent, role: FtueRole.Parent }),
    );
    const stored = readDemoSessionMetadata();
    expect(stored?.originalRole).toBe('kid');
    expect(stored?.currentView).toBe('parent');
  });
});

