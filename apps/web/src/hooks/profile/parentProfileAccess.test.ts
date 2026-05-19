import { describe, expect, it } from 'vitest';
import { canManageChildProfiles } from './parentProfileAccess';

describe('canManageChildProfiles', () => {
  it('allows completed local-first parent sessions to manage child profiles', () => {
    expect(canManageChildProfiles({
      isParentRole: false,
      isTeacherRole: false,
      isAuthenticated: false,
      hasExistingProfiles: false,
      hasParentPin: false,
      hasFtueParentWithPin: false,
      hasDemoParentOrTeacherAccess: false,
      hasDurableLocalParentAccess: true,
    })).toBe(true);
  });

  it('blocks anonymous sessions without parent markers', () => {
    expect(canManageChildProfiles({
      isParentRole: false,
      isTeacherRole: false,
      isAuthenticated: false,
      hasExistingProfiles: false,
      hasParentPin: false,
      hasFtueParentWithPin: false,
      hasDemoParentOrTeacherAccess: false,
      hasDurableLocalParentAccess: false,
    })).toBe(false);
  });
});

