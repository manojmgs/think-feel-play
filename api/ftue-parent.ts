import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

/**
 * Parent FTUE Endpoint
 *
 * GET /api/ftue-parent - Load parent FTUE state
 * POST /api/ftue-parent - Save parent FTUE state
 *
 * Handles: parent_email, parent_name, parent_pin_set, consent_version, language, age_group
 * Database: ftue_state table, role='parent'
 */

async function getFTUEState(supabase: any, userProfileId: string) {
  const { data, error } = await supabase
    .from('ftue_state')
    .select('*')
    .eq('auth_user_id', userProfileId)
    .eq('role', 'parent')
    .maybeSingle();

  if (error) {
    console.error('[ftue-parent] Error fetching FTUE state:', error);
    throw error;
  }

  return data ?? null;
}

async function saveFTUEState(supabase: any, userProfileId: string, state: Record<string, any>) {
  // Upsert: insert if not exists, update if exists
  const { data, error } = await supabase
    .from('ftue_state')
    .upsert({
      auth_user_id: userProfileId,
      role: 'parent',
      ...state,
      updated_at: new Date().toISOString(),
      sync_status: 'synced'
    }, {
      onConflict: 'auth_user_id,role'
    })
    .select()
    .single();

  if (error) {
    console.error('[ftue-parent] Error saving FTUE state:', error);
    throw error;
  }

  console.log('[ftue-parent] Saved parent FTUE state for user:', userProfileId);
  return data;
}

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // GET: Load parent FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-parent] Loading FTUE state for parent:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        return Response.json({
          state: null,
          message: 'No existing parent FTUE state',
          source: 'database'
        });
      }

      return Response.json({
        state,
        message: 'Loaded parent FTUE state',
        source: 'database'
      });
    }

    // POST: Save parent FTUE state
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, any>;

      console.log('[ftue-parent] Saving FTUE state for parent:', userProfileId, {
        has_email: !!body.parent_email,
        has_name: !!body.parent_name,
        language: body.language,
        pin_set: body.parent_pin_set
      });

      // Validate required fields
      if (!body.parent_email && !body.parent_name && !body.language) {
        return jsonError('At least one field (parent_email, parent_name, or language) is required', 400);
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body);

      return Response.json({
        id: savedState.id,
        state: savedState,
        message: 'Parent FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-parent] Error:', message);
    return jsonError(message, status);
  }
}

