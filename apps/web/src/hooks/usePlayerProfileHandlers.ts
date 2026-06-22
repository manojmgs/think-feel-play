/**
 * usePlayerProfileHandlers.ts — All event handlers for the profile screen.
 * ─────────────────────────────────────────────────────────────────────────────
 * Extracts handler logic from PlayerProfile so the component function stays
 * thin and under the max-lines-per-function lint limit.
 *
 * SOLID  — Single Responsibility: owns event-dispatch logic only.
 * DRY    — Handlers live here once; component consumes the returned object.
 *
 * Cyclomatic Complexity : ≤3 per handler
 * Cognitive  Complexity : ≤2 per handler
 */

import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

import { ROLE_ROUTES, type DemoUserRole } from '@/services/identity/roleService';
import {
  ProfileEntryAction,
  resolveProfileEntry,
  type ProfileEntryResolution,
} from '@/services/profile/profileEntryAccessService';
import {
  setDemoPortalMode,
  enableParentPortal,
} from '@/services/demo/demoModeService';
import { startKidFtueFromDemo } from '@/components/ftue/ftueState';

import type { ProfileMode } from '@/hooks/useProfileMode';
import type { PinGatedActionAPI } from '@/hooks/usePinGatedAction';
import type { ParentAccessState } from '@/hooks/useParentAccess';
import type { NavigateFunction } from 'react-router-dom';

/* ─── Input context ──────────────────────────────────────────────────────────*/

interface HandlerContext {
  readonly isInDemoMode:    boolean;
  readonly demoAge:         number;
  readonly access:          ParentAccessState;
  readonly isAuthenticated: boolean;
  readonly pinGate:         PinGatedActionAPI;
  readonly setMode:         (mode: ProfileMode) => void;
  readonly setShowGuestDemo: (show: boolean) => void;
  readonly onContinueAsGuest: () => void;
}

function applyProfileEntryResolution(
  resolution: ProfileEntryResolution,
  navigate: NavigateFunction,
  pinGate: PinGatedActionAPI,
): void {
  if (resolution.kind === 'deny') {
    toast(resolution.toast);
    return;
  }

  if (resolution.kind === 'navigate') {
    if (resolution.toast) {
      toast(resolution.toast);
    }
    navigate(resolution.route, resolution.replace ? { replace: true } : undefined);
    return;
  }

  pinGate.requestPin(resolution.pinAction);
}

function openDemoPortal(mode: 'parent' | 'teacher', navigate: NavigateFunction): void {
  if (mode === 'parent') {
    enableParentPortal();
  }
  setDemoPortalMode(mode);
  navigate(mode === 'parent' ? '/parent' : '/teacher', { replace: true });
}

/* ─── Hook ───────────────────────────────────────────────────────────────────*/

export function usePlayerProfileHandlers({
  isInDemoMode,
  demoAge,
  access,
  isAuthenticated,
  pinGate,
  setMode,
  setShowGuestDemo,
  onContinueAsGuest,
}: HandlerContext) {
  const navigate = useNavigate();

  const handlePinVerified = useCallback(() => {
    const action = pinGate.onVerified();
    if (action === 'parent-portal') navigate('/parent');
    else if (action === 'create-profile') setMode('create');
  }, [pinGate, navigate, setMode]);

  const handleGuestDemoComplete = useCallback((role: DemoUserRole) => {
    setShowGuestDemo(false);
    const route = ROLE_ROUTES[role];
    if (route) navigate(route, { replace: true });
    else onContinueAsGuest();
  }, [setShowGuestDemo, navigate, onContinueAsGuest]);

  const handleCompleteFtue = useCallback(async () => {
    try {
      const ftueSeed = await startKidFtueFromDemo({ age: demoAge });
      navigate('/ftue', ftueSeed ? { replace: true, state: { ftueSeed } } : { replace: true });
    } catch {
      toast({ title: 'Setup failed', description: 'Please try again.', variant: 'destructive' });
    }
  }, [demoAge, navigate]);

  const handleParentAccess = useCallback(() => {
    if (isInDemoMode) {
      openDemoPortal('parent', navigate);
      return;
    }
    applyProfileEntryResolution(resolveProfileEntry({
      action: ProfileEntryAction.OpenParentPortal,
      isAuthenticated,
      access,
    }), navigate, pinGate);
  }, [access, isAuthenticated, isInDemoMode, navigate, pinGate]);

  const handleTeacherAccess = useCallback(() => {
    if (isInDemoMode) {
      openDemoPortal('teacher', navigate);
      return;
    }
    applyProfileEntryResolution(resolveProfileEntry({
      action: ProfileEntryAction.OpenTeacherPortal,
      isAuthenticated,
      access,
    }), navigate, pinGate);
  }, [access, isAuthenticated, isInDemoMode, navigate, pinGate]);

  const handleRequestCreate = useCallback(() => {
    applyProfileEntryResolution(resolveProfileEntry({
      action: ProfileEntryAction.CreateProfile,
      isAuthenticated,
      access,
    }), navigate, pinGate);
  }, [access, isAuthenticated, navigate, pinGate]);

  return {
    handlePinVerified,
    handleGuestDemoComplete,
    handleCompleteFtue,
    handleParentAccess,
    handleTeacherAccess,
    handleRequestCreate,
  } as const;
}

