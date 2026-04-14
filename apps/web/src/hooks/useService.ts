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
  const activeContainer = container ?? ServiceContainer;
  if (!container) {
    // Tests and isolated renders can safely fall back to the shared container.
    // The app still uses the provider when mounted normally.
    console.warn('[useService] ServiceProvider missing; falling back to shared ServiceContainer.');
  }
  return activeContainer.resolve<T>(token);
}

export function useOptionalService<T>(token: symbol): T | null {
  const container = useContext(ServiceContext) ?? ServiceContainer;
  try {
    return container.resolve<T>(token);
  } catch {
    return null;
  }
}

