import * as bcrypt from 'bcryptjs';
import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient, getSupabaseServerConfig } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

const PIN_ATTEMPT_WINDOW_MINUTES = 15;
const PIN_ATTEMPT_LIMIT = 20;
const RECOVERY_SESSION_TTL_MINUTES = 15;
const PIN_PEPPER = process.env.PARENT_PIN_PEPPER;

const STATIC_SECURITY_QUESTIONS = [
  { id: 1, question: 'What city were you born in?' },
  { id: 2, question: 'What was the name of your first pet?' },
  { id: 3, question: 'What is your favorite childhood nickname?' },
  { id: 4, question: 'What was the model of your first car?' },
  { id: 5, question: 'What street did you grow up on?' },
];

function requirePepper(): string {
  if (!PIN_PEPPER) throw Object.assign(new Error('PIN configuration is missing'), { status: 500 });
  return PIN_PEPPER;
}

async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin + requirePepper(), 12);
}

async function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pin + requirePepper(), hash);
}

async function getAuthedContext(req: Request) {
  const { user, profile, supabase } = await verifyRequest(req);
  if (!profile?.id) throw Object.assign(new Error('Profile not found'), { status: 404 });
  return { user, profile, supabase };
}

async function getPinRow(supabase: any, userProfileId: string) {
  const { data, error } = await supabase
    .from('parent_pins')
    .select('id, user_profile_id, pin_kdf, security_question_id, security_question_hash, created_at, updated_at')
    .eq('user_profile_id', userProfileId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

async function insertPinAttempt(supabase: any, userProfileId: string) {
  await supabase.from('pin_verify_attempts').insert({ user_profile_id: userProfileId, attempt_at: new Date().toISOString() });
}

async function countRecentAttempts(supabase: any, userProfileId: string): Promise<number> {
  const since = new Date(Date.now() - PIN_ATTEMPT_WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from('pin_verify_attempts')
    .select('user_profile_id', { count: 'exact', head: true })
    .eq('user_profile_id', userProfileId)
    .gt('attempt_at', since);
  if (error) throw error;
  return count ?? 0;
}

function parseRoute(req: Request): string {
  return new URL(req.url).searchParams.get('route') ?? '';
}

function parseQuestionPayload(body: Record<string, unknown>): { questionId: number; answer: string | null; clear: boolean } {
  if (body.clear === true) return { questionId: 0, answer: null, clear: true };

  const directQuestionId = Number(body.securityQuestionId ?? body.questionId ?? body.id ?? 1);
  const answer = typeof body.answer === 'string'
    ? body.answer
    : Array.isArray(body.questions) && body.questions.length > 0
      ? String((body.questions[0] as Record<string, unknown>).answer ?? '')
      : null;

  return {
    questionId: Number.isFinite(directQuestionId) && directQuestionId > 0 ? directQuestionId : 1,
    answer: answer?.trim() || null,
    clear: false,
  };
}

function recoveryExpiry(): string {
  return new Date(Date.now() + RECOVERY_SESSION_TTL_MINUTES * 60 * 1000).toISOString();
}

export default async function handler(req: Request) {
  try {
    // createSupabaseAdminClient is called here to confirm env is ready.
    // If SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY are missing, this throws 503.
    // Add those vars to .env.local (local dev) or Vercel dashboard (production).
    const supabase = createSupabaseAdminClient();
    const route = parseRoute(req);
    const url = new URL(req.url);

    if (req.method === 'GET' && route === 'security-questions') {
      return Response.json({ questions: STATIC_SECURITY_QUESTIONS });
    }

    // ─── Public: check if email is registered in Supabase auth without triggering any email ───
    // Used by FTUE to detect returning users and redirect them to /login instead of sending OTP.
    if (req.method === 'GET' && route === 'email-exists') {
      const emailParam = url.searchParams.get('email') ?? '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailParam || !emailRegex.test(emailParam)) {
        return Response.json({ error: 'Valid email required' }, { status: 400 });
      }
      try {
        const config = getSupabaseServerConfig();
        // Query Supabase admin REST API — no email is sent, no side effects.
        const res = await fetch(
          `${config.url}/auth/v1/admin/users?email=${encodeURIComponent(emailParam)}&page=1&per_page=1`,
          { headers: { apikey: config.serviceRoleKey, Authorization: `Bearer ${config.serviceRoleKey}` } },
        );
        if (!res.ok) throw new Error(`Supabase admin API error: ${res.status}`);
        const json = await res.json() as { users?: { email?: string }[] };
        const exists = Array.isArray(json.users)
          ? json.users.some(u => u.email?.toLowerCase() === emailParam.toLowerCase())
          : false;
        return Response.json({ exists });
      } catch (err) {
        console.error('[parent-pin] email-exists check failed', err);
        // Fail open: return false so genuine new users are never blocked.
        return Response.json({ exists: false });
      }
    }

    // Auth is required for all routes EXCEPT the public ones above.
    const isPublicQuestionsRead = req.method === 'GET' && route === 'security-questions';
    const isPublicEmailExists = req.method === 'GET' && route === 'email-exists';
    const needsAuth = !isPublicQuestionsRead && !isPublicEmailExists;
    const context = needsAuth ? await getAuthedContext(req) : null;
    const userProfileId = context?.profile?.id ?? null;

    if (req.method === 'GET' && route === 'status') {
      // Graceful degradation: if auth verification fails (e.g. missing env vars in local dev),
      // return isPinSet: false rather than crashing with 500/503.
      // This prevents the parent PIN UI from blocking the user in dev environments
      // that haven't yet set SUPABASE_SERVICE_ROLE_KEY in .env.local.
      let resolvedProfileId: string | null = null;
      try {
        const ctx = await getAuthedContext(req);
        resolvedProfileId = ctx.profile?.id ?? null;
      } catch (authErr) {
        const status = (authErr as { status?: number }).status ?? 500;
        if (status === 401 || status === 404) {
          return Response.json({ isPinSet: false, pinSetAt: null, message: 'Unauthorized' }, { status });
        }
        // 503 (missing env) or other server error — return safe default
        console.error('[parent-pin] status: env/auth error, returning isPinSet: false', authErr);
        return Response.json({ isPinSet: false, pinSetAt: null, message: 'Service unavailable — check server env vars' }, { status });
      }
      const row = resolvedProfileId ? await getPinRow(supabase, resolvedProfileId) : null;
      return Response.json({
        isPinSet: Boolean(row?.pin_kdf),
        pinSetAt: row?.updated_at ?? row?.created_at ?? null,
        message: row?.pin_kdf ? 'PIN is set' : 'PIN is not set',
      });
    }

    if (req.method === 'POST' && route === 'set') {
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
      if (!/^\d{4}$/.test(pin)) return Response.json({ error: 'PIN must be 4 digits' }, { status: 400 });
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });

      const pinHash = await hashPin(pin);
      const { error } = await supabase.from('parent_pins').upsert({
        user_profile_id: userProfileId,
        pin_kdf: pinHash,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_profile_id' });
      if (error) return Response.json({ error: error.message }, { status: 400 });

      return Response.json({ success: true, message: 'Parent PIN set successfully' });
    }

    if (req.method === 'POST' && route === 'verify') {
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
      if (!/^\d{4}$/.test(pin)) return Response.json({ error: 'PIN must be 4 digits' }, { status: 400 });
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });

      const recentCount = await countRecentAttempts(supabase, userProfileId);
      if (recentCount >= PIN_ATTEMPT_LIMIT) {
        await insertPinAttempt(supabase, userProfileId);
        return Response.json({ error: 'Too many PIN attempts. Please try again later.' }, { status: 429 });
      }

      const row = await getPinRow(supabase, userProfileId);
      const isValid = row?.pin_kdf ? await verifyPin(pin, row.pin_kdf) : false;
      await insertPinAttempt(supabase, userProfileId);

      if (!isValid) return Response.json({ success: false, message: 'Incorrect PIN' }, { status: 401 });
      return Response.json({ success: true, message: 'PIN verified successfully' });
    }

    if (req.method === 'GET' && route === 'security-questions/status') {
      const row = userProfileId ? await getPinRow(supabase, userProfileId) : null;
      return Response.json({ isSet: Boolean(row?.security_question_id && row.security_question_hash), count: row?.security_question_id ? 1 : 0 });
    }

    if (req.method === 'POST' && route === 'security-questions') {
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });

      const parsed = parseQuestionPayload(body);
      if (parsed.clear) {
        const { error } = await supabase.from('parent_pins').update({
          security_question_id: null,
          security_question_hash: null,
          updated_at: new Date().toISOString(),
        }).eq('user_profile_id', userProfileId);
        if (error) return Response.json({ error: error.message }, { status: 400 });
        return Response.json({ success: true });
      }

      if (!parsed.answer) return Response.json({ error: 'Security answer is required' }, { status: 400 });

      const answerHash = await bcrypt.hash(parsed.answer + requirePepper(), 12);
      const { error } = await supabase.from('parent_pins').upsert({
        user_profile_id: userProfileId,
        security_question_id: parsed.questionId,
        security_question_hash: answerHash,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_profile_id' });
      if (error) return Response.json({ error: error.message }, { status: 400 });

      return Response.json({ success: true, count: 1, questionId: parsed.questionId });
    }

    if (req.method === 'DELETE' && route === 'security-questions') {
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });
      const { error } = await supabase.from('parent_pins').update({
        security_question_id: null,
        security_question_hash: null,
        updated_at: new Date().toISOString(),
      }).eq('user_profile_id', userProfileId);
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ success: true });
    }

    if (req.method === 'POST' && route === 'recovery/initiate') {
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      const method = body.method === 'email_link' ? 'email_link' : 'security_qa';
      const sessionId = crypto.randomUUID();
      const { error } = await supabase.from('pin_recovery_sessions').insert({
        id: sessionId,
        user_profile_id: userProfileId,
        method,
        expires_at: recoveryExpiry(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ ok: true, sessionId, expiresAtIso: recoveryExpiry() });
    }

    if (req.method === 'GET' && route === 'recovery/questions') {
      const sessionId = url.searchParams.get('sessionId');
      if (!sessionId) return Response.json({ error: 'sessionId is required' }, { status: 400 });
      const row = userProfileId ? await getPinRow(supabase, userProfileId) : null;
      return Response.json({
        questions: row?.security_question_id
          ? STATIC_SECURITY_QUESTIONS.filter((q) => q.id === row.security_question_id)
          : [STATIC_SECURITY_QUESTIONS[0]],
      });
    }

    if (req.method === 'POST' && route === 'recovery/verify') {
      const sessionId = url.searchParams.get('sessionId');
      if (!sessionId) return Response.json({ error: 'sessionId is required' }, { status: 400 });
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      const answers = Array.isArray(body.answers) ? body.answers as Array<{ id: number; answer: string }> : [];
      const answer = String(answers[0]?.answer ?? '').trim();
      if (!answer) return Response.json({ error: 'Security answer is required' }, { status: 400 });

      const pinRow = await getPinRow(supabase, userProfileId);
      if (!pinRow?.security_question_hash) return Response.json({ error: 'Security questions are not set' }, { status: 400 });

      const isCorrect = await bcrypt.compare(answer + requirePepper(), pinRow.security_question_hash);
      if (!isCorrect) return Response.json({ ok: false, requiredCorrect: 1, correctCount: 0 }, { status: 401 });

      const proofToken = crypto.randomUUID();
      const proofHash = await bcrypt.hash(proofToken + requirePepper(), 12);
      const { error } = await supabase.from('pin_recovery_sessions').update({
        proof_token_hash: proofHash,
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', sessionId).eq('user_profile_id', userProfileId);
      if (error) return Response.json({ error: error.message }, { status: 400 });

      return Response.json({ ok: true, proofToken, proofExpiresAtIso: recoveryExpiry(), requiredCorrect: 1, correctCount: 1 });
    }

    if (req.method === 'POST' && route === 'recovery/reset') {
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      const newPin = typeof body.newPin === 'string' ? body.newPin.trim() : '';
      const proof = body.recoveryProof as { sessionId?: number; proofToken?: string } | undefined;
      const sessionId = proof?.sessionId ? String(proof.sessionId) : null;
      const proofToken = proof?.proofToken?.trim() || '';
      if (!/^\d{4}$/.test(newPin)) return Response.json({ error: 'PIN must be 4 digits' }, { status: 400 });
      if (!sessionId || !proofToken) return Response.json({ error: 'Recovery proof required' }, { status: 400 });
      if (!userProfileId) return Response.json({ error: 'Profile not found' }, { status: 404 });

      const { data: session, error: sessionError } = await supabase
        .from('pin_recovery_sessions')
        .select('id, proof_token_hash, expires_at, consumed_at')
        .eq('id', sessionId)
        .eq('user_profile_id', userProfileId)
        .maybeSingle();
      if (sessionError) return Response.json({ error: sessionError.message }, { status: 400 });
      if (!session || session.consumed_at || new Date(session.expires_at).getTime() < Date.now()) {
        return Response.json({ error: 'Recovery session expired' }, { status: 400 });
      }

      const proofOk = session.proof_token_hash ? await bcrypt.compare(proofToken + requirePepper(), session.proof_token_hash) : false;
      if (!proofOk) return Response.json({ error: 'Invalid recovery proof' }, { status: 401 });

      const pinHash = await hashPin(newPin);
      const { error: pinError } = await supabase.from('parent_pins').upsert({
        user_profile_id: userProfileId,
        pin_kdf: pinHash,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_profile_id' });
      if (pinError) return Response.json({ error: pinError.message }, { status: 400 });

      const { error: consumeError } = await supabase.from('pin_recovery_sessions').update({
        consumed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('id', sessionId);
      if (consumeError) return Response.json({ error: consumeError.message }, { status: 400 });

      return Response.json({ success: true, message: 'Parent PIN reset successfully' });
    }

    if (req.method === 'GET' && route === 'recovery/sessions') {
      if (!userProfileId) return Response.json({ sessions: [] });
      const { data, error } = await supabase
        .from('pin_recovery_sessions')
        .select('id, method, expires_at, verified_at, consumed_at, created_at')
        .eq('user_profile_id', userProfileId)
        .is('consumed_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ sessions: data ?? [] });
    }

    return Response.json({ error: 'Not Found' }, { status: 404 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

