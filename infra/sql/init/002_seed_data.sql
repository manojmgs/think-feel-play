-- 002_seed_data.sql
-- Optional seed data for LOCAL development only.
-- Keep this file strictly ASCII/utf8mb4-safe. Avoid emoji literals; set avatars in the app layer.

SET NAMES utf8mb4;
SET collation_connection = 'utf8mb4_unicode_ci';

USE pequemente;

-- Example admin user (no emoji)
INSERT INTO users (firebase_uid, email, display_name, role, avatar, language, is_active)
VALUES ('local-admin-uid', 'admin@local.dev', 'Local Admin', 'admin', NULL, 'en', TRUE)
ON DUPLICATE KEY UPDATE email=VALUES(email), display_name=VALUES(display_name), role=VALUES(role);

