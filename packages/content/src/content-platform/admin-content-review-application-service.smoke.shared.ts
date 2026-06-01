import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { createContentPlatformServices } from "./content-platform-services";

type Payload = Record<string, never>;

export function createEnvelope(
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

export function assertCall(actual: string | undefined, expected: string, message: string): void {
  if (actual !== expected) throw new Error(message);
}

export function assertSequence(actual: string[], expected: string[], message: string): void {
  if (actual.length !== expected.length) throw new Error(message);
  let index = 0;
  for (const expectedCall of expected) {
    if (actual[index] !== expectedCall) throw new Error(message);
    index += 1;
  }
}

export function createAdminContentReviewSmokeContext() {
  const pendingSource = createEnvelope("s_pending", false, undefined, "pending_review", "unpublished");
  const pendingTranslation = createEnvelope("t_pending", true, "source-v1", "pending_review", "unpublished");
  const approvedTranslation = createEnvelope("t_approved", true, "source-v1", "approved", "published");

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

  const services = createContentPlatformServices(repository);

  return {
    services,
    receivedQueries,
    lifecycleCalls,
    pendingSource,
    pendingTranslation,
    approvedTranslation,
  };
}