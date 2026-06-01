import {
  ContentLifecycleService,
  ContentResolutionService,
  ContentService,
  type BaseContentEnvelope,
  type ContentRepository,
} from "./index";

const sourceEnvelope: BaseContentEnvelope<{ title: string }> = {
  id: "ver_root_export_001",
  rootId: "root_root_export_001",
  contentKind: "asset",
  moduleId: "logic-detectives",
  ownerType: "platform",
  visibility: "public",
  canonicalLocale: "en",
  locale: "en",
  lineage: { kind: "source" },
  provenance: {
    origin: "admin",
    createdById: "admin_1",
    createdAt: "2026-05-31T00:00:00Z",
  },
  workflow: { state: "approved" },
  publication: {
    state: "published",
    publishedAt: "2026-05-31T00:00:00Z",
    publishedById: "admin_1",
  },
  payload: { title: "Smoke" },
};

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

const lifecycle = new ContentLifecycleService(repository);
const service = new ContentService(repository);
const resolution = new ContentResolutionService(repository);

void lifecycle;
void service;
void resolution;
void sourceEnvelope;
