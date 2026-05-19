import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

/**
 * Consent Accept Endpoint
 *
 * POST /api/consent-accept - Record user consent (accept or reject)
 *
 * Handles: Unified consent tracking for all personas (parent, kid, teacher)
 * Database: consent_records table
 */

async function recordConsent(supabase: any, userProfileId: string, consent: Record<string, any>) {
  // Validate consent type
  const validTypes = [
    'privacy_policy',
    'marketing_emails',
    'data_sharing',
    'analytics',
    'cookies',
    'terms_of_service'
  ];

  if (consent.consent_type && !validTypes.includes(consent.consent_type)) {
    console.warn('[consent-accept] Unknown consent type:', consent.consent_type);
    // Don't fail - allow custom types
  }

  const { data, error } = await supabase
    .from('consent_records')
    .upsert({
      auth_user_id: userProfileId,
      consent_type: consent.consent_type,
      persona_role: consent.persona_role || null,
      accepted: consent.accepted,
      [consent.accepted ? 'accepted_at' : 'rejected_at']: new Date().toISOString(),
      given_in_ftue: consent.given_in_ftue || true,
      user_agent: consent.user_agent,
      ip_address: consent.ip_address,
      consent_document_url: consent.consent_document_url,
      consent_hash: consent.consent_hash,
      consent_version: consent.consent_version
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

  return data;
}

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // POST: Record consent
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, any>;

      if (!body.consent_type) {
        return jsonError('consent_type is required', 400);
      }

      if (typeof body.accepted !== 'boolean') {
        return jsonError('accepted must be boolean', 400);
      }

      const recorded = await recordConsent(supabase, userProfileId, body);

      return Response.json({
        id: recorded.id,
        consent_type: recorded.consent_type,
        accepted: recorded.accepted,
        recorded_at: recorded.accepted_at || recorded.rejected_at,
        message: `Consent ${body.accepted ? 'accepted' : 'rejected'} for ${body.consent_type}`,
        source: 'database'
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[consent-accept] Error:', message);
    return jsonError(message, status);
  }
}

