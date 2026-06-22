/**
 * Unified Student Metrics Service
 * 
 * THIS IS THE SINGLE SOURCE OF TRUTH for all student metrics.
 * All tabs (Students, Data, Stats, Reports) MUST use this service.
 * 
 * This eliminates data discrepancies by:
 * 1. Using authoritative scores from realisticMockData.ts
 * 2. Providing consistent rounding (no floating point errors)
 * 3. Allowing teacher overrides that persist across all views
 * 4. Supporting export with teacher-modified criteria
 * 
 * @see docs/TEACHER_DASHBOARD_QA_REPORT.md
 */

import { MOCK_STUDENTS, type RealisticStudent } from './realisticMockData';
import { RuleEngine } from '@/services/ruleEngine';
import { generateGameResultsFromStudent } from './mockDataConverter';

// ============================================================================
// TYPES
// ============================================================================

export interface UnifiedStudentMetrics {
  // Student Identity
  id: string;
  name: string;
  avatar: string;
  age: number;
  grade: string;
  group?: string;
  
  // AUTHORITATIVE Scores (from realisticMockData.ts)
  cognitive: number;      // 0-100
  eq: number;             // 0-100
  logic: number;          // 0-100
  behavioral: number;     // 0-100
  overall: number;        // 0-100 (calculated as average)
  
  // Performance Indicators
  trend: 'improving' | 'stable' | 'declining';
  status: 'expert' | 'on-track' | 'needs-help' | 'at-risk';
  
  // Engagement Metrics
  sessionsThisWeek: number;
  totalGamesPlayed: number;
  avgTimePerSession: number;
  streakDays: number;
  lastActivity: Date;
  
  // Environment Comparison (if available)
  homeMetrics?: {
    gamesPlayed: number;
    avgScore: number;
    totalTime: number;
  };
  classroomMetrics?: {
    gamesPlayed: number;
    avgScore: number;
    totalTime: number;
  };
  
  // Consent Status
  consentStatus: 'granted' | 'pending' | 'denied' | 'not-requested';
  homeDataAvailable: boolean;
}

export interface RuleEngineConfig {
  // Weight configuration (default: equal weights)
  weights: {
    cognitive: number;
    eq: number;
    logic: number;
    behavioral: number;
  };
  
  // Status thresholds
  thresholds: {
    expert: number;        // >= this = expert
    onTrack: number;       // >= this = on-track
    needsHelp: number;     // >= this = needs-help
    atRisk: number;        // < this = at-risk
  };
  
  // Attention flags
  attentionCriteria: {
    lowScoreThreshold: number;      // Overall < this triggers attention
    decliningTrend: boolean;         // Declining trend triggers attention
    lowEngagementSessions: number;   // Sessions/week < this triggers attention
    noStreakWithLowScore: number;    // Streak=0 and score < this triggers attention
  };
}

// Default configuration
export const DEFAULT_RULE_CONFIG: RuleEngineConfig = {
  weights: {
    cognitive: 0.25,
    eq: 0.25,
    logic: 0.25,
    behavioral: 0.25,
  },
  thresholds: {
    expert: 80,
    onTrack: 60,
    needsHelp: 40,
    atRisk: 0,
  },
  attentionCriteria: {
    lowScoreThreshold: 50,
    decliningTrend: true,
    lowEngagementSessions: 2,
    noStreakWithLowScore: 70,
  },
};

// ============================================================================
// UNIFIED METRICS SERVICE
// ============================================================================

class UnifiedMetricsService {
  private config: RuleEngineConfig;
  private teacherOverrides: Map<string, Partial<RuleEngineConfig>> = new Map();
  
  constructor(config: RuleEngineConfig = DEFAULT_RULE_CONFIG) {
    this.config = { ...config };
  }
  
  /**
   * Get configuration (with optional teacher overrides)
   */
  getConfig(teacherId?: string): RuleEngineConfig {
    if (teacherId && this.teacherOverrides.has(teacherId)) {
      const overrides = this.teacherOverrides.get(teacherId)!;
      return this.mergeConfig(this.config, overrides);
    }
    return { ...this.config };
  }
  
  /**
   * Set teacher-specific overrides
   */
  setTeacherOverrides(teacherId: string, overrides: Partial<RuleEngineConfig>): void {
    this.teacherOverrides.set(teacherId, overrides);
  }
  
