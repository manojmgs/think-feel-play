/**
 * Supabase Profile Sync Service
 *
 * Reads and writes user_profiles table via the browser Supabase client (RLS).
 */

import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import {
  AuthRole,
  AuthSubscriptionStatus,
  type UserProfile,
  type UserRole,
} from '../AuthCore';
import { supabaseUserToProfile } from './SupabaseAuthService';

// ── Row type (mirrors user_profiles table) ────────────────────────────────────

interface UserProfileRow {
  id: string;
  auth_user_id: string;
  roles: string[];
  active_role: string;
  subscription_status: string;
  subscription_plan: string | null;
  billing_interval: string | null;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  photo_url: string | null;
  country_code: string | null;
  preferred_language: string | null;
  ai_insights_enabled: boolean;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  subscription_expires_at: string | null;
  org_id: string | null;
  school_id: string | null;
  created_at: string;
  updated_at: string;
}

let userProfilesAccessDisabled = false;
let userProfilesDisableReason: string | null = null;

// ── Profile resolution ────────────────────────────────────────────────────────

/**
 * Resolve the full app UserProfile for a Supabase User.
 * Reads from user_profiles table; falls back to a base profile from the auth user.
 */
export async function resolveSupabaseProfile(user: User): Promise<UserProfile> {
  const row = await loadUserProfileRow(user.id);
  if (!row) return supabaseUserToProfile(user);
  return rowToUserProfile(row, user);
}

