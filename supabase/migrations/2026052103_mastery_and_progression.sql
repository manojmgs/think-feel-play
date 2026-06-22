-- ============================================================
-- 20260521_mastery_and_progression.sql
-- Sprint K2: mastery_records, age_band_history tables,
--            increment_child_session_count RPC,
--            RLS policies, pg_cron cleanup.
-- ============================================================

-- ── Table: mastery_records ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS mastery_records (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_profile_id    uuid NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  sub_skill           text NOT NULL,
  bloom_level         text NOT NULL DEFAULT 'REMEMBER',
  total_attempts      int  NOT NULL DEFAULT 0 CHECK (total_attempts >= 0),
  average_score       numeric(4,2) NOT NULL DEFAULT 0 CHECK (average_score BETWEEN 1 AND 5),
  accuracy_last_3     numeric(4,2) NOT NULL DEFAULT 0 CHECK (accuracy_last_3 BETWEEN 1 AND 5),
  mastery_status      text NOT NULL DEFAULT 'novice'
    CHECK (mastery_status IN ('novice', 'developing', 'proficient', 'struggling')),
  next_review_at      timestamptz NOT NULL DEFAULT now(),
  last_answered_at    timestamptz NOT NULL DEFAULT now(),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),

  -- Prevent duplicate sub_skill rows per child
  CONSTRAINT mastery_records_child_sub_skill_unique
    UNIQUE (child_profile_id, sub_skill)
);

ALTER TABLE IF EXISTS mastery_records
  ADD COLUMN IF NOT EXISTS bloom_level text NOT NULL DEFAULT 'REMEMBER',
  ADD COLUMN IF NOT EXISTS total_attempts int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS average_score numeric(4,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS accuracy_last_3 numeric(4,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS mastery_status text NOT NULL DEFAULT 'novice',
  ADD COLUMN IF NOT EXISTS next_review_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS last_answered_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS uq_mastery_records_child_sub_skill
  ON mastery_records (child_profile_id, sub_skill);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_mastery_records_child
  ON mastery_records (child_profile_id);

CREATE INDEX IF NOT EXISTS idx_mastery_records_status
  ON mastery_records (child_profile_id, mastery_status);

CREATE INDEX IF NOT EXISTS idx_mastery_records_review
  ON mastery_records (next_review_at)
  WHERE mastery_status != 'proficient';

-- RLS
ALTER TABLE mastery_records ENABLE ROW LEVEL SECURITY;

-- Owner (parent) can see their child's mastery
CREATE POLICY "parent_sees_child_mastery" ON mastery_records
  FOR SELECT USING (
    child_profile_id IN (
      SELECT id FROM child_profiles
      WHERE owner_profile_id = (
        SELECT id FROM user_profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

-- Teacher can see mastery for children in their classes
CREATE POLICY "teacher_sees_class_mastery" ON mastery_records
  FOR SELECT USING (
    child_profile_id IN (
      SELECT child_profile_id FROM class_memberships
      WHERE class_id IN (
        SELECT id FROM classes WHERE teacher_profile_id = (
          SELECT id FROM user_profiles WHERE auth_user_id = auth.uid()
        )
      )
    )
  );

-- Service role (server-side) can upsert mastery records
-- (covered by service_role bypass — no additional policy needed)

-- ── Table: age_band_history ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS age_band_history (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_profile_id  uuid NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  previous_band     text NOT NULL
    CHECK (previous_band IN ('3-5','5-7','8-10','11-13','14-17')),
  new_band          text NOT NULL
    CHECK (new_band IN ('3-5','5-7','8-10','11-13','14-17')),
  direction         text NOT NULL CHECK (direction IN ('up', 'down')),
  -- ALLOWED text only — never "easier", "harder", "levelled up", "back to basics"
  reason            text,
  changed_at        timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS age_band_history
  ADD COLUMN IF NOT EXISTS changed_at timestamptz NOT NULL DEFAULT now();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_age_band_history_child
  ON age_band_history (child_profile_id, changed_at DESC);

-- RLS
ALTER TABLE age_band_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "parent_sees_child_band_history" ON age_band_history
  FOR SELECT USING (
    child_profile_id IN (
      SELECT id FROM child_profiles
      WHERE owner_profile_id = (
        SELECT id FROM user_profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

-- ── RPC: increment_child_session_count ──────────────────────────────────────

CREATE OR REPLACE FUNCTION increment_child_session_count(
  p_child_profile_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE child_profiles
    SET session_count = COALESCE(session_count, 0) + 1,
        updated_at    = now()
    WHERE id = p_child_profile_id;
END;
$$;

-- Grant execute to service_role (called from server-side only)
GRANT EXECUTE ON FUNCTION increment_child_session_count(uuid)
  TO service_role;

-- ── pg_cron: clean up age_band_history older than 2 years ──────────────────
-- Keeps audit trail without unbounded growth.
-- Requires pg_cron extension (enabled in Supabase by default).

DO $cron$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_extension WHERE extname = 'pg_cron'
  ) THEN
    PERFORM cron.schedule(
      'cleanup-age-band-history',
      '0 3 1 * *',
      'DELETE FROM age_band_history WHERE changed_at < now() - INTERVAL ''2 years'';'
    );
  END IF;
END;
$cron$;


