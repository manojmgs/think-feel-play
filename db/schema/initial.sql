-- Initial schema for pequemente

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) UNIQUE,
  email VARCHAR(255),
  display_name VARCHAR(255),
  role VARCHAR(32) DEFAULT 'parent',
  language VARCHAR(10) DEFAULT 'en',
  avatar VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  name VARCHAR(255),
  age INT,
  language VARCHAR(10) DEFAULT 'en',
  avatar VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(64) PRIMARY KEY,
  version INT DEFAULT 1,
  content_hash VARCHAR(128),
  source VARCHAR(32),
  age_band VARCHAR(16),
  main_skill VARCHAR(32),
  sub_skills JSON,
  presentation_type VARCHAR(64),
  scenario JSON,
  choices JSON,
  created_by VARCHAR(128),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_questions_contenthash ON questions(content_hash(64));

CREATE TABLE IF NOT EXISTS question_translations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_id VARCHAR(64),
  lang VARCHAR(8),
  content JSON,
  translated_by VARCHAR(128),
  status VARCHAR(32) DEFAULT 'pending',
  translated_at TIMESTAMP NULL,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  teacher_id BIGINT NOT NULL,
  profile_id BIGINT NOT NULL,
  question_set JSON,
  due_date TIMESTAMP NULL,
  status VARCHAR(32) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_results (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_id BIGINT NOT NULL,
  question_id VARCHAR(64),
  game_type VARCHAR(64),
  score INT,
  accuracy FLOAT,
  time_spent_seconds INT,
  attempts INT,
  correct_attempts INT,
  hints_used INT,
  difficulty VARCHAR(32),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX idx_game_results_profile ON game_results(profile_id, created_at);

CREATE TABLE IF NOT EXISTS subskill_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  profile_id BIGINT NOT NULL,
  subskill_id VARCHAR(128),
  score INT,
  tested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS translation_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_id VARCHAR(64),
  lang VARCHAR(8),
  status VARCHAR(32) DEFAULT 'pending',
  requested_by VARCHAR(128),
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS teacher_overrides (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  teacher_id BIGINT NOT NULL,
  age_band VARCHAR(16),
  override_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);
