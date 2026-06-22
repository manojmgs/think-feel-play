import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { PlayerProfile } from './types';

/**
 * Regression: commitProfiles must hydrate React state even when the repository
 * already holds the exact same profiles.
 *
 * The previous implementation compared the deduped input to the repository
 * contents and, when equal, returned early WITHOUT calling setProfiles. On a
 * fresh mount the React `profiles` state is still `[]` while the repository
 * already has the children, so the early-return left the component stuck with
 * an empty list — the child picker rendered "Create Profile" instead of the
 * existing children.
 */

const sampleProfiles: PlayerProfile[] = [
  { id: 'child-1', name: 'TestKid', avatar: '🦊', age: 9, createdAt: '2026-06-22T00:00:00.000Z', deviceId: 'device-a', synced: true },
  { id: 'child-2', name: 'Maya', avatar: '🦄', age: 12, createdAt: '2026-06-22T00:01:00.000Z', deviceId: 'device-a', synced: true },
  { id: 'child-3', name: 'Leo', avatar: '🐻', age: 9, createdAt: '2026-06-22T00:02:00.000Z', deviceId: 'device-a', synced: true },
];

vi.mock('@/services/storage/playerRepository', () => ({
  playerRepository: {
    // Repository already contains the same profiles (the offending scenario).
    getProfiles: () => sampleProfiles,
    saveProfiles: vi.fn(),
    filterTombstonedServerRows: (rows: unknown[]) => rows,
  },
}));

vi.mock('@/components/game/_platform/infra/BrowserLocalStorageAdapter', () => ({
  browserStorage: {
    getItem: () => null,
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

import { useProfileIdentity } from './useProfileIdentity';

describe('useProfileIdentity.commitProfiles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('still pushes the canonical list to React state when the repository is already up to date', () => {
    const { result } = renderHook(() => useProfileIdentity());

    const setProfiles = vi.fn();
    const setCurrentProfile = vi.fn();

    result.current.commitProfiles(sampleProfiles, setProfiles, setCurrentProfile, { keepCurrent: false });

    expect(setProfiles).toHaveBeenCalledTimes(1);
    const committed = setProfiles.mock.calls[0][0] as PlayerProfile[];
    expect(committed.map((p) => p.name).sort()).toEqual(['Leo', 'Maya', 'TestKid']);
  });
});
