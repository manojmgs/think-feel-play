import { describe, expect, it } from 'vitest';
import {
  shouldClearDemoMetadataForCurrentUser,
  shouldPreserveLocalDemoSession,
} from '../authSessionPolicy';

describe('authSessionPolicy', () => {
  it('preserves a local-only demo when there is no signed-in email', () => {
    expect(shouldClearDemoMetadataForCurrentUser({
      metadata: { isDemo: true, localOnly: true, demoEmail: 'demo@example.com' },
      currentEmail: null,
    })).toBe(false);

    expect(shouldPreserveLocalDemoSession({
      metadata: { isDemo: true, localOnly: true, demoEmail: 'demo@example.com' },
      currentEmail: null,
      sessionActive: true,
      ftueCompleted: false,
    })).toBe(true);
  });

  it('clears demo metadata when the signed-in email does not match', () => {
    expect(shouldClearDemoMetadataForCurrentUser({
      metadata: { isDemo: true, localOnly: false, demoEmail: 'demo@example.com' },
      currentEmail: 'other@example.com',
    })).toBe(true);
  });

  it('preserves a completed local-only demo across auth resets without an email', () => {
    expect(shouldPreserveLocalDemoSession({
      metadata: { isDemo: true, localOnly: true },
      currentEmail: null,
      sessionActive: false,
      ftueCompleted: true,
    })).toBe(true);
  });
});

