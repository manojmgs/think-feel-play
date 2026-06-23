import { ageFromDob } from '@/config/ageBands';

export interface CloudProfilePayload extends Record<string, unknown> {
  name: string;
  avatar: string;
  age: number;
  dob?: string;
  date_of_birth?: string;
  source?: 'ftue' | 'parent-dashboard';
}

type ProfileLike = Record<string, unknown> | null | undefined;

function normalizeName(name: unknown): string {
  return typeof name === 'string' ? name.trim() : '';
}

function normalizeAvatar(avatar: unknown): string {
  return typeof avatar === 'string' ? avatar.trim() : '';
}

export function hasExplicitProfileName(profile: ProfileLike): boolean {
  const explicitName = normalizeName(profile?.name);
  return explicitName.length > 0 && explicitName.toLowerCase() !== 'child';
}

export function toCloudProfilePayload(profile: ProfileLike): CloudProfilePayload | null {
  if (!hasExplicitProfileName(profile)) {
    return null;
  }

  const avatar = normalizeAvatar(profile?.avatar);
  if (avatar.length === 0) {
    return null;
  }

  const dob = typeof profile?.dob === 'string' && profile.dob
    ? profile.dob
    : (typeof profile?.date_of_birth === 'string' && profile.date_of_birth ? profile.date_of_birth : undefined);
  const age = typeof profile?.age === 'number' ? profile.age : ageFromDob(dob);
  const source = profile?.source === 'ftue' || profile?.source === 'parent-dashboard'
    ? profile.source
    : undefined;

  if (typeof age !== 'number' && !dob) {
    return null;
  }

  return {
    name: normalizeName(profile?.name),
    avatar,
    age,
    ...(dob ? { dob, date_of_birth: dob } : {}),
    ...(source ? { source } : {}),
  };
}