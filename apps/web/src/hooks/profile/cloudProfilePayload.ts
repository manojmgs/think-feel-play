export interface CloudProfilePayload extends Record<string, unknown> {
  name: string;
  avatar: string;
  age: number;
}

type ProfileLike = Record<string, unknown> | null | undefined;

function normalizeName(name: unknown): string {
  return typeof name === 'string' ? name.trim() : '';
}

export function hasExplicitProfileName(profile: ProfileLike): boolean {
  const explicitName = normalizeName(profile?.name);
  return explicitName.length > 0 && explicitName.toLowerCase() !== 'child';
}

export function toCloudProfilePayload(profile: ProfileLike): CloudProfilePayload | null {
  if (!hasExplicitProfileName(profile)) {
    return null;
  }

  return {
    name: normalizeName(profile?.name),
    avatar: typeof profile?.avatar === 'string' && profile.avatar.trim() ? profile.avatar : '🦁',
    age: typeof profile?.age === 'number' ? profile.age : 6,
  };
}