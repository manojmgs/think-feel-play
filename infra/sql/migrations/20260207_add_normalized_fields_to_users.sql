-- Migration: add normalized_email and normalized_phone to users

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS normalized_email VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS normalized_phone VARCHAR(20) NULL;

-- Backfill existing data
UPDATE users SET normalized_email = LOWER(TRIM(email)) WHERE email IS NOT NULL AND email != '';

-- Simple cleaning for phone (remove spaces, dashes, parentheses)
UPDATE users
SET normalized_phone = REPLACE(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '(', ''), ')', '')
WHERE phone IS NOT NULL AND phone != '';
