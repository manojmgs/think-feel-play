/**
 * Mock Data Converter
 * 
 * Converts realistic mock student data into GameResult format
 * for Rule Engine compatibility.
 * 
 * This ensures ALL components use the same underlying student data.
 */

import { type RealisticStudent } from './realisticMockData';
import { type GameResult } from './ruleEngine';

/**
 * Generate realistic game results based on student's performance metrics
 */
export function generateGameResultsFromStudent(student: RealisticStudent): GameResult[] {
  const results: GameResult[] = [];
  const totalGames = student.totalGamesPlayed;
  const now = Date.now();
  
  // Calculate how many days back to spread the games
  const daysRange = 90; // Last 90 days
  
  // Game type distribution based on student scores
  const gameTypes: Array<{ type: GameResult['gameType']; weight: number }> = [
    { type: 'tower-of-hanoi', weight: student.logicScore / 100 },
    { type: 'logic-puzzle', weight: student.cognitiveScore / 100 },
    { type: 'eq-scenario', weight: student.eqScore / 100 },
    { type: 'pattern-recognition', weight: student.cognitiveScore / 100 },
  ];
  
  // Generate results
  for (let i = 0; i < totalGames; i++) {
    const daysAgo = Math.floor((daysRange * i) / totalGames);
    const timestamp = now - (daysAgo * 24 * 60 * 60 * 1000);
    
    // Pick game type weighted by student's strengths
    const random = Math.random();
    let cumulativeWeight = 0;
    let selectedType = gameTypes[0].type;
    
    for (const game of gameTypes) {
      cumulativeWeight += game.weight / gameTypes.reduce((sum, g) => sum + g.weight, 0);
      if (random <= cumulativeWeight) {
        selectedType = game.type;
        break;
      }
    }
    
    // Base score with variance
    const baseScore = student.overallScore;
    const variance = 15; // ±15 points
    const score = Math.max(0, Math.min(100, baseScore + (Math.random() * variance * 2 - variance)));
    
    // Trend adjustment (declining students get worse scores over time, improving get better)
    let trendAdjustment = 0;
    if (student.trend === 'improving') {
      // Earlier games worse, recent games better
      trendAdjustment = ((totalGames - i) / totalGames) * 10 - 5;
    } else if (student.trend === 'declining') {
      // Earlier games better, recent games worse
      trendAdjustment = (i / totalGames) * 10 - 5;
    }
    
    const finalScore = Math.max(0, Math.min(100, Math.round(score + trendAdjustment)));
    
    // Environment: use home/classroom metrics if available
    let environment: 'home' | 'classroom';
    if (student.homeDataAvailable && student.homeMetrics && student.classroomMetrics) {
      const totalHomeGames = student.homeMetrics.gamesPlayed;
      const totalClassroomGames = student.classroomMetrics.gamesPlayed;
      const homeRatio = totalHomeGames / (totalHomeGames + totalClassroomGames);
      environment = Math.random() < homeRatio ? 'home' : 'classroom';
    } else if (student.homeDataAvailable) {
      environment = 'home';
    } else {
      environment = 'classroom';
    }
    
    results.push({
      id: `result-${student.id}-${i}`,
      childId: student.id,
      timestamp,
      environment,
      gameType: selectedType,
      gameId: `game-${selectedType}-${i}`,
      difficulty: baseScore > 80 ? 'hard' : baseScore > 60 ? 'medium' : 'easy',
      score: finalScore,
      accuracy: finalScore / 100,
      timeSpentSeconds: Math.round(student.avgTimePerSession * 60 + (Math.random() * 30 - 15)),
      totalAttempts: Math.max(1, Math.floor(3 - (finalScore / 50))),
      correctAttempts: Math.floor(finalScore / 50) + 1,
      hintsUsed: Math.max(0, Math.floor(3 - (finalScore / 33))),
      completedSession: finalScore > 30, // Low performers might not complete
    });
  }
  
  // Sort by timestamp (oldest first)
  return results.sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Convert RealisticStudent to StudentData format for Analytics/Reports
 */
export interface StudentDataWithResults {
  id: string;
  name: string;
  avatar: string;
  gameResults: GameResult[];
  // Additional fields for context
  group?: string;
  overallScore: number;
  trend: 'improving' | 'stable' | 'declining';
  status: 'on-track' | 'needs-help' | 'expert' | 'at-risk';
}

export function convertStudentToDataWithResults(student: RealisticStudent): StudentDataWithResults {
  return {
    id: student.id,
    name: student.name,
    avatar: student.avatar,
    gameResults: generateGameResultsFromStudent(student),
    group: student.group,
    overallScore: student.overallScore,
    trend: student.trend,
    status: student.status,
  };
}

/**
 * Convert all realistic students to StudentData format
 */
export function convertAllStudents(students: RealisticStudent[]): StudentDataWithResults[] {
  return students.map(convertStudentToDataWithResults);
}

/**
 * Get students needing attention based on realistic data
 */
export function getStudentsNeedingAttention(students: RealisticStudent[]): Array<{
  childId: string;
  reason: string;
}> {
  const needsAttention: Array<{ childId: string; reason: string }> = [];
  
  students.forEach(student => {
    // At-risk students
    if (student.status === 'at-risk') {
      needsAttention.push({
        childId: student.id,
        reason: 'Overall score below 50%',
      });
    }
    // Declining performance
    else if (student.trend === 'declining' && student.status !== 'expert') {
      needsAttention.push({
        childId: student.id,
        reason: 'Performance declining over time',
      });
    }
    // Low engagement (low sessions)
    else if (student.sessionsThisWeek < 2 && student.status !== 'expert') {
      needsAttention.push({
        childId: student.id,
        reason: 'Low engagement (< 2 sessions/week)',
      });
    }
    // No streak (might be losing interest)
    else if (student.streakDays === 0 && student.overallScore < 70) {
      needsAttention.push({
        childId: student.id,
        reason: 'No current learning streak',
      });
    }
  });
  
  return needsAttention;
}
