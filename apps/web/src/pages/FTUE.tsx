import { useLocation, useNavigate } from 'react-router-dom';
import { FTUEFlow } from '@/components/ftue';
import type { FTUEState } from '@/components/ftue';
import type { FTUEStep } from '@/components/ftue/ftueFlow.types';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useAuth } from '@/contexts/useAuth';
import { useFtueCompletion } from '@/hooks/useFtueCompletion';
import { HydrationLoadingCard } from '@/components/ui/HydrationLoadingCard';
import { useFtueEntryGuards } from './ftue/useFtueEntryGuards';
import { useFtueCompletionFlow } from './ftue/useFtueCompletionFlow';

interface FtueRouteState {
  ftueSeed?: Partial<FTUEState> | null;
}

function resolveSeedRole(userRole: unknown, completedRole: FTUEState['role'] | null): FTUEState['role'] | null {
  if (completedRole) return completedRole;
  if (userRole === 'parent' || userRole === 'kid' || userRole === 'teacher') return userRole;
  return null;
}

function buildServerStepSeed(
  effectiveStep: FTUEStep | null,
  role: FTUEState['role'] | null,
): Partial<FTUEState> | null {
  if (!effectiveStep || effectiveStep === 'complete') return null;
  return { currentStep: effectiveStep, role };
}

export function FTUEPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { ftueRequired, ensureDemoProfile, createProfile } = usePlayerProfile();
  const { isAuthenticated, user } = useAuth();
  const ftueSeed = (location.state as FtueRouteState | null)?.ftueSeed ?? null;
  const {
    hydrated: completionHydrated,
    isCompleted: isCompletedHydrated,
    role: completedRole,
  } = useFtueCompletion();

  const { dbUserExists, demoSessionRoute, isDemoReentry, effectiveStep } = useFtueEntryGuards({
    isAuthenticated,
    user,
    completionHydrated,
    completedRole,
    isCompletedHydrated,
    ftueRequired,
  });

  const { handleComplete } = useFtueCompletionFlow({
    navigate,
    isAuthenticated,
    displayName: user?.displayName,
    ensureDemoProfile,
    createProfile,
  });

  // DB existence (`dbUserExists=true`) is authoritative — a known user never renders FTUE.
  if (!demoSessionRoute && !isDemoReentry && isAuthenticated && completionHydrated && dbUserExists === true) {
    return null;
  }

  if (!demoSessionRoute && !isDemoReentry && isAuthenticated && completionHydrated && dbUserExists === null) {
    return (
      <HydrationLoadingCard
        title="Restoring your setup…"
        description="We are checking the saved account state before opening the app."
      />
    );
  }

  // While completion is still hydrating, don't render the flow to avoid flicker.
  if (!completionHydrated) {
    return <HydrationLoadingCard />;
  }

  // Render the flow when required, on demo re-entry, or on a first anonymous visit.
  if (!demoSessionRoute && (isDemoReentry || ftueRequired || !isCompletedHydrated)) {
    const role = resolveSeedRole(user?.role, completedRole);
    const serverStepSeed = buildServerStepSeed(effectiveStep, role);
    return <FTUEFlow onComplete={handleComplete} initialStateSeed={ftueSeed ?? serverStepSeed} />;
  }

  return null;
}

export default FTUEPage;
