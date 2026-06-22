-- Remove raw IP fields from consent records to minimize personal data collection.
ALTER TABLE consent_records DROP COLUMN IF EXISTS ip_address;
ALTER TABLE consent_records DROP COLUMN IF EXISTS ip_hash;

