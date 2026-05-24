-- Sprint K1+K2 Cleanup — Backfill NULL values in child_profiles
-- Old rows (created before K1) will have regulation_score IS NULL
-- Default handles new rows but existing rows need one-time backfill

BEGIN;

-- Backfill regulation_score for existing rows
UPDATE child_profiles
SET regulation_score = 3
WHERE regulation_score IS NULL;

-- Backfill session_count for existing rows
UPDATE child_profiles
SET session_count = 0
WHERE session_count IS NULL;

COMMIT;

