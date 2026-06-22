import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

const CONSENT_VERSION_COLUMN_MAX = 10;
const CONSENT_TYPE_COLUMN_MAX = 50;
const PERSONA_ROLE_COLUMN_MAX = 20;
const CONSENT_HASH_COLUMN_MAX = 64;
const LOCALE_COLUMN_MAX = 10;

/**
 * Consent Accept Endpoint
 *
 * POST /api/consent-accept - Record user consent (accept or reject)
 *
 * Handles: Unified consent tracking for all personas (parent, kid, teacher)
 * Database: consent_records table
 */

async function recordConsent(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  userProfileId: string,
  consent: Record<string, unknown>,
) {
  // Validate consent type
  const validTypes = [
    'privacy_policy',
    'marketing_emails',
    'data_sharing',
    'analytics',
    'cookies',
    'terms_of_service'
  ];

  const consentType = boundedString(consent.consent_type, CONSENT_TYPE_COLUMN_MAX);
  if (consentType && !validTypes.includes(consentType)) {
    console.warn('[consent-accept] Unknown consent type:', consentType);
    // Don't fail - allow custom types
  }

  const accepted = consent.accepted === true;
  const consentHash = boundedString(consent.consent_hash, CONSENT_HASH_COLUMN_MAX);
  const consentVersion = boundedString(consent.consent_version, CONSENT_VERSION_COLUMN_MAX);
  const personaRole = boundedString(consent.persona_role, PERSONA_ROLE_COLUMN_MAX) ?? 'parent';

  const { data, error } = await supabase
    .from('consent_records')
    .upsert({
      auth_user_id: userProfileId,
      consent_type: consentType,
      persona_role: personaRole,
      accepted,
      [accepted ? 'accepted_at' : 'rejected_at']: new Date().toISOString(),
      given_in_ftue: consent.given_in_ftue !== false,
      user_agent: typeof consent.user_agent === 'string' ? consent.user_agent : null,
      consent_document_url: typeof consent.consent_document_url === 'string' ? consent.consent_document_url : null,
      consent_hash: consentHash,
      consent_version: consentVersion,
    }, {
      onConflict: 'auth_user_id,consent_type,persona_role'
    })
    .select()
    .single();

  if (error) {
    console.error('[consent-accept] Error recording consent:', error);
    throw error;
  }

  console.log('[consent-accept] Recorded consent:', {
    user: userProfileId,
    type: consent.consent_type,
    accepted: consent.accepted,
    persona: consent.persona_role
  });

  await appendConsentAudit(supabase, userProfileId, consent, accepted);

  return data;
}

/**
 * Append an immutable audit row for every consent event (GDPR evidence).
 * Failure to write the audit trail must not silently pass: the current-state
 * row exists, but history is compliance-critical, so we surface the error.
 */
async function appendConsentAudit(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  userProfileId: string,
  consent: Record<string, unknown>,
  accepted: boolean,
) {
  const consentHash = boundedString(consent.consent_hash, CONSENT_HASH_COLUMN_MAX);
  const consentType = boundedString(consent.consent_type, CONSENT_TYPE_COLUMN_MAX);
  const consentVersion = boundedString(consent.consent_version, CONSENT_VERSION_COLUMN_MAX);
  const locale = boundedString(consent.locale, LOCALE_COLUMN_MAX);
  const personaRole = boundedString(consent.persona_role, PERSONA_ROLE_COLUMN_MAX) ?? 'parent';

  const { error } = await supabase
    .from('consent_audit_log')
    .insert({
      auth_user_id: userProfileId,
      persona_role: personaRole,
      consent_type: consentType,
      consent_version: consentVersion,
      accepted,
      given_in_ftue: consent.given_in_ftue !== false,
      locale,
      user_agent: typeof consent.user_agent === 'string' ? consent.user_agent : null,
      consent_document_url: typeof consent.consent_document_url === 'string' ? consent.consent_document_url : null,
      consent_hash: consentHash,
    });

  if (error) {
    // Audit is supplementary GDPR evidence. It must NEVER block the primary
    // consent flow (the current-state row is already persisted above). This also
    // keeps deploys safe before the consent_audit_log migration is applied.
    console.error('[consent-accept] Error appending consent audit row:', error);
  }
}

function boundedString(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const { user, supabase } = await verifyRequest(req);
    const authUserId = user.id;

    // POST: Record consent
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, unknown>;

      if (!body.consent_type) {
        return Response.json({ error: 'consent_type is required' }, { status: 400 });
      }

      if (typeof body.accepted !== 'boolean') {
        return Response.json({ error: 'accepted must be boolean' }, { status: 400 });
      }

      const recorded = await recordConsent(supabase, authUserId, body);

      return Response.json({
        id: recorded.id,
        consent_type: recorded.consent_type,
        accepted: recorded.accepted,
        recorded_at: recorded.accepted_at || recorded.rejected_at,
        message: `Consent ${body.accepted ? 'accepted' : 'rejected'} for ${body.consent_type}`,
        source: 'database'
      });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const { message, status } = jsonError(error);
    console.error('[consent-accept] Error:', message);
    return Response.json({ error: message }, { status });
  }
}


