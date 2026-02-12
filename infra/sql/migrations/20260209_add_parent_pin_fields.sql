-- Migration: 20260209_add_parent_pin_fields
-- Source: backend/src/migrations/20260209_add_parent_pin_fields.js
-- Purpose: Add parent PIN fields to users table

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS parent_pin VARCHAR(4) NULL COMMENT 'Parent PIN (4 digits) - encrypted in production',
  ADD COLUMN IF NOT EXISTS parent_pin_hash VARCHAR(64) NULL COMMENT 'SHA-256 hash of parent PIN for verification',
  ADD COLUMN IF NOT EXISTS parent_pin_set_at DATETIME NULL COMMENT 'Timestamp when parent PIN was set/updated';

