/**
 * Competition Engine
 *
 * Manages competitions for the Teacher Dashboard.
 * Features:
 * - Create and manage competitions
 * - Age-safe visibility rules
 * - Scoring normalization
 * - Competition analytics
 */

import { GameResult } from './ruleEngine';

// ============ TYPES ============

export type CompetitionType = 'EQ' | 'Logic' | 'Mixed';
export type CompetitionScope = 'class' | 'grade' | 'school';
export type CompetitionFormat = 'individual' | 'team';
export type CompetitionStatus = 'draft' | 'active' | 'completed' | 'cancelled';
export type BadgeType = 'gold' | 'silver' | 'bronze' | 'participant';

export interface Competition {
  id: string;
  title: string;
  description?: string;
  type: CompetitionType;

  scope: CompetitionScope;
  format: CompetitionFormat;

  gamesIncluded: string[];

  scoringLogic: {
    primaryMetric: string;
    secondaryMetrics?: string[];
    normalization: 'age-adjusted' | 'raw';
    weightings?: Record<string, number>;
  };

  duration: {
    startDate: Date;
    endDate: Date;
  };

  visibilityRules: {
    showRankToStudents: boolean;
    showScoreOnly: boolean;
    anonymousComparison: boolean;
  };

  status: CompetitionStatus;
  createdBy: string;
  createdAt: Date;

  participants?: {
    studentIds?: string[];
    teamIds?: string[];
    groupNames?: string[];
  };

  results?: CompetitionResult[];
}

export interface CompetitionResult {
  participantId: string;
  participantName: string;
  participantType: 'student' | 'team';
  score: number;
  normalizedScore?: number;
  rank?: number;
  badge?: BadgeType;
  metricsBreakdown: Record<string, number>;
  gamesPlayed: number;
  completedAt?: Date;
}

export interface Team {
  id: string;
  name: string;
  color?: string;
  memberIds: string[];
  captainId?: string;
}

export interface CompetitionAnalytics {
  participationRate: number;
  averageScore: number;
  scoreDistribution: { range: string; count: number }[];
  topPerformers: { id: string; name: string; score: number }[];
  skillGrowth: {
    metric: string;
    beforeAvg: number;
    afterAvg: number;
    improvement: number;
  }[];
  stressIndicators: {
    dropOffRate: number;
    excessiveRetries: number;
    avgSessionsPerStudent: number;
  };
  environmentComparison?: {
    homeAvgScore: number;
    classroomAvgScore: number;
  };
}

// ============ AGE-BASED VISIBILITY RULES ============

export interface AgeBasedVisibility {
  showRanks: boolean;
  showLeaderboard: boolean;
  showScoreBreakdown: boolean;
  showBadges: boolean;
  framingStyle: 'team-success' | 'badges' | 'full-leaderboard';
  comparisonType: 'none' | 'anonymous' | 'named';
}

export function getVisibilityRulesForAge(age: number): AgeBasedVisibility {
  if (age <= 9) {
    // Ages 5-9: No ranks, progress bars only, "Team success" framing
    return {
      showRanks: false,
      showLeaderboard: false,
      showScoreBreakdown: false,
      showBadges: false,
      framingStyle: 'team-success',
      comparisonType: 'none',
    };
  } else if (age <= 13) {
    // Ages 10-13: Tiered badges, anonymous peer comparison
    return {
      showRanks: false,
      showLeaderboard: false,
      showScoreBreakdown: true,
      showBadges: true,
      framingStyle: 'badges',
      comparisonType: 'anonymous',
    };
  } else {
    // Ages 14-17: Optional leaderboards, performance breakdowns
    return {
      showRanks: true,
      showLeaderboard: true,
      showScoreBreakdown: true,
      showBadges: true,
      framingStyle: 'full-leaderboard',
      comparisonType: 'named',
    };
  }
}

// ============ SCORING LOGIC ============

export function calculateNormalizedScore(
  rawScore: number,
  age: number,
  difficulty: 'easy' | 'medium' | 'hard'
): number {
  // Age adjustment factors
  const ageFactors: Record<number, number> = {
    5: 1.3, 6: 1.25, 7: 1.2, 8: 1.15, 9: 1.1,
    10: 1.05, 11: 1.0, 12: 0.98, 13: 0.95,
    14: 0.93, 15: 0.9, 16: 0.88, 17: 0.85,
  };

  const ageFactor = ageFactors[Math.min(Math.max(age, 5), 17)] || 1.0;

  // Difficulty multipliers
  const difficultyMultipliers = {
    easy: 0.8,
    medium: 1.0,
    hard: 1.2,
  };

  const normalizedScore = rawScore * ageFactor * difficultyMultipliers[difficulty];
  return Math.min(100, Math.round(normalizedScore));
}

export function assignBadge(rank: number, totalParticipants: number): BadgeType {
  const percentile = (rank / totalParticipants) * 100;

  if (percentile <= 10) return 'gold';
  if (percentile <= 30) return 'silver';
  if (percentile <= 60) return 'bronze';
  return 'participant';
}

