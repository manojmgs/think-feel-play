// @languagebee-mode
/**
 * LanguageBee — registry of shipped content (D14, C2–C5).
 *
 * Per target language: one can-do catalogue, one cast, and task packs.
 * Everything registered here must pass `taskPacks.compliance.test.ts`.
 * Only teacher-approved tasks reach production; drafts play in dev builds only.
 */
import type { CanDoCatalogue, Cast } from '../types/contentCatalogue';
import type { TaskDefinition, TaskPack } from '../types/taskPack';
import { servableTasks } from '../engine/taskPackCompliance';
import { ES_CAN_DO_CATALOGUE } from './es/canDoCatalogue.es';
import { ES_CAST } from './es/cast.es';

export const CAN_DO_CATALOGUES: readonly CanDoCatalogue[] = [ES_CAN_DO_CATALOGUE];
export const CASTS: readonly Cast[] = [ES_CAST];
export const TASK_PACKS: readonly TaskPack[] = [];

export function taskPacksFor(targetLanguage: string, packs: readonly TaskPack[] = TASK_PACKS): TaskPack[] {
  return packs.filter((pack) => pack.targetLanguage === targetLanguage);
}

export function canDoCatalogueFor(targetLanguage: string): CanDoCatalogue | undefined {
  return CAN_DO_CATALOGUES.find((catalogue) => catalogue.targetLanguage === targetLanguage);
}

export function castFor(targetLanguage: string): Cast | undefined {
  return CASTS.find((cast) => cast.targetLanguage === targetLanguage);
}

/** Tasks a child may play in this build (drafts only in development). */
export function playableTasks(pack: TaskPack): TaskDefinition[] {
  return servableTasks(pack, { includeDrafts: import.meta.env.DEV });
}
