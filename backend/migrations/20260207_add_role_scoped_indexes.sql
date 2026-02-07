-- Migration: add role-scoped unique indexes for normalized_email and normalized_phone
-- MariaDB-compatible (no partial WHERE expressions)

-- IMPORTANT: Run this after backfilling normalized_email/normalized_phone.

-- Drop an existing unique index on email if present (some installs may have it)
-- Note: Adjust index name if different in your schema.
ALTER TABLE users DROP INDEX IF EXISTS idx_email;

-- Create composite unique indexes (role + normalized_email) and (role + normalized_phone)
-- These enforce uniqueness per role (e.g. same email can exist for teacher and parent separately)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_role_normalized_email ON users (role, normalized_email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_role_normalized_phone ON users (role, normalized_phone);

-- Safety note: If you have existing duplicate data, this migration will fail. Run the reconciliation
-- script (backend/scripts/reconcile-duplicates.ts) to find duplicates and reconcile before applying.