// ============ COMPETITION ENGINE CLASS ============

export class CompetitionEngine {
  private competitions: Competition[] = [];

  constructor(initialCompetitions?: Competition[]) {
    if (initialCompetitions) {
      this.competitions = initialCompetitions;
    }
  }

  createCompetition(data: Omit<Competition, 'id' | 'createdAt' | 'status' | 'results'>): Competition {
    const competition: Competition = {
      ...data,
      id: `comp-${Date.now()}`,
      createdAt: new Date(),
      status: 'draft',
      results: [],
    };

    this.competitions.push(competition);
    return competition;
  }

  startCompetition(competitionId: string): Competition | null {
    const competition = this.competitions.find(c => c.id === competitionId);
    if (competition && competition.status === 'draft') {
      competition.status = 'active';
      return competition;
    }
    return null;
  }

  endCompetition(competitionId: string): Competition | null {
    const competition = this.competitions.find(c => c.id === competitionId);
    if (competition && competition.status === 'active') {
      competition.status = 'completed';
      this.calculateFinalResults(competition);
      return competition;
    }
    return null;
  }

  cancelCompetition(competitionId: string): boolean {
    const competition = this.competitions.find(c => c.id === competitionId);
    if (competition && competition.status !== 'completed') {
      competition.status = 'cancelled';
      return true;
    }
    return false;
  }

  recordGameResult(
    competitionId: string,
    participantId: string,
    participantName: string,
    gameResult: GameResult,
    participantAge: number
  ): void {
    const competition = this.competitions.find(c => c.id === competitionId);
    if (!competition || competition.status !== 'active') return;

    // Check if game is part of competition
    if (!competition.gamesIncluded.includes(gameResult.gameId)) return;

    // Find or create result entry
    let result = competition.results?.find(r => r.participantId === participantId);

    if (!result) {
      result = {
        participantId,
        participantName,
        participantType: 'student',
        score: 0,
        metricsBreakdown: {},
        gamesPlayed: 0,
      };
      competition.results = competition.results || [];
      competition.results.push(result);
    }

    // Update score
    const normalizedScore = competition.scoringLogic.normalization === 'age-adjusted'
      ? calculateNormalizedScore(gameResult.score, participantAge, gameResult.difficulty as any)
      : gameResult.score;

    result.gamesPlayed += 1;
    result.score = (result.score * (result.gamesPlayed - 1) + normalizedScore) / result.gamesPlayed;
    result.score = Math.round(result.score);

    // Update metrics breakdown
    const metricKey = competition.scoringLogic.primaryMetric;
    result.metricsBreakdown[metricKey] =
      (result.metricsBreakdown[metricKey] || 0) + normalizedScore;
  }

  private calculateFinalResults(competition: Competition): void {
    if (!competition.results || competition.results.length === 0) return;

    // Sort by score descending
    competition.results.sort((a, b) => b.score - a.score);

    // Assign ranks and badges
    const total = competition.results.length;
    competition.results.forEach((result, index) => {
      result.rank = index + 1;
      result.badge = assignBadge(result.rank, total);
      result.completedAt = new Date();
    });
  }

  getCompetition(competitionId: string): Competition | undefined {
    return this.competitions.find(c => c.id === competitionId);
  }

  getCompetitionsByTeacher(teacherId: string): Competition[] {
    return this.competitions.filter(c => c.createdBy === teacherId);
  }

  getActiveCompetitions(): Competition[] {
    return this.competitions.filter(c => c.status === 'active');
  }

  calculateAnalytics(competitionId: string): CompetitionAnalytics | null {
    const competition = this.competitions.find(c => c.id === competitionId);
    if (!competition || !competition.results) return null;

    const results = competition.results;
    const totalParticipants = competition.participants?.studentIds?.length || results.length;

    // Participation rate
    const participationRate = Math.round((results.length / totalParticipants) * 100);

    // Average score
    const averageScore = results.length > 0
      ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
      : 0;

    // Score distribution
    const scoreRanges = [
      { range: '0-20', min: 0, max: 20 },
      { range: '21-40', min: 21, max: 40 },
      { range: '41-60', min: 41, max: 60 },
      { range: '61-80', min: 61, max: 80 },
      { range: '81-100', min: 81, max: 100 },
    ];

    const scoreDistribution = scoreRanges.map(range => ({
      range: range.range,
      count: results.filter(r => r.score >= range.min && r.score <= range.max).length,
    }));

    // Top performers
    const topPerformers = results
      .slice(0, 5)
      .map(r => ({ id: r.participantId, name: r.participantName, score: r.score }));

    // Stress indicators (mock for now)
    const stressIndicators = {
      dropOffRate: Math.round(((totalParticipants - results.length) / totalParticipants) * 100),
      excessiveRetries: results.filter(r => r.gamesPlayed > 5).length,
      avgSessionsPerStudent: results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.gamesPlayed, 0) / results.length)
        : 0,
    };

    return {
      participationRate,
      averageScore,
      scoreDistribution,
      topPerformers,
      skillGrowth: [], // Would require historical data
      stressIndicators,
    };
  }
}

