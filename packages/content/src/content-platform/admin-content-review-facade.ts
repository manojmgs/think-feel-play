import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery } from "./content-repository";
import {
  buildApprovedTranslationRows,
  buildPendingSourceRows,
  buildPendingTranslationRows,
  buildStaleTranslationRows,
} from "./admin-content-review-shaping";
import {
  buildApprovedTranslationSummary,
  buildPendingSourceSummary,
  buildPendingTranslationSummary,
  buildStaleTranslationSummary,
} from "./admin-content-review-summary";

type ReviewQuery = Partial<ContentQuery> & { currentSourceVersionId?: string };

export interface AdminContentReviewFacadeDependencies {
  getPendingSourceItems<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]>;
  getPendingTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]>;
  getApprovedPublishedTranslations<TPayload = unknown>(
    query?: Partial<ContentQuery>,
  ): Promise<BaseContentEnvelope<TPayload>[]>;
  getStaleTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): BaseContentEnvelope<TPayload>[];
  getCurrentTranslations<TPayload = unknown>(
    items: BaseContentEnvelope<TPayload>[],
    currentSourceVersionId?: string,
  ): BaseContentEnvelope<TPayload>[];
}

export async function getReviewDashboardData<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  query?: ReviewQuery,
) {
  const pendingSourceItems = await deps.getPendingSourceItems<TPayload>(query);
  const pendingTranslations = await deps.getPendingTranslations<TPayload>(query);
  const approvedTranslations = await deps.getApprovedPublishedTranslations<TPayload>(query);

  const staleTranslations: BaseContentEnvelope<TPayload>[] = query?.currentSourceVersionId
    ? deps.getStaleTranslations(approvedTranslations, query.currentSourceVersionId)
    : [];

  return buildReviewDashboardDataBundle(deps, {
    pendingSourceItems,
    pendingTranslations,
    approvedTranslations,
    staleTranslations,
    currentSourceVersionId: query?.currentSourceVersionId,
  });
}

export async function getTranslationReviewData<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  query?: ReviewQuery,
) {
  const pendingTranslations = await deps.getPendingTranslations<TPayload>(query);
  const approvedTranslations = await deps.getApprovedPublishedTranslations<TPayload>(query);

  const staleTranslations: BaseContentEnvelope<TPayload>[] = query?.currentSourceVersionId
    ? deps.getStaleTranslations(approvedTranslations, query.currentSourceVersionId)
    : [];

  const currentTranslations: BaseContentEnvelope<TPayload>[] = query?.currentSourceVersionId
    ? deps.getCurrentTranslations(approvedTranslations, query.currentSourceVersionId)
    : approvedTranslations;

  return {
    pendingTranslations: buildPendingTranslationSummary(pendingTranslations),
    approvedTranslations: buildApprovedTranslationSummary(approvedTranslations),
    staleTranslations: buildStaleTranslationSummary(staleTranslations),
    currentTranslations: { total: currentTranslations.length },
    pendingTranslationRows: buildPendingTranslationRows(pendingTranslations),
    approvedTranslationRows: buildApprovedTranslationRows(approvedTranslations),
    staleTranslationRows: buildStaleTranslationRows(staleTranslations, () => false),
    currentTranslationRows: buildApprovedTranslationRows(currentTranslations),
  };
}

export async function getSourceReviewData<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  query?: Partial<ContentQuery>,
) {
  const pendingSourceItems = await deps.getPendingSourceItems<TPayload>(query);

  return {
    pendingSources: buildPendingSourceSummary(pendingSourceItems),
    pendingSourceRows: buildPendingSourceRows(pendingSourceItems),
  };
}

export function buildReviewDashboardSummary<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  input: {
    pendingSourceItems: BaseContentEnvelope<TPayload>[];
    pendingTranslations: BaseContentEnvelope<TPayload>[];
    approvedTranslations: BaseContentEnvelope<TPayload>[];
    staleTranslations: BaseContentEnvelope<TPayload>[];
    currentSourceVersionId?: string;
  },
) {
  const pendingSources = buildPendingSourceSummary(input.pendingSourceItems);
  const pendingTranslations = buildPendingTranslationSummary(input.pendingTranslations);
  const approvedTranslations = buildApprovedTranslationSummary(input.approvedTranslations);
  const staleTranslations = buildStaleTranslationSummary(input.staleTranslations);

  const allTranslations = [
    ...(input.pendingTranslations ?? []),
    ...(input.approvedTranslations ?? []),
    ...(input.staleTranslations ?? []),
  ];

  const currentTranslationCount = deps.getCurrentTranslations(
    allTranslations,
    input.currentSourceVersionId,
  ).length;

  return {
    pendingSources,
    pendingTranslations,
    approvedTranslations,
    staleTranslations,
    counts: {
      pendingSourceCount: pendingSources.total,
      pendingTranslationCount: pendingTranslations.total,
      approvedTranslationCount: approvedTranslations.total,
      staleTranslationCount: staleTranslations.total,
      currentTranslationCount,
    },
  };
}

export function buildReviewDashboardDataBundle<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  input: {
    pendingSourceItems: BaseContentEnvelope<TPayload>[];
    pendingTranslations: BaseContentEnvelope<TPayload>[];
    approvedTranslations: BaseContentEnvelope<TPayload>[];
    staleTranslations: BaseContentEnvelope<TPayload>[];
    currentSourceVersionId?: string;
  },
) {
  const summary = buildReviewDashboardSummary(deps, input);

  return {
    summary,
    pendingSourceRows: buildPendingSourceRows(input.pendingSourceItems),
    pendingTranslationRows: buildPendingTranslationRows(input.pendingTranslations),
    approvedTranslationRows: buildApprovedTranslationRows(input.approvedTranslations),
    staleTranslationRows: buildStaleTranslationRows(input.staleTranslations, () => false),
  };
}

export async function getAdminReviewOverview<TPayload = unknown>(
  deps: AdminContentReviewFacadeDependencies,
  query?: ReviewQuery,
) {
  const reviewDashboard = await getReviewDashboardData<TPayload>(deps, query);
  const translationReview = await getTranslationReviewData<TPayload>(deps, query);
  const sourceReview = await getSourceReviewData<TPayload>(deps, query);

  return {
    reviewDashboard,
    translationReview,
    sourceReview,
  };
}