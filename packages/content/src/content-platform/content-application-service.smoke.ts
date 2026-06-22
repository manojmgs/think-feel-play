import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentRepository } from "./content-repository";
import { createContentPlatformServices } from "./content-platform-services";

type Payload = Record<string, never>;

function createEnvelope(
  id: string,
  locale: string,
  lineageKind: "source" | "translation" | "override" = "source",
  ownerId?: string,
  sourceVersionId?: string,
): BaseContentEnvelope<Payload> {
  return {
    id,
    rootId: id === "root_platform_en" ? "root_platform" : id,
    contentKind: "set",
    moduleId: "logic-detectives",
    ownerType: ownerId ? "user" : "platform",
    ownerId,
    visibility: ownerId ? "private" : "public",
    canonicalLocale: "en",
    locale,
    lineage:
      lineageKind === "translation"
        ? { kind: "translation", sourceVersionId: sourceVersionId ?? "source-v1" }
        : lineageKind === "override"
        ? { kind: "override", overrideOfVersionId: "v0" }
        : { kind: "source" },
    translation:
      lineageKind === "translation"
        ? { sourceVersionId: sourceVersionId ?? "source-v1", completeness: "complete" }
        : undefined,
    provenance: { origin: ownerId ? "teacher" : "system" },
    workflow: { state: "approved" },
    publication: { state: "published" },
    payload: {},
  };
}

const createdRoots: string[] = [];
const createdVersions: string[] = [];

const platformEn = createEnvelope("platform_en_v1", "en");

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId<TPayload = unknown>(rootId: string, locale?: string) {
    // simulate preferred locales miss and canonical hit
    if (rootId === "root_platform" && locale === "en") return platformEn as unknown as BaseContentEnvelope<TPayload>;
    return null;
  },
  async find() {
    return [];
  },
  async createRootAndVersion(envelope) {
    createdRoots.push(envelope.id);
    return;
  },
  async createVersion(envelope) {
    createdVersions.push(envelope.id);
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

const services = createContentPlatformServices(repository);

// verify application is present
if (!services.application) throw new Error("application missing from services bundle");

// create source content through application -> lifecycle -> repository.createRootAndVersion
const sourceEnv = createEnvelope("src_1", "en", "source");
await services.application.createSourceContent(sourceEnv);
if (createdRoots[0] !== "src_1") throw new Error("createSourceContent did not delegate to lifecycle.repository.createRootAndVersion");

// create translation content through application -> translationApp -> lifecycle.createVersion
const translationEnv = createEnvelope("tr_1", "es", "translation", undefined, "source-v1");
await services.application.createTranslationContent(translationEnv);
if (createdVersions[0] !== "tr_1") throw new Error("createTranslationContent did not delegate to translationApp.lifecycle.createVersion");

// root-id fallback resolution
const resolved = await services.application.getPublishedByRootIdWithFallback("root_platform", ["es"], "en");
if (!resolved || resolved.locale !== "en") throw new Error("getPublishedByRootIdWithFallback did not resolve canonical fallback");

void services;
