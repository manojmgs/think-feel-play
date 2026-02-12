-- PequeMente Database Schema
-- MariaDB 10.11+
-- Run automatically on Docker container first startup

-- Ensure connection/session is utf8mb4 so emoji and multilingual text work consistently
SET NAMES utf8mb4;
SET collation_connection = 'utf8mb4_unicode_ci';

-- ============================================
-- USERS TABLE (linked to Firebase Auth)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) NULL,
    display_name VARCHAR(100),
    role ENUM('parent', 'teacher', 'admin', 'guest') NOT NULL DEFAULT 'parent',
    -- Avoid emoji defaults in SQL. App can set defaults.
    avatar VARCHAR(50) NULL,
    language VARCHAR(5) DEFAULT 'en',
    fcm_token TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_firebase_uid (firebase_uid),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PROFILES TABLE (Kid profiles under a parent)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar VARCHAR(50) NULL,
    age INT NOT NULL,
    age_group ENUM('3-5', '5-7', '8-10', '11-13', '14-17') NOT NULL,
    language VARCHAR(5) DEFAULT 'en',
    -- Parental Controls (JSON for flexibility)
    parental_controls JSON NULL,
    -- Allowed game categories (JSON array)
    allowed_categories JSON NULL,
    -- Current difficulty level
    current_difficulty ENUM('easy', 'medium', 'hard', 'expert') DEFAULT 'easy',
    -- Total stats (aggregated)
    total_play_time_minutes INT DEFAULT 0,
    games_completed INT DEFAULT 0,
    total_score INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_age_group (age_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- GAME SESSIONS TABLE (Individual game plays)
-- ============================================
CREATE TABLE IF NOT EXISTS game_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    profile_id INT NOT NULL,
    game_type VARCHAR(50) NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard', 'expert') NOT NULL,
    score INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    total_questions INT DEFAULT 0,
    time_spent_seconds INT DEFAULT 0,
    -- Skill scores (JSON for flexibility)
    skills JSON,
    -- Session metadata
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    INDEX idx_profile_id (profile_id),
    INDEX idx_game_type (game_type),
    INDEX idx_started_at (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- QUESTION HISTORY TABLE (Anti-repetition tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS question_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    profile_id INT NOT NULL,
    question_id VARCHAR(100) NOT NULL,
    game_mode VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    age_group VARCHAR(10) NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    attempts INT DEFAULT 1,
    time_spent_seconds INT DEFAULT 0,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    INDEX idx_profile_question (profile_id, question_id),
    INDEX idx_profile_game (profile_id, game_mode),
    INDEX idx_played_at (played_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TEACHER-STUDENT RELATIONSHIPS
-- ============================================
CREATE TABLE IF NOT EXISTS teacher_students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_user_id INT NOT NULL,
    student_profile_id INT NOT NULL,
    status ENUM('pending', 'active', 'rejected', 'removed') DEFAULT 'pending',
    -- Invitation details
    invited_via ENUM('email', 'phone', 'code') DEFAULT 'email',
    invitation_code VARCHAR(20),
    invited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP NULL,
    FOREIGN KEY (teacher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (student_profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_teacher_student (teacher_user_id, student_profile_id),
    INDEX idx_teacher (teacher_user_id),
    INDEX idx_student (student_profile_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ASSIGNMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    -- Target: specific profiles or age groups
    target_type ENUM('profile', 'age_group', 'all') DEFAULT 'profile',
    target_profiles JSON,
    target_age_group VARCHAR(10),
    -- Assignment content
    game_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    question_ids JSON,
    min_questions INT DEFAULT 5,
    -- Timing
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP NULL,
    -- Status
    status ENUM('draft', 'active', 'completed', 'archived') DEFAULT 'active',
    FOREIGN KEY (teacher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_teacher (teacher_user_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ASSIGNMENT SUBMISSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    profile_id INT NOT NULL,
    session_id INT,
    status ENUM('pending', 'in_progress', 'submitted', 'graded') DEFAULT 'pending',
    score INT DEFAULT 0,
    feedback TEXT,
    started_at TIMESTAMP NULL,
    submitted_at TIMESTAMP NULL,
    graded_at TIMESTAMP NULL,
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE SET NULL,
    UNIQUE KEY unique_assignment_profile (assignment_id, profile_id),
    INDEX idx_assignment (assignment_id),
    INDEX idx_profile (profile_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CUSTOM QUESTIONS (Teacher/Parent created)
-- ============================================
CREATE TABLE IF NOT EXISTS custom_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    creator_user_id INT NOT NULL,
    creator_type ENUM('teacher', 'parent', 'admin') NOT NULL,
    -- Question metadata
    game_type VARCHAR(50) NOT NULL,
    age_group VARCHAR(10) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    skill_focus VARCHAR(50),
    -- Question content (JSON for flexibility)
    question_data JSON NOT NULL,
    -- Content hash for deduplication
    content_hash VARCHAR(64),
    -- Translations (JSON map: language -> translated content)
    translations JSON,
    -- Status
    status ENUM('draft', 'active', 'archived') DEFAULT 'active',
    is_approved BOOLEAN DEFAULT FALSE,
    approved_by INT,
    approved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (creator_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_creator (creator_user_id),
    INDEX idx_game_age (game_type, age_group),
    INDEX idx_content_hash (content_hash),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- ANALYTICS EVENTS
-- ============================================
CREATE TABLE IF NOT EXISTS analytics_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    profile_id INT,
    event_type VARCHAR(50) NOT NULL,
    event_category VARCHAR(50),
    -- Event details (JSON for flexibility)
    details JSON,
    -- Context
    device_type VARCHAR(20),
    browser VARCHAR(50),
    os VARCHAR(50),
    ip_address VARCHAR(45),
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_profile (profile_id),
    INDEX idx_event_type (event_type),
    INDEX idx_created_at (created_at),
    INDEX idx_category_type (event_category, event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- NOTIFICATIONS LOG
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT,
    notification_type ENUM('assignment', 'milestone', 'reminder', 'alert', 'system') NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    is_sent BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP NULL,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_type (notification_type),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TRANSLATION REQUESTS (Admin panel queue)
-- ============================================
CREATE TABLE IF NOT EXISTS translation_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_type ENUM('question', 'custom_question', 'ui_text') NOT NULL,
    source_id VARCHAR(100),
    source_language VARCHAR(5) NOT NULL,
    target_language VARCHAR(5) NOT NULL,
    original_text TEXT NOT NULL,
    translated_text TEXT,
    status ENUM('pending', 'in_progress', 'completed', 'rejected') DEFAULT 'pending',
    requested_by INT,
    translated_by INT,
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (translated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_target_lang (target_language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
