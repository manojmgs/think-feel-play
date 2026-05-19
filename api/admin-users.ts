import { verifyRequest, jsonError, requireRole } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const uid = url.searchParams.get('uid');
    const { profile, supabase } = await verifyRequest(req);
    requireRole(profile, 'systemAdmin');

    if (uid) {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id,auth_user_id,display_name,email,roles,active_role,org_id,school_id,subscription_status,subscription_plan,created_at,updated_at,deleted_at')
        .eq('id', uid)
        .single();
      if (error || !data) return Response.json({ error: error?.message ?? 'User not found' }, { status: 404 });
      return Response.json(data);
    }

    const q = url.searchParams.get('q') ?? '';
    const limit = Math.min(Number(url.searchParams.get('limit') ?? 50), 200);
    const offset = Number(url.searchParams.get('offset') ?? 0);

    let queryBuilder = supabase
      .from('user_profiles')
      .select('id,display_name,email,roles,active_role,subscription_status,created_at,deleted_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (q) queryBuilder = queryBuilder.or(`display_name.ilike.%${q}%,email.ilike.%${q}%`);

    const { data, error, count } = await queryBuilder;
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ users: data ?? [], limit, offset, total: count ?? 0 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

