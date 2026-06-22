import type {
  ContentRootInsert,
  ContentRootRow,
  ContentVersionInsert,
  ContentVersionRow,
} from "./db-types";
import type {
  BaseContentEnvelope,
  Lineage,
  Publication,
  Provenance,
  TranslationMetadata,
  Workflow,
} from "./content-envelope";

function parseLineage(row: ContentVersionRow, root: ContentRootRow): Lineage {
  return {
    kind: row.lineage_kind as Lineage["kind"],
    sourceVersionId: row.source_version_id ?? undefined,
    overrideOfVersionId: row.override_of_version_id ?? undefined,
    parentVersionId: row.parent_version_id ?? undefined,
    baseRootId: root.base_root_id ?? undefined,
    components: Array.isArray(row.lineage_components)
      ? (row.lineage_components as unknown as Lineage["components"])
      : undefined,
    note: row.lineage_note ?? undefined,
  };
}

function parseTranslation(row: ContentVersionRow): TranslationMetadata | undefined {
  if (row.lineage_kind !== "translation") {
    return undefined;
  }

  if (!row.source_version_id || !row.translation_completeness) {
    return undefined;
  }

  return {
    sourceVersionId: row.source_version_id,
    translatorId: row.translator_id ?? undefined,
    translatorRole: (row.translator_role as TranslationMetadata["translatorRole"]) ?? undefined,
    translatedAt: row.translated_at ?? undefined,
    completeness: row.translation_completeness as TranslationMetadata["completeness"],
    reviewedById: row.translation_reviewed_by_id ?? undefined,
    reviewedAt: row.translation_reviewed_at ?? undefined,
    note: row.translation_note ?? undefined,
  };
}

function parseProvenance(row: ContentVersionRow): Provenance {
  return {
    origin: row.provenance_origin as Provenance["origin"],
    createdById: row.provenance_created_by_id ?? undefined,
    createdAt: row.provenance_created_at,
    generatorModel: row.generator_model ?? undefined,
  };
}

function parseWorkflow(row: ContentVersionRow): Workflow {
  return {
    state: row.workflow_state as Workflow["state"],
    lastEditedById: row.workflow_last_edited_by_id ?? undefined,
    lastEditedAt: row.workflow_last_edited_at ?? undefined,
    reviewNote: row.workflow_review_note ?? undefined,
  };
}

function parsePublication(row: ContentVersionRow): Publication {
  return {
    state: row.publication_state as Publication["state"],
    publishedAt: row.published_at ?? undefined,
    publishedById: row.published_by_id ?? undefined,
    publishNote: row.publication_note ?? undefined,
  };
}

export function toEnvelope<TPayload = unknown>(
  root: ContentRootRow,
  version: ContentVersionRow,
): BaseContentEnvelope<TPayload> {
  return {
    id: version.id,
    rootId: version.root_id,
    baseRootId: root.base_root_id ?? undefined,

    contentKind: root.content_kind as BaseContentEnvelope<TPayload>["contentKind"],
    moduleId: root.module_id,
    contentKey: root.content_key ?? undefined,

    ownerType: root.owner_type as BaseContentEnvelope<TPayload>["ownerType"],
    ownerId: root.owner_id ?? undefined,
    visibility: root.visibility as BaseContentEnvelope<TPayload>["visibility"],
    tenantId: root.tenant_id ?? undefined,

    canonicalLocale: root.canonical_locale,
    locale: version.locale,

    lineage: parseLineage(version, root),
    translation: parseTranslation(version),
    provenance: parseProvenance(version),

    workflow: parseWorkflow(version),
    publication: parsePublication(version),

    subSkillId: version.sub_skill_id ?? undefined,
    ageBand: version.age_band ?? undefined,
    difficulty: version.difficulty ?? undefined,
    setIndex: (version.set_index as BaseContentEnvelope<TPayload>["setIndex"]) ?? undefined,
    priority: version.priority ?? undefined,

    payload: version.payload as TPayload,

    createdAt: version.created_at,
    updatedAt: version.updated_at,
  };
}

export function toRootInsert<TPayload = unknown>(
  envelope: BaseContentEnvelope<TPayload>,
): ContentRootInsert {
  return {
    id: envelope.rootId,
    base_root_id: envelope.baseRootId ?? null,
    content_kind: envelope.contentKind,
    module_id: envelope.moduleId,
    content_key: envelope.contentKey ?? null,
    owner_type: envelope.ownerType,
    owner_id: envelope.ownerId ?? null,
    visibility: envelope.visibility,
    tenant_id: envelope.tenantId ?? null,
    canonical_locale: envelope.canonicalLocale,
  };
}

export function toVersionInsert<TPayload = unknown>(
  envelope: BaseContentEnvelope<TPayload>,
): ContentVersionInsert {
  return {
    id: envelope.id,
    root_id: envelope.rootId,
    locale: envelope.locale,

    lineage_kind: envelope.lineage.kind,
    source_version_id: envelope.lineage.sourceVersionId ?? null,
    override_of_version_id: envelope.lineage.overrideOfVersionId ?? null,
    parent_version_id: envelope.lineage.parentVersionId ?? null,
    lineage_components: envelope.lineage.components ? (envelope.lineage.components as never) : null,
    lineage_note: envelope.lineage.note ?? null,

    translator_id: envelope.translation?.translatorId ?? null,
    translator_role: envelope.translation?.translatorRole ?? null,
    translated_at: envelope.translation?.translatedAt ?? null,
    translation_completeness: envelope.translation?.completeness ?? null,
    translation_reviewed_by_id: envelope.translation?.reviewedById ?? null,
    translation_reviewed_at: envelope.translation?.reviewedAt ?? null,
    translation_note: envelope.translation?.note ?? null,

    provenance_origin: envelope.provenance.origin,
    provenance_created_by_id: envelope.provenance.createdById ?? null,
    provenance_created_at: envelope.provenance.createdAt ?? undefined,
    generator_model: envelope.provenance.generatorModel ?? null,

    workflow_state: envelope.workflow.state,
    workflow_last_edited_by_id: envelope.workflow.lastEditedById ?? null,
    workflow_last_edited_at: envelope.workflow.lastEditedAt ?? null,
    workflow_review_note: envelope.workflow.reviewNote ?? null,

    publication_state: envelope.publication.state,
    published_at: envelope.publication.publishedAt ?? null,
    published_by_id: envelope.publication.publishedById ?? null,
    publication_note: envelope.publication.publishNote ?? null,

    sub_skill_id: envelope.subSkillId ?? null,
    age_band: envelope.ageBand ?? null,
    difficulty: envelope.difficulty ?? null,
    set_index: envelope.setIndex ?? null,
    priority: envelope.priority ?? 100,

    payload: envelope.payload as never,
  };
}

