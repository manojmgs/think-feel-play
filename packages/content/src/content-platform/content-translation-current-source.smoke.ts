import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentResolutionService } from "./content-resolution-service";

type Payload = Record<string, never>;

const resolutionCalls: string[] = [];
const findCalls: string[] = [];

function createEnvelope(
  id: string,
  locale: string,
  lineageKind: "source" | "translation",
  sourceVersionId?: string,
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root1",
    contentKind: "set",
    moduleId: "mod",
    ownerType: "platform",
    visibility: "public",
    canonicalLocale: "en",
    locale,
    lineage: lineageKind === "translation" ? { kind: "translation" } : { kind: "source" },
    translation:
      lineageKind === "translation"
        ? {
            sourceVersionId: sourceVersionId ?? "source-v1",
            completeness: "complete",
          }
        : undefined,
    provenance: { origin: "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const staleEs = createEnvelope("ver_es_stale", "es", "translation", "source-v0");
const freshFr = createEnvelope("ver_fr_fresh", "fr", "translation", "source-v1");
const canonicalEn = createEnvelope("ver_en_source", "en", "source");

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId<TPayload = unknown>(
    _rootId: string,
    locale?: string,
  ): Promise<BaseContentEnvelope<TPayload> | null> {
    resolutionCalls.push(locale ?? "");

    if (locale === "es") {
      return staleEs as BaseContentEnvelope<TPayload>;
    }

    if (locale === "fr") {
      return freshFr as BaseContentEnvelope<TPayload>;
    }

    if (locale === "en") {
      return canonicalEn as BaseContentEnvelope<TPayload>;
    }

    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery): Promise<BaseContentEnvelope<TPayload>[]> {
    findCalls.push(query.locale ?? "");

    if (query.locale === "es") {
      return [staleEs as BaseContentEnvelope<TPayload>];
    }

    if (query.locale === "fr") {
      return [freshFr as BaseContentEnvelope<TPayload>];
    }

    if (query.locale === "en") {
      return [canonicalEn as BaseContentEnvelope<TPayload>];
    }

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

const resolution = new ContentResolutionService(repository);

void (async () => {
  resolutionCalls.length = 0;
  const resolved = await resolution.resolvePublishedByRootIdWithCanonicalFallback(
    "root1",
    ["es", "fr"],
    "en",
    "source-v1",
  );

  if (!resolved || resolved.locale !== "fr") {
    throw new Error("matching translation was not preferred over stale translation");
  }

  if (resolutionCalls.slice(0, 2).join(",") !== "es,fr") {
    throw new Error("stale translation was not skipped in preferred locale order");
  }

  resolutionCalls.length = 0;
  const canonicalResolved = await resolution.resolvePublishedByRootIdWithCanonicalFallback(
    "root1",
    ["es"],
    "en",
    "source-v1",
  );

  if (!canonicalResolved || canonicalResolved.locale !== "en") {
    throw new Error("canonical fallback did not resolve after stale translation was skipped");
  }

  if (resolutionCalls.slice(0, 2).join(",") !== "es,en") {
    throw new Error("canonical fallback order was not preserved");
  }

  findCalls.length = 0;
  const found = await resolution.findPublishedWithCanonicalFallback(
    { moduleId: "mod" },
    ["es", "fr"],
    "en",
    "source-v1",
  );

  if (found.length !== 1 || found[0]?.locale !== "fr") {
    throw new Error("findPublishedWithCanonicalFallback did not filter stale translations");
  }

  if (findCalls.slice(0, 2).join(",") !== "es,fr") {
    throw new Error("findPublishedWithCanonicalFallback did not preserve preferred locale order");
  }

  findCalls.length = 0;
  const canonicalFound = await resolution.findPublishedWithCanonicalFallback(
    { moduleId: "mod" },
    ["es"],
    "en",
    "source-v1",
  );

  if (canonicalFound.length !== 1 || canonicalFound[0]?.locale !== "en") {
    throw new Error("findPublishedWithCanonicalFallback did not use canonical fallback after stale items");
  }

  if (findCalls.slice(0, 2).join(",") !== "es,en") {
    throw new Error("findPublishedWithCanonicalFallback canonical order was not preserved");
  }
})();