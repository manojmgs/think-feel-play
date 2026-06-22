import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";

type Payload = Record<string, never>;

const attempts: string[] = [];

function createEnvelope(
  id: string,
  locale: string,
  ownerId?: string,
  lineageKind: "source" | "translation" = "source",
  sourceVersionId?: string,
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: "root_1",
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: ownerId ? "user" : "platform",
    ownerId,
    visibility: ownerId ? "private" : "public",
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
    provenance: { origin: ownerId ? "teacher" : "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const ownerStaleEs = createEnvelope("ver_owner_es_stale", "es", "teacher_1", "translation", "source-v0");
const ownerFreshFr = createEnvelope("ver_owner_fr_fresh", "fr", "teacher_1", "translation", "source-v1");
const platformEn = createEnvelope("ver_platform_en", "en");

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find<TPayload = unknown>(query: ContentQuery): Promise<BaseContentEnvelope<TPayload>[]> {
    attempts.push(`${query.ownerId ?? "public"}:${query.locale ?? ""}`);

    if (query.ownerId === "teacher_1" && query.locale === "es") {
      return [ownerStaleEs as BaseContentEnvelope<TPayload>];
    }

    if (query.ownerId === "teacher_1" && query.locale === "fr") {
      return [ownerFreshFr as BaseContentEnvelope<TPayload>];
    }

    if (!query.ownerId && query.visibility === "public" && query.locale === "en") {
      return [platformEn as BaseContentEnvelope<TPayload>];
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
  const ownerFreshWins = await contentService.findPublishedWithOverrideFallback(
    { moduleId: "logic-detectives" },
    ["es", "fr"],
    "en",
    resolutionService,
    "teacher_1",
    "source-v1",
  );

  if (ownerFreshWins?.ownerId !== "teacher_1" || ownerFreshWins.locale !== "fr") {
    throw new Error("owner fresh translation did not win over stale translation");
  }

  if (attempts.slice(0, 2).join(",") !== "teacher_1:es,teacher_1:fr") {
    throw new Error("owner-layer stale translation was not skipped in order");
  }

  attempts.length = 0;
  const platformFallback = await resolutionService.resolvePublishedWithOverrideFallback(
    { moduleId: "logic-detectives" },
    ["es"],
    "en",
    "teacher_2",
    "source-v1",
  );

  if (platformFallback?.locale !== "en" || platformFallback.ownerId) {
    throw new Error("platform canonical fallback did not work when owner-specific content was stale");
  }

  if (attempts.slice(0, 2).join(",") !== "teacher_2:es,public:es") {
    throw new Error("override fallback did not attempt owner then platform layers as expected");
  }
})();