  /**
   * Clear teacher overrides (restore defaults)
   */
  clearTeacherOverrides(teacherId: string): void {
    this.teacherOverrides.delete(teacherId);
  }
  
  /**
   * Check if teacher has custom overrides
   */
  hasTeacherOverrides(teacherId: string): boolean {
    return this.teacherOverrides.has(teacherId);
  }
  
  /**
   * Convert RealisticStudent to UnifiedStudentMetrics
   * This is the SINGLE conversion point - no other conversions allowed!
   */
  convertStudent(student: RealisticStudent, teacherId?: string): UnifiedStudentMetrics {
    const config = this.getConfig(teacherId);

    // Generate game results for this student (synthetic but consistent)
    const gameResults = generateGameResultsFromStudent(student);

    // Use the Rule Engine to calculate detailed metrics
    const metrics = RuleEngine.calculateChildMetrics(student.id, gameResults);

    // Calculate environment metrics (home vs classroom)
    const env = RuleEngine.calculateEnvironmentMetrics(student.id, gameResults);

    // Derive overall and status from rule engine metrics
    const overallScore = Math.round(metrics.overallScore);

    // Determine status using configured thresholds
    let status: UnifiedStudentMetrics['status'] = student.status;
    if (overallScore >= config.thresholds.expert) status = 'expert';
    else if (overallScore >= config.thresholds.onTrack) status = 'on-track';
    else if (overallScore >= config.thresholds.needsHelp) status = 'needs-help';
    else status = 'at-risk';

    return {
      id: student.id,
      name: student.name,
      avatar: student.avatar,
      age: student.age,
      grade: student.grade,
      group: student.group,

      // Use rule engine-calculated scores (rounded)
      cognitive: Math.round(metrics.cognitive.overall.score),
      eq: Math.round(metrics.eq.overall.score),
      logic: Math.round(metrics.cognitive.logicalReasoning.score),
      behavioral: Math.round(metrics.behavioral.overall.score),
      overall: overallScore,

      // Use authoritative trend from realistic mock data when available to avoid
      // randomized fluctuations from synthetic game generation. Fall back to
      // the rule engine's calculated trend if the source doesn't provide one.
      trend: (student.trend as UnifiedStudentMetrics['trend']) || metrics.overallTrend,
      status,

      sessionsThisWeek: student.sessionsThisWeek,
      totalGamesPlayed: student.totalGamesPlayed,
      avgTimePerSession: student.avgTimePerSession,
      streakDays: student.streakDays,
      lastActivity: student.lastActivity,

      homeMetrics: env.home ? {
        gamesPlayed: env.home.cognitive.overall.dataPoints || student.homeMetrics?.gamesPlayed || 0,
        avgScore: Math.round(env.home.overallScore || student.homeMetrics?.avgScore || 0),
        totalTime: student.homeMetrics?.totalTime || 0,
      } : undefined,

      classroomMetrics: env.classroom ? {
        gamesPlayed: env.classroom.cognitive.overall.dataPoints || student.classroomMetrics?.gamesPlayed || 0,
        avgScore: Math.round(env.classroom.overallScore || student.classroomMetrics?.avgScore || 0),
        totalTime: student.classroomMetrics?.totalTime || 0,
      } : undefined,

      consentStatus: student.consentStatus,
      homeDataAvailable: student.homeDataAvailable,
    };
  }
  
  /**
   * Get all students with unified metrics
   */
  getAllStudents(teacherId?: string): UnifiedStudentMetrics[] {
    return MOCK_STUDENTS.map(s => this.convertStudent(s, teacherId));
  }
  
  /**
   * Get single student by ID
   */
  getStudentById(studentId: string, teacherId?: string): UnifiedStudentMetrics | undefined {
    const student = MOCK_STUDENTS.find(s => s.id === studentId);
    if (!student) return undefined;
    return this.convertStudent(student, teacherId);
  }
  
  /**
   * Get students by name search
   */
  searchStudents(query: string, teacherId?: string): UnifiedStudentMetrics[] {
    const lowerQuery = query.toLowerCase();
    return MOCK_STUDENTS
      .filter(s => s.name.toLowerCase().includes(lowerQuery))
      .map(s => this.convertStudent(s, teacherId));
  }
  
