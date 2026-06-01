import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentReviewApplicationService } from "./content-review-application-service";

type Payload = Record<string, never>;

function createEnvelope(id: string, workflowState: "draft" | "pending_review" | "approved", publicationState: "unpublished" | "published") {
  return {
    id,
    rootId: id,
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale: "en",
    lineage: { kind: "source" },
    provenance: { origin: "system" },
    workflow: { state: workflowState },
    publication: { state: publicationState },
    payload: {},
  } as BaseContentEnvelope<Payload>;
}

const pending = createEnvelope("pending_1", "pending_review", "unpublished");
const published = createEnvelope("pub_1", "approved", "published");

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

    if (query.workflowState === "pending_review") return [pending as unknown as BaseContentEnvelope<TPayload>];
    if (query.publishedOnly) return [published as unknown as BaseContentEnvelope<TPayload>];
    return [];
  },
  async createRootAndVersion() {
    return;
  },
  async createVersion() {
    return;
  },
  async markVersionApproved(versionId: string) {
    lifecycleCalls.push(`approved:${versionId}`);
    return;
  },
  async markVersionPublished(versionId: string) {
    lifecycleCalls.push(`published:${versionId}`);
    return;
  },
  async markVersionRetired(versionId: string) {
    lifecycleCalls.push(`retired:${versionId}`);
    return;
  },
};

const svc = new ContentReviewApplicationService(repository);

// pending review delegation
const pendingItems = await svc.getPendingReviewItems();
if (pendingItems.length !== 1 || pendingItems[0].workflow.state !== "pending_review") {
  throw new Error("getPendingReviewItems did not return pending items");
}

const lastQuery = receivedQueries[receivedQueries.length - 1];
if (lastQuery.workflowState !== "pending_review") {
  throw new Error("getPendingReviewItems did not delegate workflowState = 'pending_review'");
}

// approved published delegation
const publishedItems = await svc.getApprovedPublishedItems();
if (publishedItems.length !== 1 || publishedItems[0].publication.state !== "published") {
  throw new Error("getApprovedPublishedItems did not return published items");
}

// approve flow should call repository.markVersionApproved then markVersionPublished
await svc.approveForPublication("v1");
if (lifecycleCalls[0] !== "approved:v1" || lifecycleCalls[1] !== "published:v1") {
  throw new Error("approveForPublication did not call approve+publish in order");
}

// retire flow should call markVersionRetired
await svc.retirePublishedVersion("v2");
if (lifecycleCalls[lifecycleCalls.length - 1] !== "retired:v2") {
  throw new Error("retirePublishedVersion did not call markVersionRetired");
}

void svc;
