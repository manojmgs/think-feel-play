-- Make firebase_uid nullable to allow pre-linked users
ALTER TABLE users MODIFY COLUMN firebase_uid VARCHAR(128) NULL;

-- Note: this is safe to run on dev/staging; ensure backup on prod
