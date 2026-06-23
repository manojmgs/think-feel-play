import { verifyRequest } from './_lib/auth';
import { jsonNoStore } from './_lib/httpCache';
import {
  hasFtueDraftPayload,
  mapFtueDraftToRow,
  mapFtueRowToDraft,
} from './_lib/ftueStatePayload';

type SupabaseAdminClient = Awaited<ReturnType<typeof verifyRequest>>['supabase'];
type JsonRecord = Record<string, unknown>;

interface ParentFtueFacts {
  hasConsent: boolean;
  consentVersion: string | null;
  hasPin: boolean;
  hasChild: boolean;
  hasProfile: boolean;
  firstChildDeferred: boolean;
}

/**
 * Parent FTUE Endpoint
 *
 * GET /api/ftue-parent - Load parent FTUE state
 * POST /api/ftue-parent - Save parent FTUE state
 *
 * Handles: parent_email, parent_name, parent_pin_set, consent_version, language, age_group
 * Database: ftue_state table, role='parent'
 */

async function getFTUEState(supabase: SupabaseAdminClient, userProfileId: string) {
  const { data, error } = await supabase
    .from('ftue_state')
    .select('*')
    .eq('auth_user_id', userProfileId)
    .eq('role', 'parent')
    .maybeSingle();

  if (error) {
    console.error('[ftue-parent] Error fetching FTUE state:', error);
    throw error;
  }

  return data ?? null;
}

async function saveFTUEState(supabase: SupabaseAdminClient, userProfileId: string, state: JsonRecord) {
  const row = mapFtueDraftToRow('parent', userProfileId, state);

  const { data, error } = await supabase
    .from('ftue_state')
    .upsert(row, {
      onConflict: 'auth_user_id,role'
    })
    .select()
    .single();

  if (error) {
    console.error('[ftue-parent] Error saving FTUE state:', error);
    throw error;
  }

  console.log('[ftue-parent] Saved parent FTUE state for user:', userProfileId);
  return data;
}

