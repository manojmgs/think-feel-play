// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

function generateInviteCode(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
}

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
    if (!hasRole(profile.roles, 'schoolAdmin', 'orgAdmin', 'systemAdmin')) {
      return Response.json({ error: 'SchoolAdmin role required' }, { status: 403 });
    }

    const body = await req.json() as { name?: string; countryCode?: string; inviteCode?: string };
    if (!body.name?.trim()) return Response.json({ error: 'School name is required' }, { status: 400 });

    const { data: existingProfile, error: existingProfileError } = await supabase
      .from('user_profiles')
      .select('school_id')
      .eq('id', profile.id)
      .single();

    if (existingProfileError) return Response.json({ error: existingProfileError.message }, { status: 400 });
    if (existingProfile?.school_id) {
      const { data: existingSchool, error: schoolError } = await supabase
        .from('schools')
        .select('id,name,invite_code')
        .eq('id', existingProfile.school_id)
        .maybeSingle();

      if (schoolError) return Response.json({ error: schoolError.message }, { status: 400 });
      if (existingSchool) return Response.json({ id: existingSchool.id, name: existingSchool.name, inviteCode: existingSchool.invite_code });
    }

    const schoolId = crypto.randomUUID();
    const inviteCode = body.inviteCode ?? generateInviteCode();

    const { error: schoolInsertError } = await supabase.from('schools').insert({
      id: schoolId,
      name: body.name.trim(),
      country_code: body.countryCode ?? null,
      invite_code: inviteCode,
      staff_parent_benefit_enabled: false,
      is_active: true,
    });
    if (schoolInsertError) return Response.json({ error: schoolInsertError.message }, { status: 400 });

    const nextRoles = Array.from(new Set([...(profile.roles ?? []), 'schoolAdmin']));
    const { error: profileUpdateError } = await supabase.from('user_profiles').update({
      school_id: schoolId,
      roles: nextRoles,
      active_role: 'schoolAdmin',
    }).eq('id', profile.id);
    if (profileUpdateError) return Response.json({ error: profileUpdateError.message }, { status: 400 });

    const { error: membershipError } = await supabase.from('school_memberships').insert({
      school_id: schoolId,
      teacher_profile_id: profile.id,
      status: 'active',
    });
    if (membershipError) return Response.json({ error: membershipError.message }, { status: 400 });

    return Response.json({ id: schoolId, name: body.name.trim(), inviteCode }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