// ============ MOCK DATA ============

export function generateMockCompetitions(teacherId: string): Competition[] {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  return [
    {
      id: 'comp-1',
      title: 'Logic Masters Challenge',
      description: 'Test your problem-solving skills across multiple logic games!',
      type: 'Logic',
      scope: 'class',
      format: 'individual',
      gamesIncluded: ['hanoi-1', 'hanoi-2', 'santa-easy', 'pattern-1'],
      scoringLogic: {
        primaryMetric: 'logicalReasoning',
        normalization: 'age-adjusted',
      },
      duration: {
        startDate: weekAgo,
        endDate: weekFromNow,
      },
      visibilityRules: {
        showRankToStudents: false,
        showScoreOnly: true,
        anonymousComparison: true,
      },
      status: 'active',
      createdBy: teacherId,
      createdAt: weekAgo,
      participants: {
        groupNames: ['All Students'],
      },
      results: [
        { participantId: 'student-1', participantName: 'Aarav', participantType: 'student', score: 85, metricsBreakdown: { logicalReasoning: 85 }, gamesPlayed: 4 },
        { participantId: 'student-3', participantName: 'Mike', participantType: 'student', score: 92, metricsBreakdown: { logicalReasoning: 92 }, gamesPlayed: 5 },
        { participantId: 'student-6', participantName: 'Lily', participantType: 'student', score: 88, metricsBreakdown: { logicalReasoning: 88 }, gamesPlayed: 4 },
        { participantId: 'student-4', participantName: 'Emma', participantType: 'student', score: 72, metricsBreakdown: { logicalReasoning: 72 }, gamesPlayed: 3 },
        { participantId: 'student-7', participantName: 'Omar', participantType: 'student', score: 65, metricsBreakdown: { logicalReasoning: 65 }, gamesPlayed: 3 },
      ],
    },
    {
      id: 'comp-2',
      title: 'Empathy Quest',
      description: 'Explore emotions and practice perspective-taking',
      type: 'EQ',
      scope: 'class',
      format: 'team',
      gamesIncluded: ['eq-explorer', 'eq-empathy'],
      scoringLogic: {
        primaryMetric: 'empathy',
        secondaryMetrics: ['selfAwareness'],
        normalization: 'raw',
      },
      duration: {
        startDate: now,
        endDate: twoWeeksFromNow,
      },
      visibilityRules: {
        showRankToStudents: false,
        showScoreOnly: false,
        anonymousComparison: false,
      },
      status: 'active',
      createdBy: teacherId,
      createdAt: now,
      participants: {
        teamIds: ['team-red', 'team-blue'],
      },
      results: [
        { participantId: 'team-red', participantName: 'Red Dragons', participantType: 'team', score: 78, metricsBreakdown: { empathy: 78, selfAwareness: 72 }, gamesPlayed: 8 },
        { participantId: 'team-blue', participantName: 'Blue Phoenix', participantType: 'team', score: 82, metricsBreakdown: { empathy: 82, selfAwareness: 80 }, gamesPlayed: 10 },
      ],
    },
    {
      id: 'comp-3',
      title: 'Winter Problem Solving',
      description: 'Completed last month - Great participation!',
      type: 'Mixed',
      scope: 'grade',
      format: 'individual',
      gamesIncluded: ['hanoi-3', 'eq-1', 'pattern-1'],
      scoringLogic: {
        primaryMetric: 'overallScore',
        normalization: 'age-adjusted',
      },
      duration: {
        startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        endDate: weekAgo,
      },
      visibilityRules: {
        showRankToStudents: true,
        showScoreOnly: false,
        anonymousComparison: false,
      },
      status: 'completed',
      createdBy: teacherId,
      createdAt: new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000),
      results: [
        { participantId: 'student-3', participantName: 'Mike', participantType: 'student', score: 95, rank: 1, badge: 'gold', metricsBreakdown: { overallScore: 95 }, gamesPlayed: 6, completedAt: weekAgo },
        { participantId: 'student-6', participantName: 'Lily', participantType: 'student', score: 91, rank: 2, badge: 'gold', metricsBreakdown: { overallScore: 91 }, gamesPlayed: 6, completedAt: weekAgo },
        { participantId: 'student-1', participantName: 'Aarav', participantType: 'student', score: 84, rank: 3, badge: 'silver', metricsBreakdown: { overallScore: 84 }, gamesPlayed: 5, completedAt: weekAgo },
      ],
    },
  ];
}

// Singleton engine instance
let engineInstance: CompetitionEngine | null = null;

export function getCompetitionEngine(teacherId?: string): CompetitionEngine {
  if (!engineInstance) {
    const mockCompetitions = teacherId ? generateMockCompetitions(teacherId) : [];
    engineInstance = new CompetitionEngine(mockCompetitions);
  }
  return engineInstance;
}
