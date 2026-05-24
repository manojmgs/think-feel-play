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
  setDemoPortalMode,
  enableParentPortal,
} from '@/services/demo/demoModeService';
import { startKidFtueFromDemo } from '@/components/ftue/ftueState';

import type { ProfileMode } from '@/hooks/useProfileMode';
import type { PinGatedActionAPI } from '@/hooks/usePinGatedAction';
import type { ParentAccessState } from '@/hooks/useParentAccess';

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
      await startKidFtueFromDemo({ age: demoAge });
      navigate('/ftue', { replace: true });
    } catch {
      toast({ title: 'Setup failed', description: 'Please try again.', variant: 'destructive' });
    }
  }, [demoAge, navigate]);

  const handleParentAccess = useCallback(() => {
    if (isInDemoMode) {
      enableParentPortal();
      setDemoPortalMode('parent');
      navigate('/parent', { replace: true });
      return;
    }
    if (isAuthenticated && !access.hasParentAccess) {
      toast({
        title: 'Parent access required',
        description: 'Please upgrade to Parent Admin to use the parent portal.',
        variant: 'destructive',
      });
      return;
    }
    if (!access.pinSet) {
      toast({
        title: 'Set Parent PIN first',
        description: 'Complete onboarding to set a Parent PIN, then try again.',
        variant: 'destructive',
      });
      return;
    }
    pinGate.requestPin('parent-portal');
  }, [isInDemoMode, isAuthenticated, access, pinGate, navigate]);

  const handleTeacherAccess = useCallback(() => {
    if (isInDemoMode) {
      setDemoPortalMode('teacher');
      navigate('/teacher', { replace: true });
      return;
    }
    if (isAuthenticated && !access.isTeacher) {
      toast({
        title: 'Teacher access required',
        description: 'Please subscribe as Teacher Admin to use the teacher portal.',
        variant: 'destructive',
      });
      return;
    }
    navigate('/teacher');
  }, [isInDemoMode, isAuthenticated, access.isTeacher, navigate]);

  const handleRequestCreate = useCallback(() => {
    if (!access.pinSet) {
      toast({
        title: 'Set Parent PIN first',
        description: 'Go to Parent portal to set up your PIN, then create profiles.',
        variant: 'destructive',
      });
      navigate('/parent');
      return;
    }
    pinGate.requestPin('create-profile');
  }, [access.pinSet, pinGate, navigate]);

  return {
    handlePinVerified,
    handleGuestDemoComplete,
    handleCompleteFtue,
    handleParentAccess,
    handleTeacherAccess,
    handleRequestCreate,
  } as const;
}

