import type { BaseContentEnvelope, ContentKind, Visibility, Workflow } from "./content-envelope";

export interface ContentQuery {
  moduleId?: string;
  contentKind?: ContentKind;
  locale?: string;
  canonicalLocale?: string;
  subSkillId?: string;
  ageBand?: string;
  difficulty?: string;
  setIndex?: number;
  visibility?: Visibility;
  ownerId?: string;
  rootId?: string;
  contentKey?: string;
  workflowState?: Workflow["state"];
  publishedOnly?: boolean;
  limit?: number;
}

export interface ContentRepository {
  getByVersionId<TPayload = unknown>(versionId: string): Promise<BaseContentEnvelope<TPayload> | null>;
  getLatestByRootId<TPayload = unknown>(rootId: string, locale?: string): Promise<BaseContentEnvelope<TPayload> | null>;
  find<TPayload = unknown>(query: ContentQuery): Promise<BaseContentEnvelope<TPayload>[]>;
  createRootAndVersion<TPayload = unknown>(envelope: BaseContentEnvelope<TPayload>): Promise<void>;
  createVersion<TPayload = unknown>(envelope: BaseContentEnvelope<TPayload>): Promise<void>;
  markVersionApproved(versionId: string): Promise<void>;
  markVersionPublished(versionId: string): Promise<void>;
  markVersionRetired(versionId: string): Promise<void>;
}
