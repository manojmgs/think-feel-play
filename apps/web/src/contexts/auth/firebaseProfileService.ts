/**
 * Firebase profile resolution helpers for auth flows.
 */

import type { User as FirebaseUser } from 'firebase/auth';
import {
  AuthRole,
  AuthUserType,
  type UserProfile,
  type UserRole,
  type UserType,
} from '../AuthCore';
import {
  firebaseUserToProfile as buildBaseFirebaseProfile,
} from './FirebaseAuthService';
import { loadUserFromFirestore } from './FirestoreSyncService';

/**
 * Resolve the final user type from role-derived defaults and stored fallbacks.
 */
export function resolveUserType(
  role: UserRole | undefined,
  fallback: UserType,
): UserType {
  if (role === AuthRole.ParentAdmin) return AuthUserType.ParentAdmin;
  if (role === AuthRole.TeacherAdmin) return AuthUserType.TeacherAdmin;
  if (role === AuthRole.CollegeAdmin) return AuthUserType.CollegeAdmin;
  return fallback;
}

/**
 * Resolve a Firebase user into the profile shape used by the app.
 */
export async function resolveFirebaseProfile(
  fbUser: FirebaseUser,
): Promise<UserProfile> {
  const [baseProfile, customClaims] = await Promise.all([
    loadUserFromFirestore(fbUser.uid).then(
      (profile) => profile ?? buildBaseFirebaseProfile(fbUser),
    ),
    getFirebaseCustomClaims(fbUser),
  ]);

  return buildResolvedFirebaseProfile(fbUser, baseProfile, customClaims);
}

function buildResolvedFirebaseProfile(
  fbUser: FirebaseUser,
  baseProfile: UserProfile,
  customClaims: Record<string, unknown>,
): UserProfile {
  const claimsRole = resolveProfileRole(baseProfile, customClaims);
  const claimsUserType = resolveProfileUserType(baseProfile, customClaims);

  return {
    ...baseProfile,
    id: fbUser.uid,
    firebaseUid: fbUser.uid,
    emailOrPhone: fbUser.email || fbUser.phoneNumber || baseProfile.emailOrPhone,
    displayName: fbUser.displayName ?? baseProfile.displayName ?? null,
    photoURL: fbUser.photoURL ?? baseProfile.photoURL ?? null,
    role: claimsRole,
    userType: claimsUserType,
    subscriptionStatus: baseProfile.subscriptionStatus || 'inactive',
  };
}

function resolveProfileRole(
  baseProfile: UserProfile,
  customClaims: Record<string, unknown>,
): UserRole {
  const claimsRole = getClaimAsRole(customClaims.role);
  if (claimsRole) return claimsRole;
  if (baseProfile.role) return baseProfile.role;
  return AuthRole.FreePlayer;
}

function resolveProfileUserType(
  baseProfile: UserProfile,
  customClaims: Record<string, unknown>,
): UserType {
  const claimsUserType = getClaimAsUserType(customClaims.userType);
  if (claimsUserType) return claimsUserType;
  return resolveUserType(
    baseProfile.role as UserRole | undefined,
    baseProfile.userType || AuthUserType.Player,
  );
}

async function getFirebaseCustomClaims(
  fbUser: FirebaseUser,
): Promise<Record<string, unknown>> {
  try {
    const idTokenResult = await fbUser.getIdTokenResult();
    return idTokenResult.claims as Record<string, unknown>;
  } catch {
    return {};
  }
}

function getClaimAsRole(value: unknown): UserRole | undefined {
  return typeof value === 'string' ? (value as UserRole) : undefined;
}

function getClaimAsUserType(value: unknown): UserType | undefined {
  return typeof value === 'string' ? (value as UserType) : undefined;
}

