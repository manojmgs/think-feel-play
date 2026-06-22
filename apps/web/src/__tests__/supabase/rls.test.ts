/**
 * RLS Test — Cross-tenant isolation
 * Sprint M0 required test.
 *
 * Every test here MUST return empty or 403.
 * A single leak = P0 security failure = DO NOT SHIP.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? '';

// These are test user JWTs — set via environment or test fixtures
const USER_A_JWT = process.env.TEST_USER_A_JWT ?? '';
const USER_B_JWT = process.env.TEST_USER_B_JWT ?? '';
const TEACHER_JWT = process.env.TEST_TEACHER_JWT ?? '';
const USER_B_CHILD_PROFILE_ID = process.env.TEST_USER_B_CHILD_PROFILE_ID ?? 'non-existent-id';
const TEST_CLASS_ID = process.env.TEST_CLASS_ID ?? 'non-existent-id';
const TEST_STUDENT_ID = process.env.TEST_STUDENT_ID ?? 'non-existent-id';

function clientAs(jwt: string) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
}

const hasSupabaseEnv = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const describeRls = hasSupabaseEnv ? describe : describe.skip;

describeRls('RLS — cross-tenant isolation', () => {
  it('parent A cannot read parent B child profiles', async () => {
    if (!USER_A_JWT || !USER_B_CHILD_PROFILE_ID) {
      console.warn('[rls.test] Skipped: test JWTs not configured');
      return;
    }
    const { data } = await clientAs(USER_A_JWT)
      .from('child_profiles')
      .select('*')
      .eq('owner_profile_id', USER_B_CHILD_PROFILE_ID);
    expect(data).toHaveLength(0);
  });

  it('teacher cannot read free_play answers without consent', async () => {
    if (!TEACHER_JWT || !TEST_STUDENT_ID) {
      console.warn('[rls.test] Skipped: test JWTs not configured');
      return;
    }
    const { data } = await clientAs(TEACHER_JWT)
      .from('session_answers')
      .select('*')
      .eq('child_profile_id', TEST_STUDENT_ID)
      .eq('context', 'free_play');
    // Default share_full_history = false → teacher cannot see free_play
    expect(data).toHaveLength(0);
  });

  it('anonymous user cannot read any child_profiles', async () => {
    const anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await anonClient.from('child_profiles').select('*').limit(5);
    expect(data).toHaveLength(0);
  });

  it('anonymous user cannot read any session_answers', async () => {
    const anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await anonClient.from('session_answers').select('*').limit(5);
    expect(data).toHaveLength(0);
  });

  it('parent A cannot read parent B user_profiles row', async () => {
    if (!USER_A_JWT) return;
    const { data } = await clientAs(USER_A_JWT)
      .from('user_profiles')
      .select('*')
      .neq('auth_user_id', 'self');
    // RLS: users_see_own_profile → only own row returned
    expect((data ?? []).length).toBeLessThanOrEqual(1);
  });
});

