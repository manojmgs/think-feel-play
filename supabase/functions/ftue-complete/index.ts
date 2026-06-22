// @ts-nocheck
/// <reference path="../edge-shims.d.ts" />
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';


function getAgeBand(age: number): string {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

serve(async (req) => {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json() as {
      role?: string;
      parentName?: string;
      childProfile?: { name: string; avatar?: string; age: number; dob?: string; language?: string };
      language?: string;
    };

    if (!body.role || !['parent', 'teacher', 'kid'].includes(body.role)) {
      return Response.json({ error: 'Valid role is required (parent, teacher, or kid)' }, { status: 400 });
    }
    if (!body.parentName?.trim()) return Response.json({ error: 'Name is required' }, { status: 400 });

    const dbRole = body.role === 'kid' ? 'parent' : body.role;
    const childProfile = body.childProfile
      ? {
        name: body.childProfile.name,
        avatar: body.childProfile.avatar ?? null,
        age: body.childProfile.age,
        dob: body.childProfile.dob ?? null,
        dateOfBirth: body.childProfile.dob ?? null,
        language: body.childProfile.language ?? body.language ?? 'en',
        ageBand: getAgeBand(body.childProfile.age),
      }
      : null;

    const { data, error } = await supabase.rpc('ftue_complete_atomic', {
      p_auth_user_id: user.id,
      p_display_name: body.parentName.trim(),
      p_child_data: {
        role: dbRole,
        language: body.language ?? 'en',
        email: user.email ?? null,
        childProfile,
      },
    });

    if (error) return Response.json({ error: error.message }, { status: 400 });

    const result = Array.isArray(data) ? data[0] : data;
    const userProfileId = result?.user_profile_id ?? result?.userId ?? result?.user_profile_id;
    const childProfileId = result?.child_profile_id ?? result?.childId ?? null;

    return Response.json({
      success: true,
      user: { id: userProfileId, displayName: body.parentName.trim(), role: dbRole, email: user.email },
      profile: childProfileId ? { id: childProfileId } : null,
      message: 'FTUE completed successfully',
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

