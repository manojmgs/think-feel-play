import { createSupabaseAdminClient } from './supabaseAdmin';

export type VerifiedRequestContext = {
  user: { id: string; email?: string | null };
  profile: { id: string; roles: string[] | null; active_role: string | null; subscription_status: string | null } | null;
  supabase: ReturnType<typeof createSupabaseAdminClient>;
};

export async function verifyRequest(req: Request): Promise<VerifiedRequestContext> {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) throw Object.assign(new Error('Unauthorized'), { status: 401 });

  const supabase = createSupabaseAdminClient();

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw Object.assign(new Error('Unauthorized'), { status: 401 });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, roles, active_role, subscription_status')
    .eq('auth_user_id', user.id)
    .single();

  return { user, profile: profile ?? null, supabase };
}

export function hasRole(profile: VerifiedRequestContext['profile'], ...roles: string[]): boolean {
  if (!profile) return false;
  const active = profile.active_role ? [profile.active_role] : [];
  const stored = Array.isArray(profile.roles) ? profile.roles : [];
  return roles.some((role) => active.includes(role) || stored.includes(role));
}

export function requireRole(profile: VerifiedRequestContext['profile'], ...roles: string[]): void {
  if (!hasRole(profile, ...roles)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
}

export function jsonError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    return { message: error.message, status: typeof (error as { status?: number }).status === 'number' ? (error as { status?: number }).status! : 500 };
  }
  // Supabase/PostgREST surface errors as plain objects ({ message, code, ... }),
  // not Error instances. Without this branch they collapse into an opaque
  // "Internal Server Error", hiding the real cause (e.g. PGRST205 missing table).
  if (error && typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string') {
    const pgError = error as { message: string; code?: string; status?: number };
    const message = pgError.code ? `${pgError.code}: ${pgError.message}` : pgError.message;
    return { message, status: typeof pgError.status === 'number' ? pgError.status : 500 };
  }
  return { message: 'Internal Server Error', status: 500 };
}

