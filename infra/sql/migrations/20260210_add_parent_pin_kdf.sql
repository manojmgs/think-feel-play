-- Migration: 20260210_add_parent_pin_kdf
-- Source: backend/src/migrations/20260210_add_parent_pin_kdf.js
-- Purpose: Add bcrypt KDF for parent PIN

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS parent_pin_kdf VARCHAR(255) NULL COMMENT 'bcrypt hash (KDF) of parent PIN + optional pepper';

