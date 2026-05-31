export type ContentKind = "asset" | "set" | "mission" | "snapshot";
export type LineageKind = "source" | "translation" | "override" | "revision" | "composed";
export type OwnerType = "platform" | "tenant" | "user";
export type Visibility = "private" | "tenant" | "public";
export type ContributorRole = "system" | "ai" | "teacher" | "parent" | "admin" | "reviewer" | "translator";

export interface LineageComponent {
  rootId: string;
  versionId: string;
  contributorRole?: ContributorRole;
  note?: string;
}

export interface Lineage {
  kind: LineageKind;
  sourceVersionId?: string;
  overrideOfVersionId?: string;
  parentVersionId?: string;
  baseRootId?: string;
  components?: LineageComponent[];
  note?: string;
}

export interface TranslationMetadata {
  sourceVersionId: string;
  translatorId?: string;
  translatorRole?: "translator" | "reviewer" | "admin" | "ai";
  translatedAt?: string;
  completeness: "partial" | "complete";
  reviewedById?: string;
  reviewedAt?: string;
  note?: string;
}

export interface Provenance {
  origin: ContributorRole;
  createdById?: string;
  createdAt?: string;
  generatorModel?: string;
}

export interface Workflow {
  state: "draft" | "pending_review" | "approved" | "rejected";
  lastEditedById?: string;
  lastEditedAt?: string;
  reviewNote?: string;
}

export interface Publication {
  state: "unpublished" | "published" | "retired";
  publishedAt?: string;
  publishedById?: string;
  publishNote?: string;
}

export interface BaseContentEnvelope<TPayload = unknown> {
  id: string;
  rootId: string;
  baseRootId?: string;

  contentKind: ContentKind;
  moduleId: string;
  contentKey?: string;

  ownerType: OwnerType;
  ownerId?: string;
  visibility: Visibility;
  tenantId?: string;

  canonicalLocale: string;
  locale: string;

  lineage: Lineage;
  translation?: TranslationMetadata;
  provenance: Provenance;

  workflow: Workflow;
  publication: Publication;

  subSkillId?: string;
  ageBand?: string;
  difficulty?: string;
  setIndex?: 0 | 1 | 2 | 3 | 4 | 5;
  priority?: number;

  payload: TPayload;

  createdAt?: string;
  updatedAt?: string;
}
