-- Sprint 7 — Organisation table
-- Sprint 8 — AuditLog table
-- Also patches schools table with org_id FK

-- ── organisations ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS organisations (
  id                    INT         NOT NULL AUTO_INCREMENT,
  admin_user_id         INT         NOT NULL COMMENT 'FK → users.id (OrgAdmin)',
  name                  VARCHAR(300) NOT NULL,
  country_code          VARCHAR(3)  NULL,
  subscription_id       INT         NULL COMMENT 'FK → subscriptions.id',
  threshold_alert_sent  TINYINT(1)  NOT NULL DEFAULT 0
    COMMENT 'Flips to 1 when 5+ teachers or 100+ students reached',
  is_active             TINYINT(1)  NOT NULL DEFAULT 1,
  created_at            DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_admin_user_id (admin_user_id),
  CONSTRAINT fk_org_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Add org_id FK to schools (nullable — independent schools have NULL) ────────
-- Guard: only add if the column doesn't already exist
SET @col_exists = (
  SELECT COUNT(*)
  FROM   information_schema.columns
  WHERE  table_schema = DATABASE()
  AND    table_name   = 'schools'
  AND    column_name  = 'org_id'
);

SET @sql = IF(
  @col_exists = 0,
  'ALTER TABLE schools ADD COLUMN org_id INT NULL AFTER invite_code, ADD INDEX idx_schools_org_id (org_id)',
  'SELECT 1'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ── audit_logs ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id            INT           NOT NULL AUTO_INCREMENT,
  actor_uid     VARCHAR(128)  NOT NULL COMMENT 'Firebase UID of actor',
  subject_uid   VARCHAR(128)  NULL     COMMENT 'Firebase UID of target user (impersonation etc)',
  action        VARCHAR(100)  NOT NULL,
  payload       JSON          NULL,
  ip_address    VARCHAR(45)   NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_actor_uid (actor_uid),
  INDEX idx_action    (action),
  INDEX idx_created   (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT 'Append-only audit trail. Never UPDATE or DELETE rows.';

