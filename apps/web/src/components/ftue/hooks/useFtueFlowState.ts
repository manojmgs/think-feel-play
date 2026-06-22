import { useCallback, useEffect, useState } from 'react';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { useFTUECloudSync } from '@/hooks/useFTUECloudSync';
import {
  resolveFtueSyncRole,
  resolveInitialFtueSyncRole,
} from '@/services/ftue/ftueSyncRoleService';
import {
  mapCloudToLocalState,
  mapLocalToCloudState,
  selectIsParentGuardian,
} from '../ftueFlow.state';
import { initialFTUEState, type FTUEState } from '../ftueFlow.types';

interface UseFtueFlowStateResult {
  state: FTUEState;
  draftHydrated: boolean;
  isParentGuardian: boolean;
  setState: (updater: FTUEState | ((prev: FTUEState) => FTUEState)) => void;
  updateState: (updates: Partial<FTUEState>) => void;
  goToStep: (step: FTUEState['currentStep']) => void;
}

/**
 * Bridges FTUE cloud sync payloads with the strongly typed local orchestrator state.
 */
export function useFtueFlowState(initialStateSeed?: Partial<FTUEState> | null): UseFtueFlowStateResult {
  const [syncRole, setSyncRole] = useState(() => resolveInitialFtueSyncRole(browserStorage));
  const {
    state: cloudState,
    setState: setCloudState,
    isLoading: ftueIsLoading,
  } = useFTUECloudSync(syncRole);

  const state = cloudState
    ? mapCloudToLocalState(cloudState as unknown as Record<string, unknown> | null)
    : { ...initialFTUEState, ...initialStateSeed };
  const draftHydrated = !ftueIsLoading;

  useEffect(() => {
    const nextSyncRole = resolveFtueSyncRole(state.role);
    if (nextSyncRole !== syncRole) {
      setSyncRole(nextSyncRole);
    }
  }, [state.role, syncRole]);

  const setState = useCallback((updater: FTUEState | ((prev: FTUEState) => FTUEState)) => {
    setCloudState((previousCloudState) => {
      const previousState = mapCloudToLocalState(previousCloudState as unknown as Record<string, unknown> | null);
      const nextState = typeof updater === 'function' ? updater(previousState) : updater;
      return mapLocalToCloudState(nextState) as unknown as typeof previousCloudState;
    });
  }, [setCloudState]);

  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState((previousState) => ({ ...previousState, ...updates }));
  }, [setState]);

  const goToStep = useCallback((step: FTUEState['currentStep']) => {
    updateState({ currentStep: step });
  }, [updateState]);

  useEffect(() => {
    if (state.parentPinSet && state.currentStep === 'parent-pin') {
      updateState({ currentStep: state.role === 'parent' ? 'create-profile' : 'age' });
    }
  }, [state.parentPinSet, state.currentStep, state.role, updateState]);

  return {
    state,
    draftHydrated,
    isParentGuardian: selectIsParentGuardian(state),
    setState,
    updateState,
    goToStep,
  };
}

