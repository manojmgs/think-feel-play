import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { ContentResolutionService } from "./content-resolution-service";
import { ContentService } from "./content-service";

type Payload = Record<string, never>;

const attempts: string[] = [];

function createEnvelope(id: string, locale: string, ownerId?: string): BaseContentEnvelope<Payload> {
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
    lineage: { kind: "source" },
    provenance: { origin: ownerId ? "teacher" : "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const ownerEs = createEnvelope("ver_owner_es", "es", "teacher_1");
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
      return [ownerEs as BaseContentEnvelope<TPayload>];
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
  const ownerFirst = await contentService.findPublishedWithOverrideFallback(
    { moduleId: "logic-detectives" },
    ["fr", "es"],
    "en",
    resolutionService,
    "teacher_1",
  );

  if (ownerFirst?.ownerId !== "teacher_1" || ownerFirst.locale !== "es") {
    throw new Error("owner-specific published content did not win over platform content");
  }

  if (attempts.slice(0, 2).join(",") !== "teacher_1:fr,teacher_1:es") {
    throw new Error("owner-layer locale order was not preserved");
  }

  attempts.length = 0;
  const platformFallback = await resolutionService.resolvePublishedWithOverrideFallback(
    { moduleId: "logic-detectives" },
    ["fr"],
    "en",
    "teacher_2",
  );

  if (platformFallback?.locale !== "en" || platformFallback.ownerId) {
    throw new Error("platform canonical fallback did not work when owner-specific content was absent");
  }

  if (attempts.slice(0, 2).join(",") !== "teacher_2:fr,teacher_2:en") {
    throw new Error("owner-layer canonical attempt order was not preserved");
  }

  if (attempts.slice(2, 4).join(",") !== "public:fr,public:en") {
    throw new Error("platform-layer canonical fallback order was not preserved");
  }
})();
