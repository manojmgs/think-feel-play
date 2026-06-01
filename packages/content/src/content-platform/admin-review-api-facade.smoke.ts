import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { createContentPlatformServices } from "./content-platform-services";

type Payload = Record<string, never>;

function createEnvelope(
  id: string,
  isTranslation: boolean,
  sourceVersionId?: string,
  workflowState: "pending_review" | "approved" = "pending_review",
  publicationState: "unpublished" | "published" = "unpublished",
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale: isTranslation ? "es" : "en",
    lineage: isTranslation ? { kind: "translation", sourceVersionId } : { kind: "source" },
    translation: isTranslation ? { sourceVersionId: sourceVersionId ?? "source-v1", completeness: "complete" } : undefined,
    provenance: { origin: "system" },
    workflow: { state: workflowState },
    publication: { state: publicationState },
    payload: {},
  } as BaseContentEnvelope<Payload>;
}

const pendingSource = createEnvelope("s_pending", false, undefined, "pending_review", "unpublished");
const pendingTranslation = createEnvelope("t_pending", true, "source-v1", "pending_review", "unpublished");
const approvedTranslation = createEnvelope("t_approved", true, "source-v1", "approved", "published");

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery) {
    if (query.workflowState === "pending_review") {
      if (query.locale === "es") return [pendingTranslation as unknown as BaseContentEnvelope<TPayload>];
      if (query.locale === "en") return [pendingSource as unknown as BaseContentEnvelope<TPayload>];
      return [pendingSource as unknown as BaseContentEnvelope<TPayload>];
    }
    if (query.publishedOnly) return [approvedTranslation as unknown as BaseContentEnvelope<TPayload>];
    return [];
  },
  async createRootAndVersion() {
    return;
  },
  async createVersion() {
    return;
  },
  async markVersionApproved() {
    return;
  },
  async markVersionPublished() {
    return;
  },
  async markVersionRetired() {
    return;
  },
};

const services = createContentPlatformServices(repository);
if (!services.adminApi) throw new Error("adminApi not exposed by services bundle");

// getDashboard delegates to adminReview.getReviewDashboardData
const dashboard = await services.adminApi.getDashboard({ locale: "en", currentSourceVersionId: "current-src" });
if (!dashboard || !dashboard.summary) throw new Error("adminApi.getDashboard did not delegate to adminReview.getReviewDashboardData");

// getTranslations delegates to adminReview.getTranslationReviewData
const translations = await services.adminApi.getTranslations({ locale: "es", currentSourceVersionId: "current-src" });
if (!translations || !translations.pendingTranslations) throw new Error("adminApi.getTranslations did not delegate to adminReview.getTranslationReviewData");

// getSources delegates to adminReview.getSourceReviewData
const sources = await services.adminApi.getSources({ locale: "en" });
if (!sources || !sources.pendingSources) throw new Error("adminApi.getSources did not delegate to adminReview.getSourceReviewData");

// getOverview delegates to adminReview.getAdminReviewOverview
const overview = await services.adminApi.getOverview({ locale: "en", currentSourceVersionId: "current-src" });
if (!overview || !overview.reviewDashboard || !overview.translationReview || !overview.sourceReview) throw new Error("adminApi.getOverview did not delegate to adminReview.getAdminReviewOverview");

void services;
