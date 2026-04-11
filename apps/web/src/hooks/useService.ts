/**
 * Hook: useService — resolve a dependency from the DI container.
 *
 * @example
 * const tts = useService<ITTSPort>(TOKENS.TTS);
 */

import { useContext, createContext } from 'react';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';

type ContainerType = typeof ServiceContainer;

// Shared context — must match ServiceProvider
export const ServiceContext = createContext<ContainerType | null>(null);

export function useService<T>(token: symbol): T {
  const container = useContext(ServiceContext);
  if (!container) {
    throw new Error('useService must be used within a <ServiceProvider>');
  }
  return container.resolve<T>(token);
}

