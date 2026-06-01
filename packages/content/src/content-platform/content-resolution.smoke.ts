import type { ContentRepository } from "./content-repository";
import type { BaseContentEnvelope } from "./content-envelope";
import { ContentResolutionService } from "./content-resolution-service";

const calls: string[] = [];

const esEnvelope: BaseContentEnvelope = {
  id: "ver_es",
  rootId: "root1",
  contentKind: "set",
  moduleId: "mod",
  ownerType: "platform",
  visibility: "public",
  canonicalLocale: "en",
  locale: "es",
  lineage: { kind: "source" },
  provenance: { origin: "system" },
  workflow: { state: "approved" },
  publication: { state: "published" },
  payload: {},
};

const enEnvelope: BaseContentEnvelope = {
  id: "ver_en",
  rootId: "root1",
  contentKind: "set",
  moduleId: "mod",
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

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId(_rootId, locale) {
    calls.push(locale ?? "");

    if (locale === "es") return esEnvelope as any;
    if (locale === "en") return enEnvelope as any;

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

const resolution = new ContentResolutionService(repository);

(async () => {
  // Preferred order: fr then es — should try fr then es and return es
  calls.length = 0;
  const r1 = await resolution.resolvePublishedByRootIdWithCanonicalFallback("root1", ["fr", "es"], "en");
  if (!r1 || r1.locale !== "es") throw new Error("expected es from preferred locales");
  if (String(calls[0]) !== "fr" || String(calls[1]) !== "es") throw new Error("preferred locale order not honored");

  // Preferred only fr — fallback to canonical en
  calls.length = 0;
  const r2 = await resolution.resolvePublishedByRootIdWithCanonicalFallback("root1", ["fr"], "en");
  if (!r2 || r2.locale !== "en") throw new Error("expected en canonical fallback");
  if (String(calls[0]) !== "fr" || String(calls[1]) !== "en") throw new Error("canonical fallback not attempted in expected order");

  void r1;
  void r2;
})();
