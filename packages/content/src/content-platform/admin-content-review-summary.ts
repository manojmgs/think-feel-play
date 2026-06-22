import type { BaseContentEnvelope } from "./content-envelope";
import {
  groupApprovedPublishedTranslationsByModule,
  groupPendingSourceItemsByModule,
  groupPendingTranslationsByLocale,
  groupStaleTranslationsBySourceVersion,
} from "./admin-content-review-shaping";

export function buildPendingSourceModuleLabel(moduleId: string, count: number): string {
  return `${moduleId} (${count})`;
}

export function buildPendingTranslationLocaleLabel(locale: string, count: number): string {
  return `${locale} (${count})`;
}

export function buildApprovedTranslationModuleLabel(moduleId: string, count: number): string {
  return `${moduleId} (${count})`;
}

export function buildStaleTranslationSourceVersionLabel(sourceVersionId: string, count: number): string {
  return `${sourceVersionId} (${count})`;
}

export function buildGroupLabelsFromRecord(groups: Record<string, unknown[]>): string[] {
  return Object.keys(groups).map((key) => `${key} (${groups[key].length})`);
}

export function buildPendingSourceSummary<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
) {
  const groups = groupPendingSourceItemsByModule(items);
  const byModule: Record<string, number> = {};
  let total = 0;

  for (const key of Object.keys(groups)) {
    const count = groups[key].length;
    byModule[key] = count;
    total += count;
  }

  return { total, byModule };
}

export function buildPendingTranslationSummary<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
) {
  const groups = groupPendingTranslationsByLocale(items);
  const byLocale: Record<string, number> = {};
  let total = 0;

  for (const key of Object.keys(groups)) {
    const count = groups[key].length;
    byLocale[key] = count;
    total += count;
  }

  return { total, byLocale };
}

export function buildApprovedTranslationSummary<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
) {
  const groups = groupApprovedPublishedTranslationsByModule(items);
  const byModule: Record<string, number> = {};
  let total = 0;

  for (const key of Object.keys(groups)) {
    const count = groups[key].length;
    byModule[key] = count;
    total += count;
  }

  return { total, byModule };
}

export function buildStaleTranslationSummary<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
) {
  const groups = groupStaleTranslationsBySourceVersion(items);
  const bySourceVersionId: Record<string, number> = {};
  let total = 0;

  for (const key of Object.keys(groups)) {
    const count = groups[key].length;
    bySourceVersionId[key] = count;
    total += count;
  }

  return { total, bySourceVersionId };
}