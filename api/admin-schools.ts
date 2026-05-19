import { verifyRequest, jsonError, requireRole } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const { profile, supabase } = await verifyRequest(req);
    requireRole(profile, 'systemAdmin');

    const q = url.searchParams.get('q') ?? '';
    const limit = Math.min(Number(url.searchParams.get('limit') ?? 50), 200);
    const offset = Number(url.searchParams.get('offset') ?? 0);

    let queryBuilder = supabase
      .from('schools')
      .select('id,name,org_id,plan,student_count,teacher_count,is_active,created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (q) queryBuilder = queryBuilder.ilike('name', `%${q}%`);

    const { data, error, count } = await queryBuilder;
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ schools: data ?? [], limit, offset, total: count ?? 0 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

