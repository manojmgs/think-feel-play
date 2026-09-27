// @languagebee-mode
/**
 * LanguageBee — registry of shipped task packs (D14).
 *
 * Packs are versioned data. Every registered pack must pass
 * `taskPacks.compliance.test.ts`; only teacher-approved tasks are served.
 * Slice 1 A1–B1 Spanish packs are added here as they are authored and approved.
 */
import type { TaskPack } from '../types/taskPack';

export const TASK_PACKS: readonly TaskPack[] = [];

export function taskPacksFor(targetLanguage: string, packs: readonly TaskPack[] = TASK_PACKS): TaskPack[] {
  return packs.filter((pack) => pack.targetLanguage === targetLanguage);
}
