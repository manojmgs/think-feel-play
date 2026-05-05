-- ═══════════════════════════════════════════════════════════════════════════
-- Migration: Create custom_question_sets table
-- Custom question sets uploaded by teachers/parents that override system sets
-- Priority: Teacher (3) > Parent (2) > System (1)
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS custom_question_sets (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  set_id        VARCHAR(200) NOT NULL UNIQUE COMMENT 'Deterministic ID: moduleId:subSkillId:ageBand:setIndex:source',
  creator_user_id INT NOT NULL,
  creator_type  ENUM('teacher', 'parent', 'admin') NOT NULL,
  module_id     VARCHAR(50) NOT NULL DEFAULT 'think-feel',
  sub_skill_id  VARCHAR(50) NOT NULL,
  age_band      VARCHAR(10) NOT NULL,
  difficulty    ENUM('easy', 'medium', 'hard', 'expert') NOT NULL,
  set_index     INT NOT NULL,
  theme         VARCHAR(200) NOT NULL,
  cognitive_objective TEXT NOT NULL,
  questions_data JSON NOT NULL COMMENT 'Array of 5 question objects in EQQuestionDimensions format',
  pedagogy_tags JSON NOT NULL DEFAULT (JSON_ARRAY()),
  overrides_set_id VARCHAR(200) NULL COMMENT 'System set ID this custom set replaces',
  priority      INT NOT NULL DEFAULT 2 COMMENT 'Teacher=3, Parent=2, System=1',
  status        ENUM('draft', 'active', 'archived') NOT NULL DEFAULT 'active',
  is_approved   BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by   INT NULL,
  approved_at   DATETIME NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_cqs_creator FOREIGN KEY (creator_user_id) REFERENCES users(id),
  CONSTRAINT fk_cqs_approver FOREIGN KEY (approved_by) REFERENCES users(id),

  INDEX idx_cqs_creator (creator_user_id),
  INDEX idx_cqs_slot (module_id, sub_skill_id, age_band, set_index),
  INDEX idx_cqs_status (status),
  UNIQUE INDEX idx_cqs_set_id (set_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

