import type { BaseContentEnvelope } from "./content-envelope";

type TranslationCurrentChecker<TPayload> = (
  envelope: BaseContentEnvelope<TPayload>,
  currentSourceVersionId?: string,
) => boolean;

export function getStaleTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  isTranslationCurrent: TranslationCurrentChecker<TPayload>,
  currentSourceVersionId?: string,
): BaseContentEnvelope<TPayload>[] {
  return items.filter(
    (envelope) =>
      envelope.lineage.kind === "translation" &&
      !isTranslationCurrent(envelope, currentSourceVersionId),
  );
}

export function getCurrentTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  isTranslationCurrent: TranslationCurrentChecker<TPayload>,
  currentSourceVersionId?: string,
): BaseContentEnvelope<TPayload>[] {
  return items.filter(
    (envelope) =>
      envelope.lineage.kind === "translation" &&
      isTranslationCurrent(envelope, currentSourceVersionId),
  );
}

export function countStaleTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  isTranslationCurrent: TranslationCurrentChecker<TPayload>,
  currentSourceVersionId?: string,
): number {
  return getStaleTranslations(items, isTranslationCurrent, currentSourceVersionId).length;
}

export function countCurrentTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  isTranslationCurrent: TranslationCurrentChecker<TPayload>,
  currentSourceVersionId?: string,
): number {
  return getCurrentTranslations(items, isTranslationCurrent, currentSourceVersionId).length;
}

export function takeFirstPendingSourceItems<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  count: number,
): BaseContentEnvelope<TPayload>[] {
  if (count <= 0) return [];
  return items.slice(0, count);
}

export function takeFirstPendingTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  count: number,
): BaseContentEnvelope<TPayload>[] {
  if (count <= 0) return [];
  return items.slice(0, count);
}

export function paginateApprovedPublishedTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  page: number,
  pageSize: number,
): BaseContentEnvelope<TPayload>[] {
  if (page <= 0 || pageSize <= 0) return [];
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function paginateStaleTranslations<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  page: number,
  pageSize: number,
): BaseContentEnvelope<TPayload>[] {
  if (page <= 0 || pageSize <= 0) return [];
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function sortPendingSourceItemsByModuleThenId<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): BaseContentEnvelope<TPayload>[] {
  return [...items].sort((left, right) =>
    left.moduleId.localeCompare(right.moduleId) || left.id.localeCompare(right.id),
  );
}

export function sortPendingTranslationsByLocaleThenId<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): BaseContentEnvelope<TPayload>[] {
  return [...items].sort((left, right) =>
    left.locale.localeCompare(right.locale) || left.id.localeCompare(right.id),
  );
}

export function sortApprovedPublishedTranslationsByModuleThenLocale<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): BaseContentEnvelope<TPayload>[] {
  return [...items].sort(
    (left, right) =>
      left.moduleId.localeCompare(right.moduleId) ||
      left.locale.localeCompare(right.locale) ||
      left.id.localeCompare(right.id),
  );
}

export function sortStaleTranslationsBySourceVersionThenLocale<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): BaseContentEnvelope<TPayload>[] {
  return items
    .filter((item) => item.lineage.kind === "translation")
    .slice()
    .sort(
      (left, right) =>
        (left.translation?.sourceVersionId ?? "").localeCompare(
          right.translation?.sourceVersionId ?? "",
        ) || left.locale.localeCompare(right.locale) || left.id.localeCompare(right.id),
    );
}

export function groupPendingSourceItemsByModule<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Record<string, BaseContentEnvelope<TPayload>[]> {
  const grouped: Record<string, BaseContentEnvelope<TPayload>[]> = {};
  for (const item of items) {
    if (!item.moduleId) continue;
    const bucket = grouped[item.moduleId] ?? [];
    bucket.push(item);
    grouped[item.moduleId] = bucket;
  }
  return grouped;
}

export function groupPendingTranslationsByLocale<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Record<string, BaseContentEnvelope<TPayload>[]> {
  const grouped: Record<string, BaseContentEnvelope<TPayload>[]> = {};
  for (const item of items) {
    if (!item.locale) continue;
    const bucket = grouped[item.locale] ?? [];
    bucket.push(item);
    grouped[item.locale] = bucket;
  }
  return grouped;
}

export function groupApprovedPublishedTranslationsByModule<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Record<string, BaseContentEnvelope<TPayload>[]> {
  const grouped: Record<string, BaseContentEnvelope<TPayload>[]> = {};
  for (const item of items) {
    if (!item.moduleId) continue;
    const bucket = grouped[item.moduleId] ?? [];
    bucket.push(item);
    grouped[item.moduleId] = bucket;
  }
  return grouped;
}

export function groupStaleTranslationsBySourceVersion<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Record<string, BaseContentEnvelope<TPayload>[]> {
  const grouped: Record<string, BaseContentEnvelope<TPayload>[]> = {};
  for (const item of items) {
    if (item.lineage.kind !== "translation") continue;
    const sourceVersionId = item.translation?.sourceVersionId;
    if (!sourceVersionId) continue;
    const bucket = grouped[sourceVersionId] ?? [];
    bucket.push(item);
    grouped[sourceVersionId] = bucket;
  }
  return grouped;
}

export function buildPendingSourceRows<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Array<{
  id: string;
  moduleId: string;
  locale: string;
  ownerId?: string;
  workflowState: string;
  publicationState: string;
}> {
  return items.map((item) => ({
    id: item.id,
    moduleId: item.moduleId,
    locale: item.locale,
    ownerId: item.ownerId,
    workflowState: item.workflow.state,
    publicationState: item.publication.state,
  }));
}

export function buildPendingTranslationRows<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Array<{
  id: string;
  moduleId: string;
  locale: string;
  sourceVersionId?: string;
  ownerId?: string;
  workflowState: string;
  publicationState: string;
}> {
  return items.map((item) => ({
    id: item.id,
    moduleId: item.moduleId,
    locale: item.locale,
    sourceVersionId: item.translation?.sourceVersionId,
    ownerId: item.ownerId,
    workflowState: item.workflow.state,
    publicationState: item.publication.state,
  }));
}

export function buildApprovedTranslationRows<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
): Array<{
  id: string;
  moduleId: string;
  locale: string;
  sourceVersionId?: string;
  ownerId?: string;
  publicationState: string;
}> {
  return items
    .filter((item) => item.lineage.kind === "translation" && item.publication.state === "published")
    .map((item) => ({
      id: item.id,
      moduleId: item.moduleId,
      locale: item.locale,
      sourceVersionId: item.translation?.sourceVersionId,
      ownerId: item.ownerId,
      publicationState: item.publication.state,
    }));
}

export function buildStaleTranslationRows<TPayload = unknown>(
  items: BaseContentEnvelope<TPayload>[],
  isTranslationCurrent: TranslationCurrentChecker<TPayload>,
  currentSourceVersionId?: string,
): Array<{
  id: string;
  moduleId: string;
  locale: string;
  sourceVersionId?: string;
  ownerId?: string;
}> {
  const stale = getStaleTranslations(items, isTranslationCurrent, currentSourceVersionId);
  return stale.map((item) => ({
    id: item.id,
    moduleId: item.moduleId,
    locale: item.locale,
    sourceVersionId: item.translation?.sourceVersionId,
    ownerId: item.ownerId,
  }));
}