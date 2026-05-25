import { describe, expect, it } from 'vitest';
import { FtueRole } from '../../../components/ftue/ftue.constants';
import {
  resolveFtueSyncRole,
  resolveInitialFtueSyncRole,
} from '../ftueSyncRoleService';

describe('ftueSyncRoleService', () => {
  it('maps FTUE personas to the correct sync buckets', () => {
    expect(resolveFtueSyncRole(FtueRole.Parent)).toBe('parent');
    expect(resolveFtueSyncRole(FtueRole.Kid)).toBe('kid');
    expect(resolveFtueSyncRole(FtueRole.Teacher)).toBe('teacher');
  });

  it('hydrates the initial sync role from stored FTUE state', () => {
    const storage = {
      getItem: () => JSON.stringify({ role: FtueRole.Teacher }),
    };

    expect(resolveInitialFtueSyncRole(storage)).toBe('teacher');
  });
});

