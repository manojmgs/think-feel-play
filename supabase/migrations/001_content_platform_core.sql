-- ============================================
-- 001_content_platform_core.sql
-- Final minimal scalable content architecture
-- Root + Version model only
-- ============================================

create extension if not exists pgcrypto;

-- --------------------------------------------
-- updated_at trigger helper
-- --------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- --------------------------------------------
-- content_roots
-- Stable logical family identity
-- --------------------------------------------
create table if not exists public.content_roots (
  id uuid primary key default gen_random_uuid(),

  -- override / derived family linkage
  base_root_id uuid references public.content_roots(id) on delete set null,

  -- classification
  content_kind text not null
    check (content_kind in ('asset', 'set', 'mission', 'snapshot')),
  module_id text not null,
  content_key text,

  -- ownership / scope
  owner_type text not null
    check (owner_type in ('platform', 'tenant', 'user')),
  owner_id text,
  visibility text not null
    check (visibility in ('private', 'tenant', 'public')),
  tenant_id text,

  -- locale
  canonical_locale text not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_content_roots_no_self_reference
    check (base_root_id is null or base_root_id <> id),

  constraint chk_content_roots_module_id_not_blank
    check (btrim(module_id) <> ''),

  constraint chk_content_roots_canonical_locale_not_blank
    check (btrim(canonical_locale) <> ''),

  constraint chk_content_roots_content_key_not_blank
    check (content_key is null or btrim(content_key) <> ''),

  constraint chk_content_roots_owner
    check (
      (owner_type = 'platform' and owner_id is null)
      or (owner_type in ('tenant', 'user') and owner_id is not null)
    ),

  constraint chk_content_roots_visibility
    check (
      (visibility = 'public' and tenant_id is null)
      or (visibility = 'tenant' and tenant_id is not null)
      or visibility = 'private'
    )
);

create unique index if not exists ux_content_roots_scope_key
  on public.content_roots (
    module_id,
    content_kind,
    content_key,
    owner_type,
    coalesce(owner_id, ''),
    visibility,
    coalesce(tenant_id, '')
  )
  where content_key is not null;

create index if not exists ix_content_roots_module_kind_visibility
  on public.content_roots (module_id, content_kind, visibility, tenant_id);

create index if not exists ix_content_roots_base_root_id
  on public.content_roots (base_root_id);

create trigger trg_content_roots_updated_at
before update on public.content_roots
for each row execute function public.set_updated_at();

-- --------------------------------------------
-- content_versions
-- Immutable content versions
-- --------------------------------------------
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),

  -- stable family reference
  root_id uuid not null references public.content_roots(id) on delete cascade,

  -- locale of this exact version
  locale text not null,

  -- lineage
  lineage_kind text not null
    check (lineage_kind in ('source', 'translation', 'override', 'revision', 'composed')),
  source_version_id uuid references public.content_versions(id) on delete set null,
  override_of_version_id uuid references public.content_versions(id) on delete set null,
  parent_version_id uuid references public.content_versions(id) on delete set null,
  lineage_components jsonb,
  lineage_note text,

  -- translation metadata
  translator_id text,
  translator_role text
    check (translator_role in ('translator', 'reviewer', 'admin', 'ai')),
  translated_at timestamptz,
  translation_completeness text
    check (translation_completeness in ('partial', 'complete')),
  translation_reviewed_by_id text,
  translation_reviewed_at timestamptz,
  translation_note text,

  -- provenance
  provenance_origin text not null
    check (provenance_origin in ('system', 'ai', 'teacher', 'parent', 'admin', 'reviewer', 'translator')),
  provenance_created_by_id text,
  provenance_created_at timestamptz not null default now(),
  generator_model text,

  -- workflow
  workflow_state text not null default 'draft'
    check (workflow_state in ('draft', 'pending_review', 'approved', 'rejected')),
  workflow_last_edited_by_id text,
  workflow_last_edited_at timestamptz,
  workflow_review_note text,

  -- publication
  publication_state text not null default 'unpublished'
    check (publication_state in ('unpublished', 'published', 'retired')),
  published_at timestamptz,
  published_by_id text,
  publication_note text,

  -- indexed pedagogical projections
  sub_skill_id text,
  age_band text,
  difficulty text,
  set_index integer
    check (set_index between 0 and 5),
  priority integer not null default 100,

  -- module-owned content
  payload jsonb not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_content_versions_locale_not_blank
    check (btrim(locale) <> ''),

  constraint chk_content_versions_lineage_components_array
    check (
      lineage_components is null
      or jsonb_typeof(lineage_components) = 'array'
    ),

  constraint chk_content_versions_source_lineage
    check (
      lineage_kind <> 'source'
      or (
        source_version_id is null
        and override_of_version_id is null
        and parent_version_id is null
      )
    ),

  constraint chk_content_versions_translation_lineage
    check (
      lineage_kind <> 'translation'
      or source_version_id is not null
    ),

  constraint chk_content_versions_translation_requires_completeness
    check (
      lineage_kind <> 'translation'
      or translation_completeness is not null
    ),

  constraint chk_content_versions_override_lineage
    check (
      lineage_kind <> 'override'
      or override_of_version_id is not null
    ),

  constraint chk_content_versions_revision_lineage
    check (
      lineage_kind <> 'revision'
      or parent_version_id is not null
    ),

  constraint chk_content_versions_composed_lineage
    check (
      lineage_kind <> 'composed'
      or lineage_components is not null
    ),

  constraint chk_content_versions_translation_meta_requires_source
    check (
      (
        translator_id is null
        and translator_role is null
        and translated_at is null
        and translation_completeness is null
        and translation_reviewed_by_id is null
        and translation_reviewed_at is null
        and translation_note is null
      )
      or source_version_id is not null
    ),

  constraint chk_content_versions_translation_review_meta
    check (
      translation_reviewed_at is null
      or translation_reviewed_by_id is not null
    ),

  constraint chk_content_versions_published_requires_approved
    check (
      publication_state <> 'published'
      or workflow_state = 'approved'
    ),

  constraint chk_content_versions_published_meta
    check (
      publication_state <> 'published'
      or (published_at is not null and published_by_id is not null)
    )
);

