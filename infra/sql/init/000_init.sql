-- 000_init.sql
-- Creates the database and enforces utf8mb4 defaults for MariaDB/MySQL
-- Run this first on a fresh server. Safe to re-run if the database already exists.

-- Adjust the DB name if your environment uses a different one
CREATE DATABASE IF NOT EXISTS pequemente
  DEFAULT CHARACTER SET = utf8mb4
  DEFAULT COLLATE = utf8mb4_unicode_ci;

USE pequemente;

-- Ensure the connection uses utf8mb4 during the session
SET NAMES utf8mb4;
SET collation_connection = 'utf8mb4_unicode_ci';

-- Ensure the migration ledger exists
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL UNIQUE,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional global settings for this session (adjust as needed)
-- SET GLOBAL innodb_file_format = 'Barracuda';
-- SET GLOBAL innodb_file_per_table = ON;

-- After running this file, run your baseline schema (001_schema.sql) or run the migration runner.

