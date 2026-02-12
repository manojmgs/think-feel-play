/**
 * Skill Mapping Service
 * Maps game sessions to the 6 Pillars of Thinking
 * Based on AGE_COGNITIVE_PROFILES.md and SKILL_ANALYSIS_AND_RULE_ENGINE_V2.md
 */

import type { UnifiedGameSession } from '@/services/game/UnifiedSessionService';

// =============================================================================
// TYPES
// =============================================================================

export type PillarId =
  | 'emotional-intelligence'
  | 'logical-reasoning'
  | 'language'
  | 'creative-thinking'
  | 'life-skills'
  | 'digital-civic';

export interface PillarDefinition {
  id: PillarId;
  name: string;
  icon: string;
  color: string;
  description: string;
  ageAppropriate: {
    [key: string]: {
      visible: boolean;
      label: string;
      description: string;
    };
  };
}

export interface PillarProgress {
  pillarId: PillarId;
  progress: number; // 0-100
  sessionsCount: number;
  recentGames: string[];
  skills: SkillProgress[];
  trend: 'up' | 'down' | 'stable';
}

export interface SkillProgress {
  skillId: string;
  name: string;
  progress: number;
  sessionsCount: number;
  trend: 'up' | 'down' | 'stable';
}

// =============================================================================
// PILLAR DEFINITIONS (from AGE_COGNITIVE_PROFILES.md)
// =============================================================================

export const PILLAR_DEFINITIONS: Record<PillarId, PillarDefinition> = {
  'emotional-intelligence': {
    id: 'emotional-intelligence',
    name: 'Emotional Intelligence',
    icon: '❤️',
    color: '#f43f5e',
    description: 'Understanding and managing emotions, empathy, and social skills',
    ageAppropriate: {
      '3-5': { visible: true, label: 'Feelings Explorer', description: 'Learning about emotions' },
      '5-7': { visible: true, label: 'Emotion Detective', description: 'Understanding emotions' },
      '8-10': { visible: true, label: 'Empathy Builder', description: 'Understanding others' },
      '11-13': { visible: true, label: 'Social Navigator', description: 'Managing social situations' },
      '14-17': { visible: true, label: 'EQ Master', description: 'Emotional leadership' },
    },
  },
  'logical-reasoning': {
    id: 'logical-reasoning',
    name: 'Logical Reasoning',
    icon: '🧩',
    color: '#3b82f6',
    description: 'Problem-solving, pattern recognition, and deductive thinking',
    ageAppropriate: {
      '3-5': { visible: true, label: 'Pattern Finder', description: 'Spotting patterns' },
      '5-7': { visible: true, label: 'Logic Starter', description: 'Understanding cause-effect' },
      '8-10': { visible: true, label: 'Strategic Thinker', description: 'Planning ahead' },
      '11-13': { visible: true, label: 'Systems Thinker', description: 'Complex systems' },
      '14-17': { visible: true, label: 'Logic Master', description: 'Critical thinking' },
    },
  },
  'language': {
    id: 'language',
    name: 'Language & Communication',
    icon: '🗣️',
    color: '#10b981',
    description: 'Vocabulary, pronunciation, reading, and expression',
    ageAppropriate: {
      '3-5': { visible: true, label: 'Word Explorer', description: 'Building vocabulary' },
      '5-7': { visible: true, label: 'Word Builder', description: 'Expanding vocabulary' },
      '8-10': { visible: true, label: 'Language Artist', description: 'Mastering expression' },
      '11-13': { visible: true, label: 'Word Master', description: 'Advanced vocabulary' },
      '14-17': { visible: true, label: 'Communication Expert', description: 'Eloquence & rhetoric' },
    },
  },
  'creative-thinking': {
    id: 'creative-thinking',
    name: 'Creative Thinking',
    icon: '🎨',
    color: '#8b5cf6',
    description: 'Innovation, problem-solving, and strategic planning',
    ageAppropriate: {
      '3-5': { visible: false, label: 'Imagination Starter', description: 'Creative expression' },
      '5-7': { visible: true, label: 'Creative Explorer', description: 'New problem solutions' },
      '8-10': { visible: true, label: 'Innovation Builder', description: 'Unique strategies' },
      '11-13': { visible: true, label: 'Strategic Creator', description: 'Advanced planning' },
      '14-17': { visible: true, label: 'Innovation Master', description: 'Breakthrough thinking' },
    },
  },
  'life-skills': {
    id: 'life-skills',
    name: 'Life Mastery',
    icon: '🏠',
    color: '#f59e0b',
    description: 'Financial literacy, time management, health',
    ageAppropriate: {
      '3-5': { visible: false, label: 'Daily Helper', description: 'Basic self-care' },
      '5-7': { visible: false, label: 'Responsibility Builder', description: 'Simple tasks' },
      '8-10': { visible: true, label: 'Life Skills Explorer', description: 'Money & time' },
      '11-13': { visible: true, label: 'Independence Builder', description: 'Financial planning' },
      '14-17': { visible: true, label: 'Life Mastery', description: 'Complete independence' },
    },
  },
  'digital-civic': {
    id: 'digital-civic',
    name: 'Digital & Civic',
    icon: '💻',
    color: '#06b6d4',
    description: 'Digital literacy and citizenship',
    ageAppropriate: {
      '3-5': { visible: false, label: 'Tech Starter', description: 'Basic digital' },
      '5-7': { visible: false, label: 'Digital Explorer', description: 'Technology basics' },
      '8-10': { visible: true, label: 'Digital Citizen', description: 'Online safety' },
      '11-13': { visible: true, label: 'Tech & Society', description: 'Media literacy' },
      '14-17': { visible: true, label: 'Digital Leader', description: 'Digital leadership' },
    },
  },
};

