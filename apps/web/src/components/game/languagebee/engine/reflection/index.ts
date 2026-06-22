// @languagebee-mode
/**
 * LanguageBee — Reflection engine public API.
 * Pure, dependency-free metacognition logic (no React, no app services).
 */
export type {
  ReflectionMode,
  ReflectionOption,
  ReflectionResult,
  ReflectionTriggerInput,
} from './types';
export { resolveReflectionMode, shouldAutoPlayReflectionTts } from './reflectionMode';
export { shouldReflect, REFLECTION_CADENCE } from './triggerPolicy';
export { resolveReflectionContent, type ResolvedReflectionContent } from './content';
