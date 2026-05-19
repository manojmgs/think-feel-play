-- ============================================================
-- 2026051904_ftue_universal_schema.sql
-- Cloud-First FTUE: Unified schema for all personas
-- Replaces scattered FTUE data with single source of truth
-- ============================================================

-- Table 1: Unified FTUE state for all personas (parent, kid, teacher)
CREATE TABLE IF NOT EXISTS public.ftue_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('parent', 'kid', 'teacher')),

  -- Universal fields (all personas)
  language VARCHAR(10) DEFAULT 'en',
  age_group VARCHAR(50),
  completed_at TIMESTAMP,

  -- Parent-specific
  parent_email VARCHAR(255),
  parent_name VARCHAR(255),
  parent_pin_set BOOLEAN DEFAULT FALSE,
  parent_consent_version VARCHAR(10),

  -- Kid-specific
  kid_name VARCHAR(255),
  kid_age INT,
  avatar_config JSONB,

  -- Teacher-specific
  teacher_name VARCHAR(255),
  teacher_email VARCHAR(255),
  teacher_institution VARCHAR(255),
  teacher_path VARCHAR(50) CHECK (teacher_path IN ('school', 'independent')),
  school_code VARCHAR(255),

  -- Sync metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_synced_at TIMESTAMP,
  sync_status VARCHAR(20) DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),

  -- Ensure one FTUE per user per role
  CONSTRAINT unique_ftue_per_role UNIQUE(auth_user_id, role)
);

-- Indexes for performance
CREATE INDEX idx_ftue_state_auth_user_id ON public.ftue_state(auth_user_id);
CREATE INDEX idx_ftue_state_role ON public.ftue_state(role);
CREATE INDEX idx_ftue_state_completed ON public.ftue_state(completed_at);
CREATE INDEX idx_ftue_state_sync_status ON public.ftue_state(sync_status);

-- RLS: Users can only see their own FTUE state
ALTER TABLE public.ftue_state ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'ftue_state'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.ftue_state', policy_record.policyname);
  END LOOP;
END $$;

CREATE POLICY ftue_state_select_own ON public.ftue_state
  FOR SELECT USING (auth_user_id = auth.uid());

CREATE POLICY ftue_state_insert_own ON public.ftue_state
  FOR INSERT WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY ftue_state_update_own ON public.ftue_state
  FOR UPDATE USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY ftue_state_delete_own ON public.ftue_state
  FOR DELETE USING (auth_user_id = auth.uid());

-- Table 2: Unified consent records for all personas
CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Which persona gave this consent
  persona_role VARCHAR(20) NOT NULL CHECK (persona_role IN ('parent', 'kid', 'teacher', NULL)),

  -- Type of consent
  consent_type VARCHAR(50) NOT NULL,
  consent_version VARCHAR(10),

  -- Consent status
  accepted BOOLEAN DEFAULT FALSE,
  rejected_at TIMESTAMP,
  accepted_at TIMESTAMP,

  -- Track where consent was given
  given_in_ftue BOOLEAN DEFAULT FALSE,
  ip_address INET,
  user_agent TEXT,

  -- Document references
  consent_document_url TEXT,
  consent_hash VARCHAR(64), -- SHA256 of document

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- One consent per user per type per persona
  CONSTRAINT unique_consent UNIQUE(auth_user_id, consent_type, persona_role)
);

-- Indexes for performance
CREATE INDEX idx_consent_auth_user_id ON public.consent_records(auth_user_id);
CREATE INDEX idx_consent_type ON public.consent_records(consent_type);
CREATE INDEX idx_consent_persona ON public.consent_records(persona_role);
CREATE INDEX idx_consent_accepted ON public.consent_records(accepted);

-- RLS: Users can only see their own consent
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'consent_records'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.consent_records', policy_record.policyname);
  END LOOP;
END $$;

CREATE POLICY consent_select_own ON public.consent_records
  FOR SELECT USING (auth_user_id = auth.uid());

CREATE POLICY consent_insert_own ON public.consent_records
  FOR INSERT WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY consent_update_own ON public.consent_records
  FOR UPDATE USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- Table 3: Sync queue for pending FTUE/consent syncs (offline-safe)
CREATE TABLE IF NOT EXISTS public.ftue_sync_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL,

  -- What operation and what data
  operation_type VARCHAR(50) NOT NULL CHECK (operation_type IN ('create', 'update', 'delete')),
  entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('ftue_state', 'consent', 'language')),
  entity_id VARCHAR(255),

  -- The payload to sync
  payload JSONB NOT NULL,

  -- Retry info
  retry_count INT DEFAULT 0 CHECK (retry_count < 5),
  last_retry_at TIMESTAMP,
  next_retry_at TIMESTAMP DEFAULT NOW(),

  -- Error tracking
  last_error TEXT,

  created_at TIMESTAMP DEFAULT NOW(),

  -- One queue item per entity
  CONSTRAINT unique_queue_item UNIQUE(auth_user_id, entity_type, entity_id)
);

-- Indexes for efficient retry
CREATE INDEX idx_sync_queue_auth_user ON public.ftue_sync_queue(auth_user_id);
CREATE INDEX idx_sync_queue_next_retry ON public.ftue_sync_queue(next_retry_at);
CREATE INDEX idx_sync_queue_entity ON public.ftue_sync_queue(entity_type, entity_id);

-- NO RLS: This is server-side only, not directly user-accessed

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ftue_state TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consent_records TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

-- Comments for documentation
COMMENT ON TABLE public.ftue_state IS 'Unified FTUE state for all personas (parent, kid, teacher). Single source of truth for onboarding data.';
COMMENT ON TABLE public.consent_records IS 'Unified consent tracking across all personas. Stores acceptance/rejection with document hash.';
COMMENT ON TABLE public.ftue_sync_queue IS 'Pending offline syncs. Retry queue for failed FTUE/consent updates.';
COMMENT ON COLUMN public.ftue_state.sync_status IS 'pending=waiting to sync, synced=confirmed in DB, failed=last sync attempt failed';
COMMENT ON COLUMN public.consent_records.consent_hash IS 'SHA256 hash of consent document at time of acceptance (for legal compliance)';
COMMENT ON COLUMN public.ftue_sync_queue.next_retry_at IS 'When this item should be retried. Uses exponential backoff: 2^retry_count seconds';

