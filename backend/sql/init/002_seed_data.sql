-- PequeMente Seed Data
-- Test data for Manoj Family + Demo Teacher
-- Run after schema creation

-- ============================================
-- USERS (Parents, Teachers)
-- ============================================
INSERT INTO users (firebase_uid, email, display_name, role, avatar, language) VALUES
-- Parent: Manoj
('firebase_manoj_001', 'manoj.geet@gmail.com', 'Manoj Singh', 'parent', '👨', 'en'),
-- Teacher: Demo Teacher
('firebase_teacher_001', 'teacher@pequemente.com', 'Ms. Rodriguez', 'teacher', '👩‍🏫', 'en'),
-- Admin
('firebase_admin_001', 'admin@pequemente.com', 'Admin User', 'admin', '🔧', 'en'),
-- Guest for demo
('firebase_guest_001', 'guest@demo.pequemente.com', 'Demo Guest', 'guest', '👤', 'en');

-- ============================================
-- PROFILES (Kids)
-- ============================================
INSERT INTO profiles (user_id, name, avatar, age, age_group, language, parental_controls, allowed_categories, current_difficulty) VALUES
-- Manoj's kids
(1, 'Atharva', '🦁', 9, '8-10', 'en',
 '{"dailyTimeLimit": 60, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "logic-detectives", "language-games"]',
 'medium'),
(1, 'Valentina', '🌟', 12, '11-13', 'en',
 '{"dailyTimeLimit": 90, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "logic-detectives", "math-challenges", "creative-thinking"]',
 'medium'),
-- Demo kids under guest
(4, 'Demo Kid 1', '🐻', 6, '5-7', 'en',
 '{"dailyTimeLimit": 30, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "language-games"]',
 'easy'),
(4, 'Demo Kid 2', '🦊', 10, '8-10', 'es',
 '{"dailyTimeLimit": 45, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "logic-detectives", "language-games"]',
 'easy'),
-- Teacher's demo students
(2, 'Sofia', '🦄', 8, '8-10', 'es',
 '{"dailyTimeLimit": 60, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "logic-detectives", "language-games"]',
 'easy'),
(2, 'Miguel', '🐯', 11, '11-13', 'es',
 '{"dailyTimeLimit": 60, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "logic-detectives", "math-challenges"]',
 'medium'),
(2, 'Emma', '🐼', 7, '5-7', 'en',
 '{"dailyTimeLimit": 45, "contentFilters": [], "voiceEnabled": true}',
 '["think-feel", "language-games"]',
 'easy');

-- ============================================
-- GAME SESSIONS (Sample play data)
-- ============================================
INSERT INTO game_sessions (profile_id, game_type, difficulty, score, correct_answers, total_questions, time_spent_seconds, skills, started_at, completed_at, is_completed) VALUES
-- Atharva's sessions
(1, 'think-feel', 'easy', 85, 4, 5, 180,
 '{"emotion": 80, "empathy": 90, "logic": 75, "problem-solving": 85}',
 DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), TRUE),
(1, 'think-feel', 'medium', 70, 3, 5, 240,
 '{"emotion": 70, "empathy": 75, "logic": 65, "problem-solving": 70}',
 DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), TRUE),
(1, 'logic-detectives', 'easy', 90, 4, 5, 200,
 '{"emotion": 60, "empathy": 50, "logic": 95, "problem-solving": 90}',
 NOW(), NOW(), TRUE),

-- Valentina's sessions
(2, 'logic-detectives', 'medium', 80, 4, 5, 300,
 '{"emotion": 65, "empathy": 70, "logic": 85, "problem-solving": 80}',
 DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY), TRUE),
(2, 'think-feel', 'medium', 95, 5, 5, 250,
 '{"emotion": 95, "empathy": 100, "logic": 80, "problem-solving": 85}',
 DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), TRUE),

-- Sofia's sessions
(5, 'think-feel', 'easy', 75, 3, 4, 150,
 '{"emotion": 75, "empathy": 80, "logic": 70, "problem-solving": 65}',
 DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), TRUE),

-- Miguel's sessions
(6, 'logic-detectives', 'medium', 85, 4, 5, 280,
 '{"emotion": 60, "empathy": 65, "logic": 90, "problem-solving": 85}',
 DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), TRUE);

