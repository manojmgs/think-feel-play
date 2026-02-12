-- Migration: 20260211_add_parent_consents
-- Source: backend/src/migrations/20260211_add_parent_consents.js

CREATE TABLE IF NOT EXISTS parent_consents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  consent_json JSON NOT NULL,
  accepted_at DATETIME NOT NULL,
  policy_version VARCHAR(32) NULL,
  language VARCHAR(8) NULL,
  source VARCHAR(32) NULL COMMENT 'ftue | dashboard | admin | import',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parent_consents_user_id (user_id),
  INDEX idx_parent_consents_user_accepted_at (user_id, accepted_at),
  CONSTRAINT fk_parent_consents_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