// =============================================================================
// GAME TO PILLAR MAPPING
// =============================================================================

interface GameMapping {
  primaryPillar: PillarId;
  secondaryPillars?: PillarId[];
  weight: number;
}

export const GAME_TO_PILLAR_MAP: Record<string, GameMapping> = {
  // Emotional Intelligence
  'think-feel': { primaryPillar: 'emotional-intelligence', weight: 1.0 },
  'consequences': { primaryPillar: 'emotional-intelligence', weight: 0.9 },
  'languagebee-emotion-matching': {
    primaryPillar: 'emotional-intelligence',
    secondaryPillars: ['language'],
    weight: 0.7
  },

  // Logical Reasoning
  'tower-hanoi': {
    primaryPillar: 'logical-reasoning',
    secondaryPillars: ['creative-thinking'],
    weight: 1.0
  },
  'tower-of-hanoi': {  // Alternative ID format
    primaryPillar: 'logical-reasoning',
    secondaryPillars: ['creative-thinking'],
    weight: 1.0
  },
  'hanoi': {  // Short ID format
    primaryPillar: 'logical-reasoning',
    secondaryPillars: ['creative-thinking'],
    weight: 1.0
  },
  'sudoku': { primaryPillar: 'logical-reasoning', weight: 0.9 },
  'spanish-sudoku': { primaryPillar: 'logical-reasoning', secondaryPillars: ['language'], weight: 0.9 },
  'logic-detectives': { primaryPillar: 'logical-reasoning', weight: 1.0 },

  // Language & Communication
  'languagebee-flashcard': { primaryPillar: 'language', weight: 1.0 },
  'languagebee-pronunciation': { primaryPillar: 'language', weight: 1.0 },
  'languagebee-sentence-to-word': { primaryPillar: 'language', weight: 1.0 },
  'languagebee-meaning-to-word': {
    primaryPillar: 'language',
    secondaryPillars: ['logical-reasoning'],
    weight: 0.8
  },
  'languagebee-timed-practice': { primaryPillar: 'language', weight: 0.9 },
  'languagebee-rewrite-tone': { primaryPillar: 'language', secondaryPillars: ['creative-thinking'], weight: 0.8 },

  // Creative Thinking
  'santa-delivery': {
    primaryPillar: 'creative-thinking',
    secondaryPillars: ['logical-reasoning'],
    weight: 1.0
  },
  'languagebee-mixed-practice': {
    primaryPillar: 'language',
    secondaryPillars: ['creative-thinking'],
    weight: 0.8
  },
  'languagebee-sentence-builder': {
    primaryPillar: 'language',
    secondaryPillars: ['creative-thinking'],
    weight: 0.9
  },

  // Life Skills
  'clock-quest': { primaryPillar: 'life-skills', weight: 0.8 },
};

// =============================================================================
// MAIN SERVICE
// =============================================================================