/** Load the user_profiles row for the given auth_user_id. */
export async function loadUserProfileRow(authUserId: string): Promise<UserProfileRow | null> {
  if (userProfilesAccessDisabled) {
    return null;
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('auth_user_id', authUserId)
    .single();

  if (error) {
    if (shouldDisableUserProfilesAccess(error)) {
      disableUserProfilesAccess(error.message);
      return null;
    }

    if (error.code !== 'PGRST116') {
      // PGRST116 = no rows found — expected for new users
      console.warn('[SupabaseProfileService] Failed to load user_profiles row:', error.message);
    }
    return null;
  }
  return data as UserProfileRow;
}

/**
 * Save (upsert) the user profile to user_profiles.
 */
export async function saveUserProfileRow(profile: UserProfile, isNewUser = false): Promise<void> {
  if (userProfilesAccessDisabled) {
    return;
  }

  if (!profile.id) {
    console.warn('[SupabaseProfileService] Cannot save profile — missing id');
    return;
  }

  const payload: Partial<UserProfileRow> = {
    auth_user_id: profile.id,
    display_name: profile.displayName ?? null,
    email: profile.emailOrPhone?.includes('@') ? profile.emailOrPhone : null,
    phone: profile.emailOrPhone?.startsWith('+') ? profile.emailOrPhone : null,
    photo_url: profile.photoURL ?? null,
    roles: profile.roles ?? [profile.role],
    active_role: profile.activeRole ?? profile.role,
    subscription_status: profile.subscriptionStatus ?? AuthSubscriptionStatus.Free,
    subscription_plan: profile.subscriptionPlan ?? null,
    preferred_language: profile.preferredLanguage ?? 'en',
    country_code: profile.countryCode ?? null,
    ai_insights_enabled: profile.aiInsightsEnabled ?? false,
    trial_started_at: profile.trialStartedAt ?? null,
    trial_ends_at: profile.trialEndsAt ?? null,
    subscription_expires_at: profile.subscriptionExpiresAt ?? null,
    updated_at: new Date().toISOString(),
  };

  if (isNewUser) {
    payload.created_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from('user_profiles')
    .upsert(payload, { onConflict: 'auth_user_id', ignoreDuplicates: false });

  if (error) {
    // Constraint might be missing on older deployments — retry with ignoreDuplicates
    if (error.message?.toLowerCase().includes('no unique or exclusion constraint')) {
      console.warn('[SupabaseProfileService] upsert ON CONFLICT failed, retrying with ignoreDuplicates');
      await supabase.from('user_profiles').upsert(payload, { ignoreDuplicates: true });
      return;
    }
    if (shouldDisableUserProfilesAccess(error)) {
      disableUserProfilesAccess(error.message);
      return;
    }
    console.warn('[SupabaseProfileService] Failed to upsert user_profiles:', error.message);
  }
}

/**
 * Check if a user_profiles row exists for the given auth_user_id.
 */
export async function userProfileExists(authUserId: string): Promise<boolean> {
  if (userProfilesAccessDisabled) {
    return false;
  }

  const { count, error } = await supabase
    .from('user_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('auth_user_id', authUserId);

  if (error) {
    if (shouldDisableUserProfilesAccess(error)) {
      disableUserProfilesAccess(error.message);
      return false;
    }
    console.warn('[SupabaseProfileService] userProfileExists check failed:', error.message);
    return false;
  }
  return (count ?? 0) > 0;
}

/** Increment login_count and update last_login_at via a simple upsert. */
export async function trackLoginCount(authUserId: string): Promise<void> {
  if (userProfilesAccessDisabled) {
    return;
  }

  // Supabase doesn't have server-side increment in browser client without a function.
  // Use a DB function call if available, otherwise upsert updated_at as a heartbeat.
  const { error } = await supabase
    .from('user_profiles')
    .update({ updated_at: new Date().toISOString() })
    .eq('auth_user_id', authUserId);

  if (error) {
    if (shouldDisableUserProfilesAccess(error)) {
      disableUserProfilesAccess(error.message);
      return;
    }
    console.warn('[SupabaseProfileService] trackLoginCount failed:', error.message);
  }
}

function disableUserProfilesAccess(reason: string): void {
  if (userProfilesAccessDisabled && userProfilesDisableReason === reason) {
    return;
  }

  userProfilesAccessDisabled = true;
  userProfilesDisableReason = reason;
  console.warn('[SupabaseProfileService] Disabling user_profiles persistence for this session:', reason);
}

function shouldDisableUserProfilesAccess(error: { message?: string | null; code?: string | null }): boolean {
  const message = error.message?.toLowerCase() ?? '';
  // Only disable on true unrecoverable errors — NOT on constraint/column issues now fixed by migration
  return message.includes('infinite recursion detected in policy for relation "user_profiles"')
    || error.code === '42703'; // column does not exist (schema mismatch)
  // NOTE: ON CONFLICT constraint errors → handled by using ignoreDuplicates fallback
  // NOTE: column "progress"/"player_profile" errors → columns now exist after migration
}

// ── Converters ────────────────────────────────────────────────────────────────

function rowToUserProfile(row: UserProfileRow, user: User): UserProfile {
  return {
    id: row.auth_user_id,
    emailOrPhone: row.email ?? row.phone ?? user.email ?? undefined,
    displayName: row.display_name ?? user.user_metadata?.display_name ?? null,
    photoURL: row.photo_url ?? null,
    role: (row.active_role as UserRole) ?? AuthRole.Parent,
    roles: (row.roles as UserRole[]) ?? [AuthRole.Parent],
    activeRole: (row.active_role as UserRole) ?? AuthRole.Parent,
    subscriptionStatus: row.subscription_status as UserProfile['subscriptionStatus'],
    subscriptionPlan: row.subscription_plan as UserProfile['subscriptionPlan'] ?? undefined,
    billingInterval: row.billing_interval as UserProfile['billingInterval'] ?? undefined,
    preferredLanguage: (row.preferred_language as UserProfile['preferredLanguage']) ?? 'en',
    countryCode: row.country_code ?? undefined,
    aiInsightsEnabled: row.ai_insights_enabled,
    trialStartedAt: row.trial_started_at ?? null,
    trialEndsAt: row.trial_ends_at ?? null,
    subscriptionExpiresAt: row.subscription_expires_at ?? null,
    orgId: row.org_id ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

