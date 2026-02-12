import type { ReflectionResponse } from '@/components/game/ReflectionGate';

// Keep the import for future call sites that want type safety.
void (null as unknown as ReflectionResponse);

/**
 * Rule: Persist session first, then open ReflectionGate.
 * Reflection must never block saving.
 */
export async function persistThenReflect<T>(opts: {
  persist: () => T | Promise<T>;
  openReflection?: (persisted?: T) => void;
}): Promise<T> {
  const persisted = await opts.persist();
  try {
    opts.openReflection?.(persisted);
  } catch {
    // non-blocking
  }
  return persisted;
}
