-- Append-only consent audit trail (GDPR: preserve evidence of every consent event).
--
-- `consent_records` holds CURRENT consent state (upserted per user/type/persona).
-- `consent_audit_log` is IMMUTABLE history: one row per accept/reject/change event.
-- No UPDATE/DELETE policy is granted, so authenticated clients cannot tamper with history.
CREATE TABLE IF NOT EXISTS public.consent_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  persona_role VARCHAR(20),
  consent_type VARCHAR(50) NOT NULL,
  consent_version VARCHAR(10),

  accepted BOOLEAN NOT NULL,
  given_in_ftue BOOLEAN DEFAULT FALSE,

  -- GDPR Article 12: language in which consent was presented.
  locale VARCHAR(10),
  user_agent TEXT,
  consent_document_url TEXT,
  consent_hash VARCHAR(64),

  recorded_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_consent_audit_auth_user ON public.consent_audit_log(auth_user_id);
CREATE INDEX idx_consent_audit_type ON public.consent_audit_log(consent_type);
CREATE INDEX idx_consent_audit_recorded_at ON public.consent_audit_log(recorded_at);

ALTER TABLE public.consent_audit_log ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'consent_audit_log'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.consent_audit_log', policy_record.policyname);
  END LOOP;
END $$;

-- Users may read and append their own audit rows; they may NOT update or delete them.
CREATE POLICY consent_audit_select_own ON public.consent_audit_log
  FOR SELECT USING (auth_user_id = auth.uid());

CREATE POLICY consent_audit_insert_own ON public.consent_audit_log
  FOR INSERT WITH CHECK (auth_user_id = auth.uid());

GRANT SELECT, INSERT ON public.consent_audit_log TO authenticated;

COMMENT ON TABLE public.consent_audit_log IS 'Immutable, append-only audit trail of every consent event (GDPR evidence). Never overwritten.';
COMMENT ON COLUMN public.consent_audit_log.locale IS 'Language in which consent was presented (GDPR Article 12).';