async function deferFirstChild(supabase: SupabaseAdminClient, authUserId: string) {
  const timestamp = new Date().toISOString();
  const { data, error } = await supabase
    .from('ftue_state')
    .upsert({
      auth_user_id: authUserId,
      role: 'parent',
      first_child_deferred_at: timestamp,
      updated_at: timestamp,
      sync_status: 'synced',
    }, { onConflict: 'auth_user_id,role' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

function readFirstChildDeferred(state: JsonRecord | null): boolean {
  return typeof state?.first_child_deferred_at === 'string'
    && state.first_child_deferred_at.trim().length > 0;
}

async function getAcceptedParentConsent(supabase: SupabaseAdminClient, authUserId: string): Promise<{ version: string | null } | null> {
  const { data, error } = await supabase
    .from('consent_records')
    .select('consent_version, accepted_at')
    .eq('auth_user_id', authUserId)
    .eq('persona_role', 'parent')
    .eq('accepted', true)
    .order('accepted_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] as JsonRecord | undefined : undefined;
  return row ? { version: typeof row.consent_version === 'string' ? row.consent_version : null } : null;
}

async function hasParentPin(supabase: SupabaseAdminClient, userProfileId: string | null): Promise<boolean> {
  if (!userProfileId) return false;
  const { data, error } = await supabase
    .from('parent_pins')
    .select('pin_kdf')
    .eq('user_profile_id', userProfileId)
    .maybeSingle();
  if (error) throw error;
  return typeof (data as JsonRecord | null)?.pin_kdf === 'string';
}

async function hasChildProfile(supabase: SupabaseAdminClient, userProfileId: string | null): Promise<boolean> {
  if (!userProfileId) return false;
  const { count, error } = await supabase
    .from('child_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('owner_profile_id', userProfileId)
    .is('deleted_at', null);
  if (error) throw error;
  return (count ?? 0) > 0;
}

async function getParentFtueFacts(
  supabase: SupabaseAdminClient,
  authUserId: string,
  userProfileId: string | null,
  ftueState: JsonRecord | null,
): Promise<ParentFtueFacts> {
  const [consent, pinSet, childExists] = await Promise.all([
    getAcceptedParentConsent(supabase, authUserId),
    hasParentPin(supabase, userProfileId),
    hasChildProfile(supabase, userProfileId),
  ]);
  return {
    hasConsent: consent !== null,
    consentVersion: consent?.version ?? null,
    hasPin: pinSet,
    hasChild: childExists,
    hasProfile: userProfileId !== null,
    firstChildDeferred: readFirstChildDeferred(ftueState),
  };
}

function deriveParentStepFromFacts(facts: ParentFtueFacts): string {
  if (!facts.hasConsent) return 'consent';
  if (!facts.hasPin) return 'parent-pin';
  if (facts.hasChild || facts.firstChildDeferred) return 'complete';
  return 'create-profile';
}

function logParentFtueDecision(
  authUserId: string,
  userProfileId: string | null,
  storedState: JsonRecord | null,
  facts: ParentFtueFacts,
): void {
  const effectiveStep = deriveParentStepFromFacts(facts);
  console.info('[ftue-parent] Effective step resolved from DB facts', {
    authUserId,
    userProfileId,
    storedCurrentStep: storedState?.current_step ?? storedState?.currentStep ?? null,
    storedCompletedAt: storedState?.completed_at ?? null,
    effectiveStep,
    facts,
  });
}

function enrichParentDraftFromFacts(draft: JsonRecord | null, facts: ParentFtueFacts): JsonRecord | null {
  if (!draft && !facts.hasProfile && !facts.hasConsent && !facts.hasPin && !facts.hasChild && !facts.firstChildDeferred) return null;
  const nextState: JsonRecord = { ...(draft ?? {}), role: 'parent' };
  nextState.currentStep = deriveParentStepFromFacts(facts);
  nextState.parentPinSet = facts.hasPin;
  nextState.firstChildDeferred = facts.firstChildDeferred;
  if (facts.hasConsent) {
    nextState.consentVersion = facts.consentVersion ?? nextState.consentVersion ?? 'accepted';
    nextState.consentSettings = nextState.consentSettings ?? { isParentGuardian: true };
  }
  if (facts.hasChild || facts.firstChildDeferred) nextState.tutorialCompleted = true;
  return nextState;
}

function validateCanDeferFirstChild(facts: ParentFtueFacts): Response | null {
  if (!facts.hasConsent) return jsonNoStore({ error: 'Parent consent is required before skipping child setup.' }, { status: 409 });
  if (!facts.hasPin) return jsonNoStore({ error: 'Parent PIN is required before skipping child setup.' }, { status: 409 });
  return null;
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    // FIX: Use user.id (auth UUID) directly â€” profile may not exist yet during FTUE.
    // ftue_state.auth_user_id references auth.users(id), NOT user_profiles.id.
    const { user, profile, supabase } = await verifyRequest(req);

    // auth user is always present after verifyRequest â€” no profile guard needed here.
    const authUserId = user.id;
    const parentProfileId = profile?.id ?? null;

    // GET: Load parent FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-parent] Loading FTUE state for parent:', authUserId);

      const state = await getFTUEState(supabase, authUserId);
      const facts = await getParentFtueFacts(supabase, authUserId, parentProfileId, state as JsonRecord | null);
      logParentFtueDecision(authUserId, parentProfileId, state as JsonRecord | null, facts);
      const draft = enrichParentDraftFromFacts(
        mapFtueRowToDraft('parent', state as Record<string, unknown> | null),
        facts,
      );

      if (!draft) {
        return jsonNoStore({
          state: null,
          effectiveStep: deriveParentStepFromFacts(facts),
          facts,
          message: 'No existing parent FTUE state',
          source: 'database',
        });
      }

      return jsonNoStore({
        state: draft,
        effectiveStep: deriveParentStepFromFacts(facts),
        facts,
        message: 'Loaded parent FTUE state',
        source: 'database',
      });
    }

    // POST: Save parent FTUE state
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, unknown>;

      if (body.action === 'defer-first-child') {
        const state = await getFTUEState(supabase, authUserId);
        const facts = await getParentFtueFacts(supabase, authUserId, parentProfileId, state as JsonRecord | null);
        logParentFtueDecision(authUserId, parentProfileId, state as JsonRecord | null, facts);
        const validationError = validateCanDeferFirstChild(facts);
        if (validationError) return validationError;

        const savedState = await deferFirstChild(supabase, authUserId);
        const draft = enrichParentDraftFromFacts(
          mapFtueRowToDraft('parent', savedState as Record<string, unknown>),
          { ...facts, firstChildDeferred: true },
        );
        return jsonNoStore({ state: draft, saved: true, skipped: true, source: 'database' });
      }

      console.log('[ftue-parent] Saving FTUE state for parent:', authUserId, {
        has_email: !!(body as Record<string, unknown>).parentEmail,
        has_name: !!(body as Record<string, unknown>).parentName,
        language: (body as Record<string, unknown>).language,
        pin_set: (body as Record<string, unknown>).parentPinSet,
        current_step: (body as Record<string, unknown>).currentStep,
      });

      if (!hasFtueDraftPayload(body)) {
        return jsonNoStore({ error: 'Empty FTUE state payload' }, { status: 400 });
      }

      const savedState = await saveFTUEState(supabase, authUserId, body as Record<string, unknown>);
      const facts = await getParentFtueFacts(supabase, authUserId, parentProfileId, savedState as JsonRecord);
      logParentFtueDecision(authUserId, parentProfileId, savedState as JsonRecord, facts);
      const draft = enrichParentDraftFromFacts(
        mapFtueRowToDraft('parent', savedState as Record<string, unknown>),
        facts,
      );

      return jsonNoStore({
        id: (savedState as Record<string, unknown>).id,
        state: draft,
        effectiveStep: deriveParentStepFromFacts(facts),
        facts,
        message: 'Parent FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return jsonNoStore({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = typeof (error as { status?: number }).status === 'number'
      ? (error as { status: number }).status
      : 500;
    console.error('[ftue-parent] Error:', message);
    return jsonNoStore({ error: message }, { status });
  }
}

