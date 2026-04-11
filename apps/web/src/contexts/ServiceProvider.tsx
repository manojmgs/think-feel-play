/**
 * ServiceProvider — React context for the DI container.
 *
 * Wraps the app tree so any component can call useService(TOKENS.TTS)
 * to resolve a port implementation without importing concrete adapters.
 *
 * Phase 3: DI meets React.
 */

import React, { useMemo } from 'react';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { ServiceContext } from '@/hooks/useService';

interface ServiceProviderProps {
  children: React.ReactNode;
}

/**
 * Provides the DI container to the React tree.
 * Must be wrapped around the app AFTER bootstrap() is called.
 */
export function ServiceProvider({ children }: ServiceProviderProps): React.JSX.Element {
  const container = useMemo(() => ServiceContainer, []);
  return (
    <ServiceContext.Provider value={container}>
      {children}
    </ServiceContext.Provider>
  );
}
