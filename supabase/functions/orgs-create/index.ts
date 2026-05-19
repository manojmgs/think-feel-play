// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

function hasRole(roles: string[] | null | undefined, ...allowed: string[]): boolean {
  const list = Array.isArray(roles) ? roles : [];
  return allowed.some((role) => list.includes(role));
}

serve(async (req) => {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id, roles, active_role')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError) return Response.json({ error: profileError.message }, { status: 400 });
    if (!profile?.id) return Response.json({ error: 'Profile not found' }, { status: 404 });
    if (!hasRole(profile.roles, 'orgAdmin', 'systemAdmin')) {
      return Response.json({ error: 'OrgAdmin role required' }, { status: 403 });
    }

    const body = await req.json() as { name?: string; countryCode?: string };
    if (!body.name?.trim()) return Response.json({ error: 'Organisation name is required' }, { status: 400 });

    const { data: existing, error: existingError } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', profile.id)
      .single();

    if (existingError) return Response.json({ error: existingError.message }, { status: 400 });
    if (existing?.org_id) {
      const { data: org, error: orgError } = await supabase
        .from('organisations')
        .select('id,name')
        .eq('id', existing.org_id)
        .maybeSingle();

      if (orgError) return Response.json({ error: orgError.message }, { status: 400 });
      if (org) return Response.json({ id: org.id, name: org.name });
    }

    const orgId = crypto.randomUUID();
    const slug = body.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const { error: orgInsertError } = await supabase.from('organisations').insert({
      id: orgId,
      name: body.name.trim(),
      slug: `${slug}-${orgId.slice(0, 8)}`,
      plan: 'org',
      country_code: body.countryCode ?? null,
      is_active: true,
    });
    if (orgInsertError) return Response.json({ error: orgInsertError.message }, { status: 400 });

    const nextRoles = Array.from(new Set([...(profile.roles ?? []), 'orgAdmin']));
    const { error: profileUpdateError } = await supabase.from('user_profiles').update({
      org_id: orgId,
      roles: nextRoles,
      active_role: 'orgAdmin',
    }).eq('id', profile.id);
    if (profileUpdateError) return Response.json({ error: profileUpdateError.message }, { status: 400 });

    const { error: adminLinkError } = await supabase.from('organisations').update({ admin_profile_id: profile.id }).eq('id', orgId);
    if (adminLinkError) return Response.json({ error: adminLinkError.message }, { status: 400 });

    return Response.json({ id: orgId, name: body.name.trim() }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