create index if not exists ix_content_versions_root_locale
  on public.content_versions (root_id, locale);

create unique index if not exists ux_content_versions_one_published_per_root_locale
  on public.content_versions (root_id, locale)
  where publication_state = 'published';

create index if not exists ix_content_versions_runtime_lookup
  on public.content_versions (
    locale,
    sub_skill_id,
    age_band,
    difficulty,
    set_index,
    priority,
    root_id
  )
  where workflow_state = 'approved'
    and publication_state = 'published';

create index if not exists ix_content_versions_workflow_publication
  on public.content_versions (workflow_state, publication_state, root_id, locale);

create index if not exists ix_content_versions_source_version_id
  on public.content_versions (source_version_id);

create index if not exists ix_content_versions_parent_version_id
  on public.content_versions (parent_version_id);

create index if not exists ix_content_versions_override_of_version_id
  on public.content_versions (override_of_version_id);

create index if not exists ix_content_versions_payload_gin
  on public.content_versions using gin (payload);

create trigger trg_content_versions_updated_at
before update on public.content_versions
for each row execute function public.set_updated_at();

-- --------------------------------------------
-- Cross-row lineage validation
-- --------------------------------------------
create or replace function public.validate_content_version_lineage()
returns trigger
language plpgsql
as $$
declare
  root_base_root_id uuid;
  root_canonical_locale text;
  source_root_id uuid;
  source_locale text;
  parent_root_id uuid;
  override_root_id uuid;
begin
  select cr.base_root_id, cr.canonical_locale
    into root_base_root_id, root_canonical_locale
  from public.content_roots cr
  where cr.id = new.root_id;

  if not found then
    raise exception 'content root % does not exist', new.root_id;
  end if;

  -- source versions must use canonical locale
  if new.lineage_kind = 'source' and new.locale <> root_canonical_locale then
    raise exception 'source version locale must equal canonical_locale';
  end if;

  -- translation validation
  if new.source_version_id is not null then
    select cv.root_id, cv.locale
      into source_root_id, source_locale
    from public.content_versions cv
    where cv.id = new.source_version_id;

    if not found then
      raise exception 'source_version_id % does not exist', new.source_version_id;
    end if;

    if source_root_id <> new.root_id then
      raise exception 'source_version_id must belong to the same root_id';
    end if;

    if new.locale = root_canonical_locale then
      raise exception 'source_version_id is only valid for non-canonical locale versions';
    end if;

    if source_locale <> root_canonical_locale then
      raise exception 'source_version_id must point to a canonical-locale version';
    end if;
  end if;

  -- revision validation
  if new.parent_version_id is not null then
    select cv.root_id
      into parent_root_id
    from public.content_versions cv
    where cv.id = new.parent_version_id;

    if not found then
      raise exception 'parent_version_id % does not exist', new.parent_version_id;
    end if;

    if parent_root_id <> new.root_id then
      raise exception 'parent_version_id must belong to the same root_id';
    end if;
  end if;

  -- override validation
  if new.lineage_kind = 'override' then
    if root_base_root_id is null then
      raise exception 'override version requires content_roots.base_root_id';
    end if;

    select cv.root_id
      into override_root_id
    from public.content_versions cv
    where cv.id = new.override_of_version_id;

    if not found then
      raise exception 'override_of_version_id % does not exist', new.override_of_version_id;
    end if;

    if override_root_id <> root_base_root_id then
      raise exception 'override_of_version_id must belong to base_root_id';
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_validate_content_version_lineage
before insert or update on public.content_versions
for each row execute function public.validate_content_version_lineage();