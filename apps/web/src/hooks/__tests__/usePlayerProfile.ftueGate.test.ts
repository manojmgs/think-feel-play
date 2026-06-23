import { describe, expect, it } from 'vitest';
import { resolveProfileFtueRequired } from '../usePlayerProfile';

describe('resolveProfileFtueRequired', () => {
  it('requires FTUE for authenticated parents until cloud completion is true even with local profiles', () => {
    expect(resolveProfileFtueRequired({
      isAuthenticated: true,
      ftueIsCompleted: false,
      profileCount: 1,
    })).toBe(true);
  });

  it('allows authenticated users only after cloud FTUE completion is true', () => {
    expect(resolveProfileFtueRequired({
      isAuthenticated: true,
      ftueIsCompleted: true,
      profileCount: 0,
    })).toBe(false);
  });

  it('keeps local-first anonymous gating dependent on local profile count', () => {
    expect(resolveProfileFtueRequired({
      isAuthenticated: false,
      ftueIsCompleted: false,
      profileCount: 1,
    })).toBe(false);
  });
});