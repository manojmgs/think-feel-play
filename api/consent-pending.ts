import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

/**
 * Consent Pending Endpoint
 *
 * GET /api/consent-pending - Get all pending consents for current user
 *
 * Returns: List of consent items that haven't been accepted/rejected yet
 * Database: consent_records table
 */

async function getPendingConsents(supabase: any, userProfileId: string) {
  // Get all consents for this user
  const { data, error } = await supabase
    .from('consent_records')
    .select('*')
    .eq('auth_user_id', userProfileId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[consent-pending] Error fetching consents:', error);
    throw error;
  }

  // Filter: return only those without acceptance/rejection
  // OR return all consents (uncomment below for different behavior)
  //
  // Option 1: Only consents without decision
  // const pending = (data || []).filter(c => !c.accepted_at && !c.rejected_at);
  //
  // Option 2: All consents (recommended for compliance)
  const allConsents = data || [];

  console.log('[consent-pending] Fetched', allConsents.length, 'consent records for user');

  return allConsents;
}

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // GET: Load pending consents
    if (req.method === 'GET') {
      console.log('[consent-pending] Loading consents for user:', userProfileId);

      const consents = await getPendingConsents(supabase, userProfileId);

      return Response.json({
        consents: consents.map(c => ({
          id: c.id,
          consent_type: c.consent_type,
          persona_role: c.persona_role,
          accepted: c.accepted,
          accepted_at: c.accepted_at,
          rejected_at: c.rejected_at,
          given_in_ftue: c.given_in_ftue,
          consent_version: c.consent_version,
          created_at: c.created_at
        })),
        count: consents.length,
        message: 'Fetched consent records',
        source: 'database'
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[consent-pending] Error:', message);
    return jsonError(message, status);
  }
}

