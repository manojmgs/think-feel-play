export const GAME_CONFIG = {
  USER_ID_PREFIX: 'user_',
  SYSTEM_ID_PREFIXES: ['sys_', 'seed_'],
  MIN_USER_QUESTIONS_FOR_EXCLUSIVE: 10,
} as const;

export function isSystemQuestion(id: string): boolean {
  if (typeof id !== 'string') return false;
  return GAME_CONFIG.SYSTEM_ID_PREFIXES.some((prefix) => id.startsWith(prefix));
}
