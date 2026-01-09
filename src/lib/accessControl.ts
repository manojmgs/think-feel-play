import { UserRole } from '../contexts/AuthContext';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export const canAccessDifficulty = (
  role: UserRole,
  difficulty: DifficultyLevel
): boolean => {
  // Premium users can access everything
  if (role === 'premium') {
    return true;
  }

  // Free users can access 'easy' and 'medium'
  if (role === 'free') {
    return difficulty === 'easy' || difficulty === 'medium';
  }

  // Anonymous users can only access 'easy'
  if (role === 'anonymous') {
    return difficulty === 'easy';
  }

  // Fallback for 'hard' and 'expert' if not premium
  return false;
};
