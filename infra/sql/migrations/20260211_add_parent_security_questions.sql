-- Migration: 20260211_add_parent_security_questions
-- Source: backend/src/migrations/20260211_add_parent_security_questions.js

CREATE TABLE IF NOT EXISTS parent_security_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  question_i18n JSON NOT NULL COMMENT 'Map of language->question text (e.g. {"en":"...","es":"..."})',
  answer_kdf VARCHAR(255) NOT NULL COMMENT 'bcrypt hash (KDF) of normalized answer + optional pepper',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parent_security_questions_user_id (user_id),
  UNIQUE KEY uq_parent_security_questions_user_id_id (user_id, id),
  CONSTRAINT fk_parent_security_questions_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

