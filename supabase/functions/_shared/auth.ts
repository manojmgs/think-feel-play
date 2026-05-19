// @ts-nocheck
// @ts-ignore - Deno runtime import
import type { User } from 'https://esm.sh/@supabase/supabase-js@2';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from './supabaseAdmin.ts';

export type VerifiedContext = {
  user: User;
  profile: { id: string; roles: string[] | null; active_role: string | null } | null;
  supabase: any;
};

export async function verifyRequest(req: Request): Promise<VerifiedContext> {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) throw Object.assign(new Error('Unauthorized'), { status: 401 });

  const supabase = createSupabaseAdminClient();

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw Object.assign(new Error('Unauthorized'), { status: 401 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, roles, active_role')
    .eq('auth_user_id', user.id)
    .single();

  return { user, profile: profile ?? null, supabase };
}

export function hasRole(profile: VerifiedContext['profile'], ...roles: string[]): boolean {
  if (!profile) return false;
  const activeRoles = profile.active_role ? [profile.active_role] : [];
  const storedRoles = Array.isArray(profile.roles) ? profile.roles : [];
  return roles.some((role) => activeRoles.includes(role) || storedRoles.includes(role));
}

export function requireRole(profile: VerifiedContext['profile'], ...roles: string[]): void {
  if (!hasRole(profile, ...roles)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
}

export function jsonError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    return { message: error.message, status: typeof (error as { status?: number }).status === 'number' ? (error as { status?: number }).status! : 500 };
  }
  return { message: 'Internal Server Error', status: 500 };
}

