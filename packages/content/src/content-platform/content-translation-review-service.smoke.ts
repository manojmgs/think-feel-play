import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentTranslationReviewService } from "./content-translation-review-service";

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

const pendingTranslation = createEnvelope("t_pending", true, "source-v1", "pending_review", "unpublished");
const approvedTranslation = createEnvelope("t_pub", true, "source-v1", "approved", "published");
const nonTranslation = createEnvelope("src", false, undefined, "approved", "published");

const receivedQueries: ContentQuery[] = [];
const lifecycleCalls: string[] = [];

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery) {
    receivedQueries.push(query);
    if (query.workflowState === "pending_review") return [pendingTranslation as unknown as BaseContentEnvelope<TPayload>];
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
    lifecycleCalls.push(`approved:${arguments[0]}`);
    return;
  },
  async markVersionPublished() {
    lifecycleCalls.push(`published:${arguments[0]}`);
    return;
  },
  async markVersionRetired() {
    lifecycleCalls.push(`retired:${arguments[0]}`);
    return;
  },
};

const svc = new ContentTranslationReviewService(repository);

// pending translations delegation
const pending = await svc.getPendingTranslations();
if (pending.length !== 1 || pending[0].id !== "t_pending") throw new Error("getPendingTranslations did not return expected items");
const lastQuery = receivedQueries[receivedQueries.length - 1];
if (lastQuery.workflowState !== "pending_review") throw new Error("getPendingTranslations did not delegate workflowState = 'pending_review'");

// approved translations delegation
const approved = await svc.getApprovedTranslations();
if (approved.length !== 1 || approved[0].publication.state !== "published") throw new Error("getApprovedTranslations did not return published items");
const lastQuery2 = receivedQueries[receivedQueries.length - 1];
if (!lastQuery2.publishedOnly) throw new Error("getApprovedTranslations did not delegate publishedOnly = true");

// freshness checks
if (!svc.isTranslationCurrent(pendingTranslation, "source-v1")) throw new Error("isTranslationCurrent should return true for current translation");
const staleEnvelope = { ...pendingTranslation, translation: { ...(pendingTranslation.translation as any), sourceVersionId: "source-old" } } as BaseContentEnvelope<Payload>;
if (svc.isTranslationCurrent(staleEnvelope, "source-v1")) throw new Error("isTranslationCurrent should return false for stale translation");
if (!svc.isTranslationCurrent(nonTranslation, "source-v1")) throw new Error("isTranslationCurrent should return true for non-translation items");

void svc;

// lifecycle operations
await svc.approveTranslation("v1");
await svc.publishTranslation("v1");
await svc.retireTranslation("v2");

if (lifecycleCalls[0] !== "approved:v1" || lifecycleCalls[1] !== "published:v1" || lifecycleCalls[2] !== "retired:v2") {
  throw new Error("Translation lifecycle methods did not call repository in expected order");
}
