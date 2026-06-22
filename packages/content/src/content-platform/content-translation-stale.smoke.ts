import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentRepository } from "./content-repository";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";

type Payload = Record<string, never>;

function createTranslationEnvelope(
  id: string,
  sourceVersionId: string,
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale: "es",
    lineage: {
      kind: "translation",
      sourceVersionId,
    },
    translation: {
      sourceVersionId,
      completeness: "complete",
    },
    provenance: { origin: "translator" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

function createSourceEnvelope(id: string): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale: "en",
    lineage: { kind: "source" },
    provenance: { origin: "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find() {
    return [];
  },
  async createRootAndVersion() {
    return;
  },
  async createVersion() {
    return;
  },
  async markVersionApproved(versionId: string) {
    return;
  },
  async markVersionPublished(versionId: string) {
    return;
  },
  async markVersionRetired(versionId: string) {
    return;
  },
};

const contentService = new ContentService(repository);
const resolutionService = new ContentResolutionService(repository);

const matchingTranslation = createTranslationEnvelope("ver_match", "source_1");
const staleTranslation = createTranslationEnvelope("ver_stale", "source_2");
const nonTranslation = createSourceEnvelope("ver_source");

if (contentService.isTranslationStale(matchingTranslation, "source_1")) {
  throw new Error("matching sourceVersionId should not be stale");
}

if (!contentService.isTranslationStale(staleTranslation, "source_1")) {
  throw new Error("different sourceVersionId should be stale");
}

if (contentService.isTranslationStale(nonTranslation, "source_1")) {
  throw new Error("non-translation item should not be stale");
}

const filtered = resolutionService.filterOutStaleTranslations(
  [matchingTranslation, staleTranslation, nonTranslation],
  "source_1",
);

if (filtered.length !== 2) {
  throw new Error("stale translations should be filtered out while non-translation items remain");
}

if (filtered[0].id !== "ver_match" || filtered[1].id !== "ver_source") {
  throw new Error("filtered items were not preserved in the expected order");
}
