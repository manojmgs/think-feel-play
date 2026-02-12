-- Migration: 20260211_add_parent_pin_recovery_sessions
-- Source: backend/src/migrations/20260211_add_parent_pin_recovery_sessions.js

CREATE TABLE IF NOT EXISTS parent_pin_recovery_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  method ENUM('security_qa','email_link') NOT NULL,
  status ENUM('started','verified','consumed','expired','failed') NOT NULL DEFAULT 'started',
  attempt_count INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified_at DATETIME NULL,
  consumed_at DATETIME NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parent_pin_recovery_sessions_user_id (user_id),
  INDEX idx_parent_pin_recovery_sessions_expires_at (expires_at),
  CONSTRAINT fk_parent_pin_recovery_sessions_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS parent_pin_recovery_proofs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  user_id INT NOT NULL,
  proof_token_hash VARCHAR(64) NOT NULL COMMENT 'SHA-256 hex hash of opaque proof token',
  issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_parent_pin_recovery_proofs_session_id (session_id),
  INDEX idx_parent_pin_recovery_proofs_user_id (user_id),
  INDEX idx_parent_pin_recovery_proofs_expires_at (expires_at),
  CONSTRAINT fk_parent_pin_recovery_proofs_session_id FOREIGN KEY (session_id) REFERENCES parent_pin_recovery_sessions(id) ON DELETE CASCADE,
  CONSTRAINT fk_parent_pin_recovery_proofs_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

