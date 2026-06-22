/**
 * useParentAccess.ts — Consolidated parent/teacher access hook.
 * ─────────────────────────────────────────────────────────────────────────────
 * Computes all access booleans once and returns pre-computed values.
 * Components receive simple flags — zero localStorage reads in JSX.
 *
 * SOLID  — Single Responsibility: answers "who can do what" for this profile screen.
 * DRY    — Replaces 4 duplicated access-check patterns in the original component.
 *
 * Cyclomatic Complexity : 2
 * Cognitive  Complexity : 1
 */

import { useEffect, useState } from 'react';
import type { UserProfile } from '@/contexts/AuthCore';
import { isParentRole, isTeacherRole } from '@/services/identity/roleService';
import { PARENT_PIN_STATUS_CHANGED_EVENT, isParentPinSet } from '@/services/parent/parentPinService';
import { hasLocalFirstParentAccess } from '@/services/parent/parentAccessService';

export interface ParentAccessState {
  readonly pinSet: boolean;
  readonly isParent: boolean;
  readonly isTeacher: boolean;
  readonly hasParentAccess: boolean;
}

export function useParentAccess(
  user: UserProfile | null,
  isAuthenticated: boolean,
): ParentAccessState {
  const [pinSet, setPinSet] = useState(() => isParentPinSet());

  useEffect(() => {
    const refreshPinSet = () => setPinSet(isParentPinSet());
    refreshPinSet();

    if (typeof window === 'undefined') return;
    window.addEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinSet);
    return () => window.removeEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinSet);
  }, []);

  const isParent = isParentRole(user);
  const isTeacher = isTeacherRole(user);
  const localAccess = hasLocalFirstParentAccess(isAuthenticated, user?.role);

  return {
    pinSet,
    isParent,
    isTeacher,
    hasParentAccess: isParent || isTeacher || localAccess,
  };
}

