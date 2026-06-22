import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../generated/database.types";
import type { BaseContentEnvelope } from "./content-envelope";
import type { ContentQuery, ContentRepository } from "./content-repository";
import { toEnvelope, toRootInsert, toVersionInsert } from "./content-mappers";
import type { ContentRootRow, ContentVersionRow } from "./db-types";

type ContentVersionWithRoot = ContentVersionRow & {
  content_roots: ContentRootRow | ContentRootRow[] | null;
};

function normalizeRoot(value: ContentRootRow | ContentRootRow[] | null): ContentRootRow | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

export class SupabaseContentRepository implements ContentRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async getByVersionId<TPayload = unknown>(versionId: string): Promise<BaseContentEnvelope<TPayload> | null> {
    const { data, error } = await this.client
      .from("content_versions")
      .select("*, content_roots(*)")
      .eq("id", versionId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const row = data as ContentVersionWithRoot;
    const root = normalizeRoot(row.content_roots);
    if (!root) {
      return null;
    }

    return toEnvelope<TPayload>(root, row);
  }

  async getLatestByRootId<TPayload = unknown>(rootId: string, locale?: string): Promise<BaseContentEnvelope<TPayload> | null> {
    let query = this.client
      .from("content_versions")
      .select("*, content_roots(*)")
      .eq("root_id", rootId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (locale) {
      query = query.eq("locale", locale);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const row = data as ContentVersionWithRoot;
    const root = normalizeRoot(row.content_roots);
    if (!root) {
      return null;
    }

    return toEnvelope<TPayload>(root, row);
  }

  async find<TPayload = unknown>(queryInput: ContentQuery): Promise<BaseContentEnvelope<TPayload>[]> {
    let query = this.client
      .from("content_versions")
      .select("*, content_roots(*)");

    if (queryInput.rootId) {
      query = query.eq("root_id", queryInput.rootId);
    }

    if (queryInput.locale) {
      query = query.eq("locale", queryInput.locale);
    }

    if (queryInput.subSkillId) {
      query = query.eq("sub_skill_id", queryInput.subSkillId);
    }

    if (queryInput.ageBand) {
      query = query.eq("age_band", queryInput.ageBand);
    }

    if (queryInput.difficulty) {
      query = query.eq("difficulty", queryInput.difficulty);
    }

    if (queryInput.setIndex !== undefined) {
      query = query.eq("set_index", queryInput.setIndex);
    }

    if (queryInput.workflowState) {
      query = query.eq("workflow_state", queryInput.workflowState);
    }

    if (queryInput.publishedOnly) {
      query = query
        .eq("workflow_state", "approved")
        .eq("publication_state", "published");
    }

    if (queryInput.moduleId) {
      query = query.eq("content_roots.module_id", queryInput.moduleId);
    }

    if (queryInput.contentKind) {
      query = query.eq("content_roots.content_kind", queryInput.contentKind);
    }

    if (queryInput.canonicalLocale) {
      query = query.eq("content_roots.canonical_locale", queryInput.canonicalLocale);
    }

    if (queryInput.visibility) {
      query = query.eq("content_roots.visibility", queryInput.visibility);
    }

    if (queryInput.ownerId) {
      query = query.eq("content_roots.owner_id", queryInput.ownerId);
    }

    if (queryInput.contentKey) {
      query = query.eq("content_roots.content_key", queryInput.contentKey);
    }

    query = query
      .order("priority", { ascending: true })
      .order("created_at", { ascending: false });

    if (queryInput.limit !== undefined) {
      query = query.limit(queryInput.limit);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    if (!data) {
      return [];
    }

    return (data as ContentVersionWithRoot[])
      .map((row) => {
        const root = normalizeRoot(row.content_roots);
        return root ? toEnvelope<TPayload>(root, row) : null;
      })
      .filter((item): item is BaseContentEnvelope<TPayload> => item !== null);
  }

  async createRootAndVersion<TPayload = unknown>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    const rootInsert = toRootInsert(envelope);
    const versionInsert = toVersionInsert(envelope);

    const { error: rootError } = await this.client
      .from("content_roots")
      .insert(rootInsert);

    if (rootError) {
      throw rootError;
    }

    const { error: versionError } = await this.client
      .from("content_versions")
      .insert(versionInsert);

    if (versionError) {
      throw versionError;
    }
  }

  async createVersion<TPayload = unknown>(envelope: BaseContentEnvelope<TPayload>): Promise<void> {
    const versionInsert = toVersionInsert(envelope);

    const { error } = await this.client
      .from("content_versions")
      .insert(versionInsert);

    if (error) {
      throw error;
    }
  }

  async markVersionApproved(versionId: string): Promise<void> {
    const { error } = await this.client
      .from("content_versions")
      .update({ workflow_state: "approved" })
      .eq("id", versionId);

    if (error) throw error;
  }

  async markVersionPublished(versionId: string): Promise<void> {
    const { error } = await this.client
      .from("content_versions")
      .update({ publication_state: "published" })
      .eq("id", versionId);

    if (error) throw error;
  }

  async markVersionRetired(versionId: string): Promise<void> {
    const { error } = await this.client
      .from("content_versions")
      .update({ publication_state: "retired" })
      .eq("id", versionId);

    if (error) throw error;
  }
}
