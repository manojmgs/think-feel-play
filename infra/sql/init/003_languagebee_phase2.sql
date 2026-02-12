-- LanguageBee Phase 2 Schema (MariaDB)
-- Adds persistence for word schedules, sessions, mastery, parent custom words, teacher assignments
-- Designed to follow existing DB conventions in backend/sql/init/001_schema.sql

-- ============================================
-- LANGUAGEBEE WORD SCHEDULES (Spaced repetition)
-- ============================================
CREATE TABLE IF NOT EXISTS languagebee_word_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  word_id VARCHAR(64) NOT NULL,

  stage ENUM('new','learning','review','mastered') NOT NULL DEFAULT 'new',
  interval_days INT NOT NULL DEFAULT 0,
  ease_factor DECIMAL(3,2) NOT NULL DEFAULT 2.50,
  next_review_at DATETIME NOT NULL,

  consecutive_correct INT NOT NULL DEFAULT 0,
  total_attempts INT NOT NULL DEFAULT 0,
  last_attempt_at DATETIME NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_languagebee_schedule (profile_id, word_id),
  INDEX idx_languagebee_due (profile_id, next_review_at, stage),
  INDEX idx_languagebee_stage (profile_id, stage)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LANGUAGEBEE SESSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS languagebee_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL,
  profile_id INT NOT NULL,
  game_type VARCHAR(50) NOT NULL,

  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  accuracy_percent INT NOT NULL,
  total_time_spent_seconds INT NOT NULL,

  words_learned JSON NULL,
  skill_progress JSON NULL,

  completed_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_languagebee_session_id (session_id),
  INDEX idx_languagebee_sessions_profile (profile_id, completed_at),
  INDEX idx_languagebee_sessions_game (profile_id, game_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LANGUAGEBEE WORD MASTERY (Aggregated)
-- ============================================
CREATE TABLE IF NOT EXISTS languagebee_word_mastery (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  word_id VARCHAR(64) NOT NULL,

  seen_count INT NOT NULL DEFAULT 0,
  correct_count INT NOT NULL DEFAULT 0,
  sentence_usage_count INT NOT NULL DEFAULT 0,

  pronunciation_attempts INT NOT NULL DEFAULT 0,
  pronunciation_accuracy_avg INT NULL,

  is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
  mastery_achieved_at DATETIME NULL,

  game_stats JSON NULL,

  first_seen_at DATETIME NOT NULL,
  last_practiced_at DATETIME NOT NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_languagebee_mastery (profile_id, word_id),
  INDEX idx_languagebee_mastery_profile (profile_id, is_mastered),
  INDEX idx_languagebee_mastery_last (profile_id, last_practiced_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LANGUAGEBEE PARENT CUSTOM WORDS
-- ============================================
CREATE TABLE IF NOT EXISTS languagebee_parent_custom_words (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parent_user_id INT NOT NULL,
  profile_id INT NULL,

  word_id VARCHAR(64) NOT NULL,
  term VARCHAR(100) NOT NULL,
  definition TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,

  example_sentence TEXT NULL,
  image_url TEXT NULL,
  audio_url TEXT NULL,

  priority INT NOT NULL DEFAULT 0,
  age_group ENUM('3-5', '5-7', '8-10', '11-13', '14-17') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (parent_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE SET NULL,

  INDEX idx_languagebee_parent_words_parent (parent_user_id, is_active),
  INDEX idx_languagebee_parent_words_profile (profile_id, is_active),
  INDEX idx_languagebee_parent_words_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- LANGUAGEBEE TEACHER ASSIGNMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS languagebee_teacher_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_user_id INT NOT NULL,
  student_profile_id INT NOT NULL,

  word_ids JSON NOT NULL,
  assignment_name VARCHAR(200) NULL,
  instructions TEXT NULL,

  assigned_at DATETIME NOT NULL,
  due_date DATE NULL,
  priority ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',

  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at DATETIME NULL,
  completion_percent INT NOT NULL DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (teacher_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_languagebee_teacher_assignments_teacher (teacher_user_id, assigned_at),
  INDEX idx_languagebee_teacher_assignments_student (student_profile_id, is_completed, due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
