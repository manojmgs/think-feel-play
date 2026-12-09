-- Foundational tables that predate the checked-in incremental migrations.
-- Idempotent guards make this safe when applied to an already-established project.

CREATE TABLE IF NOT EXISTS public.organisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'school',
  country_code TEXT,
  data_residency TEXT NOT NULL DEFAULT 'eu-frankfurt',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.organisations(id),
  name TEXT NOT NULL,
  country_code TEXT,
  plan TEXT NOT NULL DEFAULT 'free',
  student_count INTEGER DEFAULT 0,
  teacher_count INTEGER DEFAULT 0,
  pilot_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organisations(id),
  school_id UUID REFERENCES public.schools(id),
  roles TEXT[] NOT NULL DEFAULT ARRAY['parent']::text[],
  active_role TEXT NOT NULL DEFAULT 'parent',
  subscription_status TEXT NOT NULL DEFAULT 'free',
  subscription_plan TEXT DEFAULT 'free',
  billing_interval TEXT,
  display_name TEXT,
  email TEXT,
  phone TEXT,
  photo_url TEXT,
  country_code TEXT,
  preferred_language TEXT DEFAULT 'en',
  ai_insights_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  parent_profile_data JSONB,
  player_profile JSONB,
  progress JSONB,
  trial_started_at TIMESTAMPTZ,
  trial_ends_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  last_profile_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.child_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  age_band TEXT NOT NULL,
  date_of_birth DATE,
  avatar_url TEXT,
  preferred_language TEXT DEFAULT 'en',
  is_minor BOOLEAN NOT NULL DEFAULT TRUE,
  current_bloom_level TEXT DEFAULT 'REMEMBER',
  regulation_score INTEGER DEFAULT 3,
  session_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id),
  teacher_profile_id UUID NOT NULL REFERENCES public.user_profiles(id),
  name TEXT NOT NULL,
  age_band TEXT,
  join_code TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.class_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  child_profile_id UUID NOT NULL REFERENCES public.child_profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  share_full_history BOOLEAN NOT NULL DEFAULT FALSE,
  invited_by UUID REFERENCES public.user_profiles(id),
  status TEXT DEFAULT 'active',
  UNIQUE (class_id, child_profile_id)
);

CREATE TABLE IF NOT EXISTS public.session_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_profile_id UUID REFERENCES public.child_profiles(id) ON DELETE SET NULL,
  session_id UUID NOT NULL,
  question_id TEXT NOT NULL,
  skill TEXT NOT NULL,
  sub_skill TEXT NOT NULL,
  competency_id TEXT,
  bloom_level TEXT NOT NULL,
  emotional_proximity TEXT NOT NULL,
  perspective TEXT NOT NULL,
  regulation_required INTEGER,
  choice_id TEXT NOT NULL,
  helpfulness_score INTEGER NOT NULL,
  quality_rank INTEGER,
  time_spent_ms INTEGER,
  reflection_gate_fired BOOLEAN DEFAULT FALSE,
  reflection_exit TEXT,
  context TEXT NOT NULL,
  source TEXT NOT NULL,
  class_id UUID REFERENCES public.classes(id),
  answered_at TIMESTAMPTZ DEFAULT NOW(),
  age_band_at_time TEXT NOT NULL
);

ALTER TABLE public.organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.child_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY foundation_user_profiles_select
  ON public.user_profiles FOR SELECT
  USING (auth_user_id = auth.uid());

CREATE POLICY foundation_user_profiles_insert
  ON public.user_profiles FOR INSERT
  WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY foundation_user_profiles_update
  ON public.user_profiles FOR UPDATE
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY foundation_child_profiles_select
  ON public.child_profiles FOR SELECT
  USING (
    owner_profile_id IN (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  );

CREATE POLICY foundation_child_profiles_insert
  ON public.child_profiles FOR INSERT
  WITH CHECK (
    owner_profile_id IN (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  );

CREATE POLICY foundation_child_profiles_update
  ON public.child_profiles FOR UPDATE
  USING (
    owner_profile_id IN (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    owner_profile_id IN (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  );
