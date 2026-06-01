import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";

type Payload = Record<string, never>;

const attempts: string[] = [];

function createEnvelope(id: string, locale: string): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale,
    lineage: { kind: "source" },
    provenance: { origin: "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const esItems = [createEnvelope("ver_es_1", "es")];
const enItems = [createEnvelope("ver_en_1", "en")];

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery): Promise<BaseContentEnvelope<TPayload>[]> {
    attempts.push(query.locale ?? "");

    if (query.locale === "es") {
      return esItems as BaseContentEnvelope<TPayload>[];
    }

    if (query.locale === "en") {
      return enItems as BaseContentEnvelope<TPayload>[];
    }

    return [] as BaseContentEnvelope<TPayload>[];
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

const resolutionService = new ContentResolutionService(repository);
const contentService = new ContentService(repository);

void (async () => {
  attempts.length = 0;
  const preferredResults = await contentService.findPublishedWithCanonicalFallback(
    { moduleId: "logic-detectives" },
    ["fr", "es"],
    "en",
    resolutionService,
  );

  if (preferredResults[0]?.locale !== "es") {
    throw new Error("preferred locale query results were not returned first");
  }

  if (attempts.slice(0, 2).join(",") !== "fr,es") {
    throw new Error("preferred locale order was not preserved");
  }

  attempts.length = 0;
  const fallbackResults = await resolutionService.findPublishedWithCanonicalFallback(
    { moduleId: "logic-detectives" },
    ["fr"],
    "en",
  );

  if (fallbackResults[0]?.locale !== "en") {
    throw new Error("canonical locale query fallback did not run when preferred locales were empty");
  }

  if (attempts.slice(0, 2).join(",") !== "fr,en") {
    throw new Error("canonical fallback locale order was not preserved");
  }
})();
