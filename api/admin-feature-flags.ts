import { verifyRequest, jsonError, requireRole } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    const url = new URL(req.url);
    const { profile, supabase } = await verifyRequest(req);
    requireRole(profile, 'systemAdmin');

    if (req.method === 'GET') {
      const { data, error } = await supabase.from('feature_flags').select('key,enabled,description,updated_at').order('key');
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ flags: data ?? [] });
    }

    if (req.method === 'PATCH') {
      const body = (await req.json()) as { key?: string; enabled?: boolean };
      if (!body.key) return Response.json({ error: 'key is required' }, { status: 400 });
      if (typeof body.enabled !== 'boolean') return Response.json({ error: 'enabled must be a boolean' }, { status: 400 });

      const { data: current, error: currentError } = await supabase
        .from('feature_flags')
        .select('enabled')
        .eq('key', body.key)
        .single();
      if (currentError && currentError.code !== 'PGRST116') return Response.json({ error: currentError.message }, { status: 400 });

      const { error } = await supabase
        .from('feature_flags')
        .upsert({
          key: body.key,
          enabled: body.enabled,
          updated_at: new Date().toISOString(),
          updated_by: profile.id,
        });
      if (error) return Response.json({ error: error.message }, { status: 400 });

      const { error: auditError } = await supabase.from('audit_logs').insert({
        actor_id: profile.id,
        action: 'FEATURE_FLAG_UPDATE',
        target_type: 'feature_flag',
        target_id: body.key,
        payload: { key: body.key, enabled: body.enabled, previous: current?.enabled ?? null },
      });
      if (auditError) return Response.json({ error: auditError.message }, { status: 400 });

      return Response.json({ success: true, flag: body.key, enabled: body.enabled, previous: current?.enabled ?? false });
    }

    return Response.json({ error: 'Method Not Allowed' }, { status: 405 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