  /**
   * Get students sorted alphabetically
   */
  getStudentsSortedByName(teacherId?: string): UnifiedStudentMetrics[] {
    return this.getAllStudents(teacherId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  /**
   * Get students needing attention
   */
  getStudentsNeedingAttention(teacherId?: string): Array<{
    student: UnifiedStudentMetrics;
    reason: string;
  }> {
    const config = this.getConfig(teacherId);
    const students = this.getAllStudents(teacherId);
    const needsAttention: Array<{ student: UnifiedStudentMetrics; reason: string }> = [];
    
    students.forEach(student => {
      // At-risk students (low overall score)
      if (student.overall < config.attentionCriteria.lowScoreThreshold) {
        needsAttention.push({
          student,
          reason: `Overall score below ${config.attentionCriteria.lowScoreThreshold}%`,
        });
      }
      // Declining performance
      else if (config.attentionCriteria.decliningTrend && 
               student.trend === 'declining' && 
               student.status !== 'expert') {
        needsAttention.push({
          student,
          reason: 'Performance declining over time',
        });
      }
      // Low engagement
      else if (student.sessionsThisWeek < config.attentionCriteria.lowEngagementSessions && 
               student.status !== 'expert') {
        needsAttention.push({
          student,
          reason: `Low engagement (< ${config.attentionCriteria.lowEngagementSessions} sessions/week)`,
        });
      }
      // No streak with low score
      else if (student.streakDays === 0 && 
               student.overall < config.attentionCriteria.noStreakWithLowScore) {
        needsAttention.push({
          student,
          reason: 'No current learning streak',
        });
      }
    });
    
    return needsAttention;
  }
  
  /**
   * Calculate overall score using weighted average
   */
  calculateOverall(
    cognitive: number,
    eq: number,
    logic: number,
    behavioral: number,
    weights: RuleEngineConfig['weights']
  ): number {
    const weighted = 
      cognitive * weights.cognitive +
      eq * weights.eq +
      logic * weights.logic +
      behavioral * weights.behavioral;
    
    // Normalize by total weight
    const totalWeight = weights.cognitive + weights.eq + weights.logic + weights.behavioral;
    
    return weighted / totalWeight;
  }
  
  /**
   * Get calculation breakdown for teacher help
   */
  getCalculationBreakdown(studentId: string, teacherId?: string): {
    student: UnifiedStudentMetrics;
    config: RuleEngineConfig;
    calculation: {
      cognitive: { score: number; weight: number; weighted: number };
      eq: { score: number; weight: number; weighted: number };
      logic: { score: number; weight: number; weighted: number };
      behavioral: { score: number; weight: number; weighted: number };
      totalWeight: number;
      rawTotal: number;
      finalOverall: number;
    };
    statusDetermination: {
      score: number;
      thresholds: RuleEngineConfig['thresholds'];
      assignedStatus: string;
    };
  } | null {
    const student = this.getStudentById(studentId, teacherId);
    if (!student) return null;
    
    const config = this.getConfig(teacherId);
    const weights = config.weights;
    
    const calculation = {
      cognitive: { 
        score: student.cognitive, 
        weight: weights.cognitive, 
        weighted: student.cognitive * weights.cognitive 
      },
      eq: { 
        score: student.eq, 
        weight: weights.eq, 
        weighted: student.eq * weights.eq 
      },
      logic: { 
        score: student.logic, 
        weight: weights.logic, 
        weighted: student.logic * weights.logic 
      },
      behavioral: { 
        score: student.behavioral, 
        weight: weights.behavioral, 
        weighted: student.behavioral * weights.behavioral 
      },
      totalWeight: weights.cognitive + weights.eq + weights.logic + weights.behavioral,
      rawTotal: 0,
      finalOverall: 0,
    };
    
    calculation.rawTotal = 
      calculation.cognitive.weighted + 
      calculation.eq.weighted + 
      calculation.logic.weighted + 
      calculation.behavioral.weighted;
    
    calculation.finalOverall = Math.round(calculation.rawTotal / calculation.totalWeight);
    
    // Determine status based on thresholds
    let assignedStatus: string;
    if (calculation.finalOverall >= config.thresholds.expert) {
      assignedStatus = 'expert';
    } else if (calculation.finalOverall >= config.thresholds.onTrack) {
      assignedStatus = 'on-track';
    } else if (calculation.finalOverall >= config.thresholds.needsHelp) {
      assignedStatus = 'needs-help';
    } else {
      assignedStatus = 'at-risk';
    }
    
    return {
      student,
      config,
      calculation,
      statusDetermination: {
        score: calculation.finalOverall,
        thresholds: config.thresholds,
        assignedStatus,
      },
    };
  }
  
  /**
   * Generate report data for a student
   */
  generateReport(
    studentId: string, 
    teacherId?: string,
    period: '7' | '30' | '90' = '30'
  ): {
    student: UnifiedStudentMetrics;
    institution: string;
    className: string;
    generatedAt: Date;
    period: string;
    breakdown: ReturnType<UnifiedMetricsService['getCalculationBreakdown']>;
    teacherModified: boolean;
  } | null {
    const breakdown = this.getCalculationBreakdown(studentId, teacherId);
    if (!breakdown) return null;
    
    return {
      student: breakdown.student,
      institution: "St. Mary's International School",
      className: 'Grade 5-B',
      generatedAt: new Date(),
      period: `Last ${period} days`,
      breakdown,
      teacherModified: teacherId ? this.hasTeacherOverrides(teacherId) : false,
    };
  }
  
  // ============================================================================
  // PRIVATE HELPERS
  // ============================================================================
  
  private mergeConfig(base: RuleEngineConfig, overrides: Partial<RuleEngineConfig>): RuleEngineConfig {
    return {
      weights: { ...base.weights, ...overrides.weights },
      thresholds: { ...base.thresholds, ...overrides.thresholds },
      attentionCriteria: { ...base.attentionCriteria, ...overrides.attentionCriteria },
    };
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const unifiedMetricsService = new UnifiedMetricsService();

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

/**
 * Get all students with consistent metrics (use in all tabs)
 */
export function getAllUnifiedStudents(teacherId?: string): UnifiedStudentMetrics[] {
  return unifiedMetricsService.getAllStudents(teacherId);
}

/**
 * Get student by ID (use in all tabs)
 */
export function getUnifiedStudentById(studentId: string, teacherId?: string): UnifiedStudentMetrics | undefined {
  return unifiedMetricsService.getStudentById(studentId, teacherId);
}

/**
 * Search students by name
 */
export function searchUnifiedStudents(query: string, teacherId?: string): UnifiedStudentMetrics[] {
  return unifiedMetricsService.searchStudents(query, teacherId);
}

/**
 * Get students sorted alphabetically (for Reports tab)
 */
export function getStudentsSortedAlphabetically(teacherId?: string): UnifiedStudentMetrics[] {
  return unifiedMetricsService.getStudentsSortedByName(teacherId);
}

/**
 * Get students needing attention (for Stats tab)
 */
export function getUnifiedStudentsNeedingAttention(teacherId?: string): Array<{
  student: UnifiedStudentMetrics;
  reason: string;
}> {
  return unifiedMetricsService.getStudentsNeedingAttention(teacherId);
}

/**
 * Get calculation breakdown for Teacher Help
 */
export function getStudentCalculationBreakdown(studentId: string, teacherId?: string) {
  return unifiedMetricsService.getCalculationBreakdown(studentId, teacherId);
}

/**
 * Generate report for a student
 */
export function generateStudentReport(studentId: string, teacherId?: string, period?: '7' | '30' | '90') {
  return unifiedMetricsService.generateReport(studentId, teacherId, period);
}

/**
 * Set teacher-specific rule configuration
 */
export function setTeacherRuleConfig(teacherId: string, config: Partial<RuleEngineConfig>): void {
  unifiedMetricsService.setTeacherOverrides(teacherId, config);
}

/**
 * Reset teacher configuration to defaults
 */
export function resetTeacherRuleConfig(teacherId: string): void {
  unifiedMetricsService.clearTeacherOverrides(teacherId);
}

/**
 * Get current rule configuration
 */
export function getRuleConfig(teacherId?: string): RuleEngineConfig {
  return unifiedMetricsService.getConfig(teacherId);
}
