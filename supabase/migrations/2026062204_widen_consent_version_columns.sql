-- Consent versions such as `2026-05-10-v1` exceed the original varchar(10)
-- width. Widen current-state, audit, and FTUE draft version columns so the
-- canonical version string can be preserved once this migration is applied.
ALTER TABLE public.consent_records
  ALTER COLUMN consent_version TYPE VARCHAR(32);

ALTER TABLE public.consent_audit_log
  ALTER COLUMN consent_version TYPE VARCHAR(32);

ALTER TABLE public.ftue_state
  ALTER COLUMN parent_consent_version TYPE VARCHAR(32);