-- ============================================
-- TEACHER-STUDENT RELATIONSHIPS
-- ============================================
INSERT INTO teacher_students (teacher_user_id, student_profile_id, status, invited_via, accepted_at) VALUES
-- Ms. Rodriguez's class
(2, 5, 'active', 'email', NOW()),  -- Sofia
(2, 6, 'active', 'email', NOW()),  -- Miguel
(2, 7, 'active', 'email', NOW()),  -- Emma
-- Pending invitation to Atharva
(2, 1, 'pending', 'email', NULL);

-- ============================================
-- ASSIGNMENTS
-- ============================================
INSERT INTO assignments (teacher_user_id, title, description, target_type, target_profiles, game_type, difficulty, min_questions, due_date, status) VALUES
-- Assignment for Sofia
(2, 'Emotion Recognition Practice', 'Practice identifying emotions in different scenarios', 'profile', '[5]', 'think-feel', 'easy', 5, DATE_ADD(NOW(), INTERVAL 3 DAY), 'active'),
-- Assignment for Miguel
(2, 'Logic Puzzle Challenge', 'Solve 5 logic puzzles to earn your badge!', 'profile', '[6]', 'logic-detectives', 'medium', 5, DATE_ADD(NOW(), INTERVAL 5 DAY), 'active'),
-- Group assignment for ages 8-10
(2, 'Weekly EQ Check-in', 'Weekly emotional intelligence practice for all 8-10 year olds', 'age_group', NULL, 'think-feel', 'easy', 3, DATE_ADD(NOW(), INTERVAL 7 DAY), 'active');

-- Update target_age_group for the group assignment
UPDATE assignments SET target_age_group = '8-10' WHERE id = 3;

-- ============================================
-- ASSIGNMENT SUBMISSIONS
-- ============================================
INSERT INTO assignment_submissions (assignment_id, profile_id, status, score, submitted_at) VALUES
-- Sofia started her assignment
(1, 5, 'in_progress', 0, NULL),
-- Miguel completed his assignment
(2, 6, 'submitted', 85, NOW());

-- ============================================
-- QUESTION HISTORY (Sample)
-- ============================================
INSERT INTO question_history (profile_id, question_id, game_mode, difficulty, age_group, is_correct, attempts, time_spent_seconds) VALUES
-- Atharva's history
(1, 'cons-age8-10-easy-001', 'think-feel', 'easy', '8-10', TRUE, 1, 25),
(1, 'cons-age8-10-easy-002', 'think-feel', 'easy', '8-10', TRUE, 1, 30),
(1, 'cons-age8-10-easy-003', 'think-feel', 'easy', '8-10', FALSE, 2, 45),
(1, 'cons-age8-10-easy-004', 'think-feel', 'easy', '8-10', TRUE, 1, 20),
(1, 'logic-age8-10-easy-001', 'logic-detectives', 'easy', '8-10', TRUE, 1, 35),

-- Valentina's history
(2, 'logic-age11-13-med-001', 'logic-detectives', 'medium', '11-13', TRUE, 1, 40),
(2, 'logic-age11-13-med-002', 'logic-detectives', 'medium', '11-13', TRUE, 1, 50),
(2, 'cons-age11-13-med-001', 'think-feel', 'medium', '11-13', TRUE, 1, 30);

-- ============================================
-- ANALYTICS EVENTS (Sample)
-- ============================================
INSERT INTO analytics_events (user_id, profile_id, event_type, event_category, details) VALUES
(1, 1, 'GAME_STARTED', 'gameplay', '{"gameType": "think-feel", "difficulty": "easy"}'),
(1, 1, 'GAME_COMPLETED', 'gameplay', '{"gameType": "think-feel", "score": 85}'),
(1, 1, 'LEVEL_UP', 'progression', '{"from": "easy", "to": "medium"}'),
(1, 2, 'GAME_STARTED', 'gameplay', '{"gameType": "logic-detectives", "difficulty": "medium"}'),
(2, 5, 'ASSIGNMENT_VIEWED', 'assignment', '{"assignmentId": 1}');

-- ============================================
-- NOTIFICATIONS
-- ============================================
INSERT INTO notifications (user_id, title, body, notification_type, data, is_sent, sent_at) VALUES
(1, 'Great job Atharva!', 'Atharva completed Think & Feel with 85% score!', 'milestone', '{"profileId": 1, "score": 85}', TRUE, NOW()),
(1, 'New Assignment', 'Ms. Rodriguez wants to add Atharva to her class', 'assignment', '{"teacherId": 2, "status": "pending"}', TRUE, NOW()),
(2, 'Assignment Submitted', 'Miguel submitted the Logic Puzzle Challenge', 'assignment', '{"assignmentId": 2, "studentId": 6}', TRUE, NOW());
