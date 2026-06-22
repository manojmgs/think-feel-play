import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentRepository } from "./content-repository";
import { ContentLifecycleService } from "./content-lifecycle-service";
import { ContentService } from "./content-service";
import { ContentResolutionService } from "./content-resolution-service";

const sourceEnvelope: BaseContentEnvelope<{ title: string; items: string[] }> = {
  id: "ver_source_001",
  rootId: "root_source_001",
  contentKind: "set",
  moduleId: "logic-detectives",
  contentKey: "logic-detectives:set:001",
  ownerType: "platform",
  visibility: "public",
  canonicalLocale: "en",
  locale: "en",
  lineage: {
    kind: "source",
  },
  provenance: {
    origin: "admin",
    createdById: "admin_1",
    createdAt: "2026-05-31T00:00:00Z",
  },
  workflow: {
    state: "approved",
  },
  publication: {
    state: "published",
    publishedAt: "2026-05-31T00:00:00Z",
    publishedById: "admin_1",
  },
  subSkillId: "deduction",
  ageBand: "8-10",
  difficulty: "medium",
  setIndex: 0,
  priority: 100,
  payload: {
    title: "Detective Set",
    items: ["q1", "q2", "q3", "q4", "q5"],
  },
  createdAt: "2026-05-31T00:00:00Z",
  updatedAt: "2026-05-31T00:00:00Z",
};

const translationEnvelope: BaseContentEnvelope<{ title: string; items: string[] }> = {
  ...sourceEnvelope,
  id: "ver_translation_001",
  locale: "es",
  lineage: {
    kind: "translation",
    sourceVersionId: "ver_source_001",
  },
  translation: {
    sourceVersionId: "ver_source_001",
    completeness: "complete",
  },
};

const overrideEnvelope: BaseContentEnvelope<{ title: string; items: string[] }> = {
  ...sourceEnvelope,
  id: "ver_override_001",
  rootId: "root_override_001",
  baseRootId: "root_source_001",
  ownerType: "user",
  ownerId: "teacher_1",
  visibility: "private",
  lineage: {
    kind: "override",
    overrideOfVersionId: "ver_source_001",
    baseRootId: "root_source_001",
  },
  provenance: {
    origin: "teacher",
    createdById: "teacher_1",
    createdAt: "2026-05-31T00:00:00Z",
  },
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
const contentService = new ContentService(repository);
const resolutionService = new ContentResolutionService(repository);

void lifecycle;
void contentService;
void resolutionService;
void sourceEnvelope;
void translationEnvelope;
void overrideEnvelope;
