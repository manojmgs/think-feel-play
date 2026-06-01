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
if (!services.adminApiAdapter) throw new Error("adminApiAdapter not exposed by services bundle");

// normalizeQuery strips unknown fields
const normalized = services.adminApiAdapter.normalizeQuery({ moduleId: "m1", locale: "es", ownerId: "o1", currentSourceVersionId: "s1", unknown: "x" } as any);
if ((normalized as any).unknown) throw new Error("normalizeQuery did not strip unknown fields");
if (normalized.moduleId !== "m1" || normalized.locale !== "es" || normalized.ownerId !== "o1" || normalized.currentSourceVersionId !== "s1") throw new Error("normalizeQuery did not preserve allowed fields");

// getDashboard delegates
const dashboard = await services.adminApiAdapter.getDashboard({ locale: "en", currentSourceVersionId: "current-src" });
if (!dashboard || !dashboard.summary) throw new Error("adminApiAdapter.getDashboard did not delegate correctly");

// getTranslations delegates
const translations = await services.adminApiAdapter.getTranslations({ locale: "es", currentSourceVersionId: "current-src" });
if (!translations || !translations.pendingTranslations) throw new Error("adminApiAdapter.getTranslations did not delegate correctly");

// getSources delegates
const sources = await services.adminApiAdapter.getSources({ locale: "en" });
if (!sources || !sources.pendingSources) throw new Error("adminApiAdapter.getSources did not delegate correctly");

// getOverview delegates
const overview = await services.adminApiAdapter.getOverview({ locale: "en", currentSourceVersionId: "current-src" });
if (!overview || !overview.reviewDashboard || !overview.translationReview || !overview.sourceReview) throw new Error("adminApiAdapter.getOverview did not delegate correctly");

void services;
