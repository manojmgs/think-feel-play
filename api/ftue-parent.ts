import { verifyRequest } from './_lib/auth';
// createSupabaseAdminClient not needed â€” verifyRequest provides supabase client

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

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    // FIX: Use user.id (auth UUID) directly â€” profile may not exist yet during FTUE.
    // ftue_state.auth_user_id references auth.users(id), NOT user_profiles.id.
    const { user, supabase } = await verifyRequest(req);

    // auth user is always present after verifyRequest â€” no profile guard needed here.
    const userProfileId = user.id;

    // GET: Load parent FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-parent] Loading FTUE state for parent:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        // Return 404 so FTUECloudSync._loadFromCloud correctly returns null
        // (triggering localStorage fallback or fresh-start logic).
        return new Response(
          JSON.stringify({ state: null, message: 'No existing parent FTUE state', source: 'database' }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return Response.json({ state, message: 'Loaded parent FTUE state', source: 'database' });
    }

    // POST: Save parent FTUE state
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, unknown>;

      console.log('[ftue-parent] Saving FTUE state for parent:', userProfileId, {
        has_email: !!(body as Record<string, unknown>).parent_email,
        has_name: !!(body as Record<string, unknown>).parent_name,
        language: (body as Record<string, unknown>).language,
        pin_set: (body as Record<string, unknown>).parent_pin_set,
      });

      // Relax validation: accept any state with at least one recognised field.
      const b = body as Record<string, unknown>;
      const hasAnyField = b.language || b.parent_email || b.parent_name ||
        b.currentStep || b.role || b.consentSettings;
      if (!hasAnyField) {
        return Response.json({ error: 'Empty FTUE state payload' }, { status: 400 });
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body as Record<string, unknown>);

      return Response.json({
        id: (savedState as Record<string, unknown>).id,
        state: savedState,
        message: 'Parent FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = typeof (error as { status?: number }).status === 'number'
      ? (error as { status: number }).status
      : 500;
    console.error('[ftue-parent] Error:', message);
    return Response.json({ error: message }, { status });
  }
}

