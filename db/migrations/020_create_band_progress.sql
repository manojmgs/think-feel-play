-- Migration: Create band_progress table
-- Purpose: Persists BandProgressState — the child's teaching band, sliding-window
--          set quality results, and promotion/demotion cooldowns.
--
-- See: packages/shared/src/ports/IBandProgressStore.ts
-- See: packages/pedagogy/src/strategies/BandPromotionStrategy.ts
-- See: apps/api/src/infra/repositories/SequelizeBandProgressStore.ts
--
-- NEVER surface current_band or history directly to the child.
-- Parent-facing language is in the parentMessage field of BandAction.

CREATE TABLE IF NOT EXISTS band_progress (
  profile_id                    INT           NOT NULL,
  current_band                  VARCHAR(8)    NOT NULL,   -- '3-5'|'5-7'|'8-10'|'11-13'|'14-17'
  recent_set_results            JSON          NOT NULL DEFAULT '[]',  -- last 5 SetQualityRecord[]
  reflection_gate_approved_at   BIGINT        NULL,       -- epoch ms, NULL = never approved
  demotion_cooldown_until       BIGINT        NOT NULL DEFAULT 0,
  promotion_cooldown_until      BIGINT        NOT NULL DEFAULT 0,
  cycle_count                   INT           NOT NULL DEFAULT 0,
  updated_at                    BIGINT        NOT NULL,

  PRIMARY KEY (profile_id),

  CONSTRAINT fk_band_progress_profile
    FOREIGN KEY (profile_id)
    REFERENCES profiles(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Index for sync queries (find all profiles updated since last sync)
CREATE INDEX idx_band_progress_updated_at ON band_progress (updated_at);

