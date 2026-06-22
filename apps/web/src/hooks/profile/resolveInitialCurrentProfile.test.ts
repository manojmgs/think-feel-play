import { describe, expect, it } from 'vitest';
import { resolveInitialCurrentProfile } from './resolveInitialCurrentProfile';
import type { PlayerProfile } from './types';

const profiles: PlayerProfile[] = [
  { id: 'child-1', name: 'Ava', avatar: '🦊', age: 7, createdAt: '2026-05-18T00:00:00.000Z', deviceId: 'device-a' },
  { id: 'child-2', serverId: '42', name: 'Leo', avatar: '🦁', age: 8, createdAt: '2026-05-18T00:01:00.000Z', deviceId: 'device-b' },
];

describe('resolveInitialCurrentProfile', () => {
  it('prefers an explicit stored profile id when it still exists', () => {
    const result = resolveInitialCurrentProfile({
      profiles,
      deviceId: 'device-z',
      forcedId: '42',
    });

    expect(result.selectedProfile?.id).toBe('child-2');
    expect(result.shouldClearForcedId).toBe(false);
  });

  it('falls back to the device profile when the stored id is stale', () => {
    const result = resolveInitialCurrentProfile({
      profiles,
      deviceId: 'device-a',
      forcedId: 'missing-profile',
    });

    expect(result.selectedProfile?.id).toBe('child-1');
    expect(result.shouldClearForcedId).toBe(true);
  });

  it('falls back to the first available child profile when there is no forced or device match', () => {
    const result = resolveInitialCurrentProfile({
      profiles,
      deviceId: 'device-z',
      forcedId: null,
    });

    expect(result.selectedProfile?.id).toBe('child-1');
    expect(result.shouldClearForcedId).toBe(false);
  });
});