export const SkillMappingService = {
  calculatePillarProgress(
    sessions: UnifiedGameSession[],
    pillarId: PillarId
  ): PillarProgress {
    const relevantSessions = sessions.filter(s => {
      const mapping = GAME_TO_PILLAR_MAP[s.gameId];
      return mapping && (
        mapping.primaryPillar === pillarId ||
        mapping.secondaryPillars?.includes(pillarId)
      );
    });

    if (relevantSessions.length === 0) {
      return {
        pillarId,
        progress: 0,
        sessionsCount: 0,
        recentGames: [],
        skills: [],
        trend: 'stable',
      };
    }

    const weightedSum = relevantSessions.reduce((sum, session) => {
      const mapping = GAME_TO_PILLAR_MAP[session.gameId];
      const weight = mapping.primaryPillar === pillarId ? mapping.weight : (mapping.weight * 0.5);
      return sum + (session.score * weight);
    }, 0);

    const totalWeight = relevantSessions.reduce((sum, session) => {
      const mapping = GAME_TO_PILLAR_MAP[session.gameId];
      return sum + (mapping.primaryPillar === pillarId ? mapping.weight : (mapping.weight * 0.5));
    }, 0);

    // Clamp progress to 0-100 range
    const rawProgress = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    const progress = Math.max(0, Math.min(100, rawProgress));

    const recentGames = [...new Set(
      relevantSessions
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
        .slice(0, 5)
        .map(s => s.gameId)
    )];

    const skillMap = new Map<string, { count: number; totalScore: number; scores: number[] }>();
    relevantSessions.forEach(session => {
      session.skillsPracticed.forEach(skill => {
        if (!skillMap.has(skill)) {
          skillMap.set(skill, { count: 0, totalScore: 0, scores: [] });
        }
        const data = skillMap.get(skill)!;
        data.count++;
        data.totalScore += session.score;
        data.scores.push(session.score);
      });
    });

    const skills: SkillProgress[] = Array.from(skillMap.entries()).map(([skillId, data]) => {
      const midpoint = Math.floor(data.scores.length / 2);
      const firstHalfAvg = data.scores.slice(0, midpoint).reduce((a, b) => a + b, 0) / midpoint || 0;
      const secondHalfAvg = data.scores.slice(midpoint).reduce((a, b) => a + b, 0) / (data.scores.length - midpoint) || 0;

      const trend: 'up' | 'down' | 'stable' =
        secondHalfAvg > firstHalfAvg + 5 ? 'up' :
        secondHalfAvg < firstHalfAvg - 5 ? 'down' : 'stable';

      return {
        skillId,
        name: this.formatSkillName(skillId),
        progress: Math.round(data.totalScore / data.count),
        sessionsCount: data.count,
        trend,
      };
    }).sort((a, b) => b.progress - a.progress);

    const recentScores = relevantSessions
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, 5)
      .map(s => s.score);

    const trend: 'up' | 'down' | 'stable' =
      recentScores.length >= 2 && recentScores[0] > recentScores[recentScores.length - 1] + 5 ? 'up' :
      recentScores.length >= 2 && recentScores[0] < recentScores[recentScores.length - 1] - 5 ? 'down' : 'stable';

    return {
      pillarId,
      progress,
      sessionsCount: relevantSessions.length,
      recentGames,
      skills,
      trend,
    };
  },

  calculateAllPillars(
    sessions: UnifiedGameSession[]
  ): Record<PillarId, PillarProgress> {
    const result = {} as Record<PillarId, PillarProgress>;
    Object.keys(PILLAR_DEFINITIONS).forEach(pillarId => {
      result[pillarId as PillarId] = this.calculatePillarProgress(sessions, pillarId as PillarId);
    });
    return result;
  },

  getPillarForAge(pillarId: PillarId, ageBand: string): PillarDefinition & { ageConfig: any } {
    const pillar = PILLAR_DEFINITIONS[pillarId];
    const ageConfig = pillar.ageAppropriate[ageBand] || pillar.ageAppropriate['8-10'];
    return { ...pillar, ageConfig };
  },

  getVisiblePillars(ageBand: string): PillarId[] {
    return Object.entries(PILLAR_DEFINITIONS)
      .filter(([_, pillar]) => pillar.ageAppropriate[ageBand]?.visible)
      .map(([id, _]) => id as PillarId);
  },

  formatSkillName(skillId: string): string {
    return skillId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  },
};
