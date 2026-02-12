import type { PlayerStats, SkillTotals } from './thinkFeelTypes';

export const initialSkillTotals: SkillTotals = {
  emotion: 0,
  logic: 0,
  empathy: 0,
  'problem-solving': 0,
};

export function createInitialPlayerStats(name: string): PlayerStats {
  return {
    name,
    score: 0,
    correctAnswers: 0,
    skills: { ...initialSkillTotals },
  };
}
