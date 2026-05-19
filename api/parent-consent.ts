import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

const CONSENT_TTL_HOURS = 48;

function normalizeEmail(email?: string | null): string | null {
  return email?.trim().toLowerCase() || null;
}

function consentExpiry(): string {
  return new Date(Date.now() + CONSENT_TTL_HOURS * 60 * 60 * 1000).toISOString();
}

async function upsertPendingConsent(supabase: any, email: string, consentData: Record<string, unknown>) {
  const expiresAt = consentExpiry();
  const { data: existing, error: existingError } = await supabase
    .from('pending_consents')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existingError) throw existingError;

  const payload = {
    email,
    consent_data: consentData,
    expires_at: expiresAt,
  };

  if (existing?.id) {
    const { error } = await supabase
      .from('pending_consents')
      .update(payload)
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('pending_consents').insert(payload);
    if (error) throw error;
  }

  return expiresAt;
}

export default async function handler(req: Request) {
  try {
    const supabase = createSupabaseAdminClient();
    const url = new URL(req.url);
    const route = url.searchParams.get('route');

    if (req.method === 'GET') {
      if (route === 'check') {
        const email = normalizeEmail(url.searchParams.get('email'));
        if (!email) return Response.json({ exists: false });

        const { data, error } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('email', email)
          .limit(1)
          .maybeSingle();

        if (error) return Response.json({ error: error.message }, { status: 400 });
        return Response.json({ exists: Boolean(data?.id) });
      }

      const email = normalizeEmail(url.searchParams.get('email'));
      if (!email) return Response.json({ exists: false, linked: false, linkedUserId: null, expiresAt: null });

      const { data, error } = await supabase
        .from('pending_consents')
        .select('id, linked_user_id, expires_at')
        .eq('email', email)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) return Response.json({ error: error.message }, { status: 400 });

      return Response.json({
        exists: Boolean(data?.id),
        linked: Boolean(data?.linked_user_id),
        linkedUserId: data?.linked_user_id ?? null,
        expiresAt: data?.expires_at ?? null,
      });
    }

    if (req.method !== 'POST') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const email = normalizeEmail((body.email as string | undefined) ?? null);
    if (!email) return Response.json({ error: 'Email is required' }, { status: 400 });

    if (body.consent && typeof body.consent === 'object') {
      const expiresAt = await upsertPendingConsent(supabase, email, {
        ...body,
        email,
      });
      return Response.json({ success: true, expiresAt });
    }

    const { user, profile } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not found' }, { status: 404 });
    const linkedUserId = profile.id;
    if (!user.email && !email) return Response.json({ error: 'Email is required' }, { status: 400 });

    const { data: pending, error: pendingError } = await supabase
      .from('pending_consents')
      .select('id')
      .eq('email', normalizeEmail(user.email) ?? email)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (pendingError) return Response.json({ error: pendingError.message }, { status: 400 });
    if (!pending?.id) {
      return Response.json({ success: true, linked: false, linkedUserId: null });
    }

    // TODO: If FTUE can write consent directly after auth, this link-pending endpoint may be eliminatable.
    const { error: updateError } = await supabase
      .from('pending_consents')
      .update({ linked_user_id: linkedUserId })
      .eq('id', pending.id);

    if (updateError) return Response.json({ error: updateError.message }, { status: 400 });

    return Response.json({ success: true, linked: true, linkedUserId });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

