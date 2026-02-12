import presetsJson from '../data/featureDomainWeights.json';
import { subSkillEvaluator } from '@/services/ruleEngine/SubSkillEvaluator';
import type { GameResult } from '@/services/ruleEngine/types';
import type { SubSkillMetricScore, SubSkillScores, ExtendedChildMetrics } from '@pequemente/shared/types/skills';
import type { MainSkillId, SubSkillId } from '@/config/skillsConfig';

export type Domain = 'Cog' | 'EQ' | 'Beh';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';
export type GameModeId = 'think-feel' | 'logic-detectives' | 'language-games' | 'spanish-sudoku';

export interface FeatureWeights { [domain: string]: number }
export interface Preset {
  profile: { [K in Domain]?: number };
  features: { [feature: string]: FeatureWeights };
}

/**
 * Performance tracking for rule engine - measures how child is doing
 */
export interface PerformanceData {
  userId: string;
  sessionId: string;
  gameMode: GameModeId;
  difficulty: DifficultyLevel;
  questionId: string;

  // Core metrics
  attempts: number; // How many tries to get it right
  timeToComplete: number; // milliseconds
  efficiency: number; // 0-1 scale (1 = perfect, 0 = failed)
  planningTime: number; // Time before first action (milliseconds)
  hintsUsed: number;
  optionsExamined: number; // How many choices they looked at
  totalOptions: number; // Total choices available
  correct: boolean;

  // Context
  timestamp: number;
  ageAtPlay: number;
}

/**
 * Detected thinking patterns
 */
export interface DetectedPattern {
  type: 'rushing' | 'systematic-comparison' | 'resource-awareness' | 'strategy-consistency' | 'random-guessing';
  confidence: number; // 0-1
  intervention?: 'reflection-gate' | 'hint-prompt' | 'pause-and-think' | 'example-demo';
  message: string;
  milestone?: boolean; // Is this a positive milestone worth celebrating?
}

/**
 * Difficulty recommendation from rule engine
 */
export interface DifficultyRecommendation {
  recommendation: 'level-up' | 'level-down' | 'add-scaffolding' | 'continue' | 'skip-ahead';
  targetDifficulty: DifficultyLevel;
  reason: string;
  confidence: number; // 0-1
  scaffolding?: string[]; // e.g., ['enable-hints', 'show-examples', 'reduce-options']
}

export class RuleEngine {
  private presets: { [ageRange: string]: Preset };
  private selected?: { ageRange: string; preset: Preset; aggregates: Record<Domain, number> };

  // teacherOverrides[teacherId][ageRange] = Partial<Preset>
  private teacherOverrides: Record<string, Record<string, Partial<Preset>>> = {};
  private readonly storageKey = 'ruleEngine_teacher_overrides_v1';

  constructor(presetsFile: any) {
    this.presets = (presetsFile && presetsFile.ageGroups) || {};
    this.loadOverrides();
  }

  // -------------------- persistence for overrides --------------------
  private loadOverrides() {
    try {
      const raw = (typeof window !== 'undefined' && window.localStorage) ? window.localStorage.getItem(this.storageKey) : null;
      if (raw) this.teacherOverrides = JSON.parse(raw);
    } catch (e) {
      // ignore parse errors
      this.teacherOverrides = {};
    }
  }

  private saveOverrides() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.teacherOverrides));
      }
    } catch (e) {
      // ignore quota errors
    }
  }

  // -------------------- preset access --------------------
  getAgeRanges(): string[] {
    return Object.keys(this.presets);
  }

  getPreset(ageRange: string): Preset | undefined {
    return this.presets[ageRange];
  }

  // Get the effective preset for a teacher (merges override on top of default)
  getPresetForTeacher(ageRange: string, teacherId?: string): Preset | undefined {
    const base = this.getPreset(ageRange);
    if (!base) return undefined;
    if (!teacherId) return base;
    const override = this.getTeacherOverride(teacherId, ageRange);
    if (!override) return base;
    // shallow merge: profile and features
    const merged: Preset = {
      profile: { ...(base.profile || {}), ...(override.profile || {}) } as Preset['profile'],
      features: { ...(base.features || {}) } as Preset['features']
    };
    // if override.features provided, merge each feature entry (replace or merge keys)
    if (override.features) {
      for (const [fname, fval] of Object.entries(override.features)) {
        const existing = merged.features[fname] || {};
        merged.features[fname] = { ...(existing as FeatureWeights), ...(fval as FeatureWeights) };
      }
    }
    return merged;
  }

  computeAggregates(ageRange: string): Record<Domain, number> | undefined {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const totals: Record<Domain, number> = { Cog: 0, EQ: 0, Beh: 0 };
    for (const feat of Object.values(preset.features)) {
      for (const d of Object.keys(totals) as Domain[]) {
        const v = (feat as any)[d];
        if (typeof v === 'number') totals[d] += v;
      }
    }
    return totals;
  }

  // teacher-aware compute
  computeAggregatesForTeacher(ageRange: string, teacherId?: string): Record<Domain, number> | undefined {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const totals: Record<Domain, number> = { Cog: 0, EQ: 0, Beh: 0 };
    for (const feat of Object.values(preset.features)) {
      for (const d of Object.keys(totals) as Domain[]) {
        const v = (feat as any)[d];
        if (typeof v === 'number') totals[d] += v;
      }
    }
    return totals;
  }

  verifyAgainstProfile(ageRange: string) {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const aggregates = this.computeAggregates(ageRange)!;
    const sum = (Object.values(aggregates) as number[]).reduce((a, b) => a + b, 0) || 1;
    const aggPct: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / sum) * 100),
      EQ: Math.round((aggregates.EQ / sum) * 100),
      Beh: Math.round((aggregates.Beh / sum) * 100)
    };
    const diffs: Record<Domain, number> = {
      Cog: (preset.profile.Cog || 0) - aggPct.Cog,
      EQ: (preset.profile.EQ || 0) - aggPct.EQ,
      Beh: (preset.profile.Beh || 0) - aggPct.Beh
    };
    return { profile: preset.profile, aggregates: aggPct, diffs };
  }

  // teacher-aware verify
  verifyAgainstProfileForTeacher(ageRange: string, teacherId?: string) {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const aggregates = this.computeAggregatesForTeacher(ageRange, teacherId)!;
    const sum = (Object.values(aggregates) as number[]).reduce((a, b) => a + b, 0) || 1;
    const aggPct: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / sum) * 100),
      EQ: Math.round((aggregates.EQ / sum) * 100),
      Beh: Math.round((aggregates.Beh / sum) * 100)
    };
    const diffs: Record<Domain, number> = {
      Cog: (preset.profile.Cog || 0) - aggPct.Cog,
      EQ: (preset.profile.EQ || 0) - aggPct.EQ,
      Beh: (preset.profile.Beh || 0) - aggPct.Beh
    };
    return { profile: preset.profile, aggregates: aggPct, diffs };
  }

  selectPreset(ageRange: string) {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const aggregates = this.computeAggregates(ageRange)!;
    const total = aggregates.Cog + aggregates.EQ + aggregates.Beh || 1;
    const normalized: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / total) * 100),
      EQ: Math.round((aggregates.EQ / total) * 100),
      Beh: Math.round((aggregates.Beh / total) * 100)
    };
    this.selected = { ageRange, preset, aggregates: normalized };
    return this.selected;
  }

  // teacher-aware selection (respects override)
  selectPresetForTeacher(ageRange: string, teacherId?: string) {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const aggregates = this.computeAggregatesForTeacher(ageRange, teacherId)!;
    const total = aggregates.Cog + aggregates.EQ + aggregates.Beh || 1;
    const normalized: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / total) * 100),
      EQ: Math.round((aggregates.EQ / total) * 100),
      Beh: Math.round((aggregates.Beh / total) * 100)
    };
    this.selected = { ageRange, preset, aggregates: normalized };
    return this.selected;
  }

  getSelected() {
    return this.selected;
  }

  // -------------------- teacher override API --------------------
  getTeacherOverride(teacherId: string, ageRange: string): Partial<Preset> | undefined {
    return (this.teacherOverrides[teacherId] && this.teacherOverrides[teacherId][ageRange]) || undefined;
  }

  getAllOverridesForTeacher(teacherId: string): Record<string, Partial<Preset>> {
    return this.teacherOverrides[teacherId] || {};
  }

  saveTeacherOverride(teacherId: string, ageRange: string, override: Partial<Preset>) {
    if (!this.teacherOverrides[teacherId]) this.teacherOverrides[teacherId] = {};
    // shallow assign
    this.teacherOverrides[teacherId][ageRange] = override;
    this.saveOverrides();
  }

  clearTeacherOverride(teacherId: string, ageRange: string) {
    if (this.teacherOverrides[teacherId]) {
      delete this.teacherOverrides[teacherId][ageRange];
      if (Object.keys(this.teacherOverrides[teacherId]).length === 0) delete this.teacherOverrides[teacherId];
      this.saveOverrides();
    }
  }

  // ==================== PERFORMANCE TRACKING & ADAPTIVE DIFFICULTY ====================

  /**
   * Helper: Calculate average of numbers
   */
  private average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  }

  /**
   * Get next difficulty level
   */
  private getNextDifficulty(current: DifficultyLevel, skip: number = 1): DifficultyLevel {
    const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
    const currentIndex = levels.indexOf(current);
    const nextIndex = Math.min(currentIndex + skip, levels.length - 1);
    return levels[nextIndex];
  }

  /**
   * Get previous difficulty level
   */
  private getPreviousDifficulty(current: DifficultyLevel): DifficultyLevel {
    const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
    const currentIndex = levels.indexOf(current);
    const prevIndex = Math.max(currentIndex - 1, 0);
    return levels[prevIndex];
  }

  /**
   * Determine next difficulty based on recent performance
   * This is the core adaptive difficulty algorithm per Rule Engine spec
   */
  public determineNextDifficulty(
    userId: string,
    currentDifficulty: DifficultyLevel,
    performanceHistory: PerformanceData[],
    age: number
  ): DifficultyRecommendation {
    if (performanceHistory.length < 3) {
      return {
        recommendation: 'continue',
        targetDifficulty: currentDifficulty,
        reason: 'Not enough data yet (need 3+ attempts)',
        confidence: 0.5
      };
    }

    const recent5 = performanceHistory.slice(-5);
    const avgAttempts = this.average(recent5.map(p => p.attempts));
    const avgEfficiency = this.average(recent5.map(p => p.efficiency));
    const avgPlanningTime = this.average(recent5.map(p => p.planningTime));

    // MASTERY DETECTED - Level up!
    if (avgAttempts < 1.5 && avgEfficiency > 0.9) {
      // Older kids showing mastery can skip ahead faster
      const skipAmount = age >= 14 ? 2 : 1;
      const targetDifficulty = this.getNextDifficulty(currentDifficulty, skipAmount);

      // If already at max, stay there
      if (targetDifficulty === currentDifficulty) {
        return {
          recommendation: 'continue',
          targetDifficulty: currentDifficulty,
          reason: 'Already at highest difficulty - maintaining excellence!',
          confidence: 0.95
        };
      }

      return {
        recommendation: age >= 14 && skipAmount === 2 ? 'skip-ahead' : 'level-up',
        targetDifficulty,
        reason: `Demonstrating mastery (${Math.round(avgEfficiency * 100)}% efficiency, ${avgAttempts.toFixed(1)} avg attempts)`,
        confidence: 0.95
      };
    }

    // STRUGGLING - Add scaffolding or level down
    if (avgAttempts > 4 && avgEfficiency < 0.5) {
      // If already at easy, add scaffolding
      if (currentDifficulty === 'easy') {
        return {
          recommendation: 'add-scaffolding',
          targetDifficulty: currentDifficulty,
          scaffolding: ['enable-hints-earlier', 'show-examples', 'reduce-options', 'slow-down-prompts'],
          reason: 'Struggling at easy level - adding support',
          confidence: 0.85
        };
      }

      // Otherwise suggest leveling down
      return {
        recommendation: 'level-down',
        targetDifficulty: this.getPreviousDifficulty(currentDifficulty),
        reason: `Struggling (${Math.round(avgEfficiency * 100)}% efficiency, ${avgAttempts.toFixed(1)} avg attempts)`,
        confidence: 0.85
      };
    }

    // OPTIMAL CHALLENGE ZONE - Continue
    return {
      recommendation: 'continue',
      targetDifficulty: currentDifficulty,
      reason: `In optimal learning zone (${Math.round(avgEfficiency * 100)}% efficiency)`,
      confidence: 0.90
    };
  }

  /**
   * Detect thinking patterns (per Rule Engine Algorithms spec)
   */
  public detectPatterns(
    userId: string,
    recentActions: PerformanceData[]
  ): DetectedPattern[] {
    if (recentActions.length < 5) return [];

    const patterns: DetectedPattern[] = [];
    const recent5 = recentActions.slice(-5);

    // ===== RUSHING PATTERN (ages 8+) =====
    const avgPlanningTime = this.average(recent5.map(a => a.planningTime));
    const failureRate = recent5.filter(a => !a.correct).length / recent5.length;

    if (avgPlanningTime < 10000 && failureRate >= 0.6) {
      patterns.push({
        type: 'rushing',
        confidence: 0.85,
        intervention: 'reflection-gate',
        message: "You've been choosing quickly. Let's compare fast vs careful planning.",
        milestone: false
      });
    }

    // ===== SYSTEMATIC COMPARISON (ages 8+) =====
    const systematicCount = recent5.filter(a =>
      a.optionsExamined >= (a.totalOptions - 1) // Examined all or all-but-one options
    ).length;

    if (systematicCount / recent5.length >= 0.7) {
      patterns.push({
        type: 'systematic-comparison',
        confidence: 0.90,
        message: "You're now systematically comparing options before deciding—great planning skill!",
        milestone: true
      });
    }

    // ===== RANDOM GUESSING =====
    const quickChoices = recent5.filter(a => a.planningTime < 3000); // Less than 3 seconds
    const lowExamination = recent5.filter(a => a.optionsExamined <= 1); // Only looked at 1 option

    if (quickChoices.length >= 4 && lowExamination.length >= 3) {
      patterns.push({
        type: 'random-guessing',
        confidence: 0.80,
        intervention: 'pause-and-think',
        message: "Try taking more time to think about each choice before selecting.",
        milestone: false
      });
    }

    return patterns;
  }

  /**
   * Get available difficulties based on age and performance
   * Implements the "hide easy for older kids unless struggling" logic
   */
  public getAvailableDifficulties(
    age: number,
    performanceHistory: PerformanceData[]
  ): DifficultyLevel[] {
    const base: DifficultyLevel[] = ['easy'];

    // Young kids (3-7): Start with easy, unlock as they master
    if (age <= 7) {
      // Only unlock medium if they've mastered easy
      if (performanceHistory.length >= 5) {
        const recentEasy = performanceHistory
          .filter(p => p.difficulty === 'easy')
          .slice(-5);
        const avgEfficiency = this.average(recentEasy.map(p => p.efficiency));
        if (avgEfficiency > 0.85) {
          base.push('medium');
        }
      }
      return base;
    }

    // Ages 8-10: Easy + Medium visible, Hard unlocks with mastery
    if (age <= 10) {
      base.push('medium');
      if (performanceHistory.length >= 5) {
        const recentMedium = performanceHistory
          .filter(p => p.difficulty === 'medium')
          .slice(-5);
        const avgEfficiency = this.average(recentMedium.map(p => p.efficiency));
        if (avgEfficiency > 0.80) {
          base.push('hard');
        }
      }
      return base;
    }

    // Ages 11-13: Show Medium + Hard, hide Easy unless struggling
    if (age <= 13) {
      const recentFailures = performanceHistory.slice(-5).filter(p => p.efficiency < 0.5).length;
      if (recentFailures >= 3) {
        // Unlock easy for remediation
        return ['easy', 'medium', 'hard'];
      }
      return ['medium', 'hard'];
    }

    // Ages 14+: Show Hard + Expert, hide Easy/Medium unless struggling
    const recentFailures = performanceHistory.slice(-5).filter(p => p.efficiency < 0.5).length;
    if (recentFailures >= 3) {
      // Unlock all levels if struggling
      return ['easy', 'medium', 'hard', 'expert'];
    }
    return ['hard', 'expert'];
  }

  /**
   * Track performance data (to be called after each question)
   * In production, this would save to Firebase/database
   */
  public trackPerformance(data: PerformanceData): void {
    // For now, just log it (in production, save to Firestore)
    console.log('[RuleEngine] Performance tracked:', {
      user: data.userId,
      mode: data.gameMode,
      difficulty: data.difficulty,
      efficiency: data.efficiency,
      attempts: data.attempts,
      correct: data.correct
    });

    // TODO: Save to Firestore in production
    // await firestore.collection('performance').add(data);
  }

  // ==================== CROSS-AGE-BAND ADAPTIVE RECOMMENDATIONS ====================

  /**
   * Get age band recommendation based on child's age
   */
  private getAgeBandForAge(age: number): string {
    if (age <= 5) return '3-5';
    if (age <= 7) return '5-7';
    if (age <= 10) return '8-10';
    if (age <= 13) return '11-13';
    return '14-17';
  }

  /**
   * Get previous age band (for when child struggles)
   */
  private getPreviousAgeBand(currentAgeBand: string): string | null {
    const ageBands = ['3-5', '5-7', '8-10', '11-13', '14-17'];
    const currentIndex = ageBands.indexOf(currentAgeBand);
    if (currentIndex <= 0) return null; // Already at youngest
    return ageBands[currentIndex - 1];
  }

  /**
   * Cross-Age-Band Recommendation System
   * If a child struggles at their age-appropriate level, suggest content from younger age bands
   *
   * Example: 10-year-old struggling at "8-10 Medium" → suggest "5-7 Hard" or "8-10 Easy"
   */
  public recommendContentForStruggling(
    childAge: number,
    currentAgeBand: string,
    currentDifficulty: DifficultyLevel,
    performanceHistory: PerformanceData[]
  ): {
    recommendation: string;
    targetAgeBand: string;
    targetDifficulty: DifficultyLevel;
    reason: string;
    confidence: number;
  } {
    if (performanceHistory.length < 5) {
      return {
        recommendation: 'continue',
        targetAgeBand: currentAgeBand,
        targetDifficulty: currentDifficulty,
        reason: 'Not enough performance data yet',
        confidence: 0.5
      };
    }

    const recent5 = performanceHistory.slice(-5);
    const avgAttempts = this.average(recent5.map(p => p.attempts));
    const avgEfficiency = this.average(recent5.map(p => p.efficiency));
    const failureRate = recent5.filter(p => !p.correct).length / recent5.length;

    // CASE 1: Child is doing well - continue at current level
    if (avgEfficiency >= 0.7 && avgAttempts <= 2) {
      return {
        recommendation: 'continue',
        targetAgeBand: currentAgeBand,
        targetDifficulty: currentDifficulty,
        reason: `Good progress at age ${currentAgeBand} level`,
        confidence: 0.9
      };
    }

    // CASE 2: Mild struggling - try easier difficulty in same age band
    if (avgEfficiency >= 0.4 && avgEfficiency < 0.7 && currentDifficulty !== 'easy') {
      return {
        recommendation: 'easier-same-age',
        targetAgeBand: currentAgeBand,
        targetDifficulty: this.getPreviousDifficulty(currentDifficulty),
        reason: `Needs easier content at ${currentAgeBand} level`,
        confidence: 0.85
      };
    }

    // CASE 3: Severe struggling - drop to younger age band
    if (avgEfficiency < 0.4 || failureRate >= 0.6 || avgAttempts > 4) {
      const previousAgeBand = this.getPreviousAgeBand(currentAgeBand);

      if (!previousAgeBand) {
        // Already at youngest age band - add heavy scaffolding
        return {
          recommendation: 'add-scaffolding',
          targetAgeBand: currentAgeBand,
          targetDifficulty: 'easy',
          reason: 'At youngest age band - adding maximum support',
          confidence: 0.8
        };
      }

      // Move to younger age band at hard level
      // Example: 10-year-old struggling at "8-10 Easy" → try "5-7 Hard"
      return {
        recommendation: 'younger-age-band',
        targetAgeBand: previousAgeBand,
        targetDifficulty: 'hard', // Start at hard in younger band to maintain challenge
        reason: `Age ${currentAgeBand} content too advanced - trying ${previousAgeBand} content at harder level`,
        confidence: 0.9
      };
    }

    // Default: continue
    return {
      recommendation: 'continue',
      targetAgeBand: currentAgeBand,
      targetDifficulty: currentDifficulty,
      reason: 'Performance within acceptable range',
      confidence: 0.7
    };
  }

  /**
   * Get starting difficulty for a child based on their age
   * This is called when a new profile is created
   */
  public getStartingDifficultyForAge(age: number): {
    ageBand: string;
    difficulty: DifficultyLevel;
    reason: string;
  } {
    const ageBand = this.getAgeBandForAge(age);

    // Very young kids (3-5) always start at easy
    if (age <= 5) {
      return {
        ageBand: '3-5',
        difficulty: 'easy',
        reason: 'Young children start with simple, foundational content'
      };
    }

    // Ages 5-7: Start at easy
    if (age <= 7) {
      return {
        ageBand: '5-7',
        difficulty: 'easy',
        reason: 'Building confidence with age-appropriate easy content'
      };
    }

    // Ages 8-10: Start at easy-medium
    if (age <= 10) {
      return {
        ageBand: '8-10',
        difficulty: 'easy',
        reason: 'Starting at easy to assess baseline, will quickly adapt'
      };
    }

    // Ages 11-13: Start at medium
    if (age <= 13) {
      return {
        ageBand: '11-13',
        difficulty: 'medium',
        reason: 'Preteens start at medium with option to adjust'
      };
    }

    // Ages 14+: Start at medium-hard
    return {
      ageBand: '14-17',
      difficulty: 'medium',
      reason: 'Teens start at medium, adapt to hard/expert based on performance'
    };
  }

  /**
   * Comprehensive recommendation that considers both difficulty and age band
   * This is the main method to call for adaptive content selection
   */
  public getAdaptiveRecommendation(
    childAge: number,
    performanceHistory: PerformanceData[]
  ): {
    action: 'continue' | 'level-up' | 'level-down' | 'change-age-band' | 'add-scaffolding';
    targetAgeBand: string;
    targetDifficulty: DifficultyLevel;
    reason: string;
    message: string; // User-friendly message for parents/teachers
  } {
    // Get initial starting point based on age
    const initialLevel = this.getStartingDifficultyForAge(childAge);

    // If no performance history, use initial level
    if (performanceHistory.length === 0) {
      return {
        action: 'continue',
        targetAgeBand: initialLevel.ageBand,
        targetDifficulty: initialLevel.difficulty,
        reason: initialLevel.reason,
        message: `Starting ${childAge}-year-old at ${initialLevel.ageBand} age band, ${initialLevel.difficulty} difficulty`
      };
    }

    // Get current level from most recent performance
    const mostRecent = performanceHistory[performanceHistory.length - 1];
    const currentAgeBand = this.getAgeBandForAge(childAge);
    const currentDifficulty = mostRecent.difficulty;

    // Check for mastery (level up)
    const difficultyRec = this.determineNextDifficulty(
      mostRecent.userId,
      currentDifficulty,
      performanceHistory,
      childAge
    );

    if (difficultyRec.recommendation === 'level-up' || difficultyRec.recommendation === 'skip-ahead') {
      return {
        action: 'level-up',
        targetAgeBand: currentAgeBand,
        targetDifficulty: difficultyRec.targetDifficulty,
        reason: difficultyRec.reason,
        message: `🎉 Great progress! Moving to ${difficultyRec.targetDifficulty} difficulty`
      };
    }

    // Check for struggling (might need younger age band)
    const crossAgeRec = this.recommendContentForStruggling(
      childAge,
      currentAgeBand,
      currentDifficulty,
      performanceHistory
    );

    if (crossAgeRec.recommendation === 'younger-age-band') {
      return {
        action: 'change-age-band',
        targetAgeBand: crossAgeRec.targetAgeBand,
        targetDifficulty: crossAgeRec.targetDifficulty,
        reason: crossAgeRec.reason,
        message: `📚 Let's try some ${crossAgeRec.targetAgeBand} content at ${crossAgeRec.targetDifficulty} level to build confidence`
      };
    }

    if (crossAgeRec.recommendation === 'add-scaffolding') {
      return {
        action: 'add-scaffolding',
        targetAgeBand: currentAgeBand,
        targetDifficulty: 'easy',
        reason: crossAgeRec.reason,
        message: `💪 Let's add extra support and guidance to help you succeed`
      };
    }

    // Continue at current level
    return {
      action: 'continue',
      targetAgeBand: currentAgeBand,
      targetDifficulty: currentDifficulty,
      reason: 'Performance is appropriate for current level',
      message: `Keep going! You're doing great at this level`
    };
  }

  // ==================== SUB-SKILL EVALUATION (Phase 5) ====================

  /**
   * Evaluate performance on a specific sub-skill
   * @see SKILL_BASED_QUESTION_SYSTEM.md Section 7
   */
  public evaluateSubSkillPerformance(
    childId: string,
    childAge: number,
    subSkill: SubSkillId,
    results: GameResult[]
  ): SubSkillMetricScore {
    return subSkillEvaluator.evaluateSubSkillPerformance(childId, childAge, subSkill, results);
  }

  /**
   * Get complete sub-skill mastery map for a child
   */
  public getSubSkillMasteryMap(
    childId: string,
    childAge: number,
    results: GameResult[]
  ): SubSkillScores {
    return subSkillEvaluator.getSubSkillMasteryMap(childId, childAge, results);
  }

  /**
   * Identify sub-skills needing attention (score < threshold)
   */
  public identifyWeakSubSkills(
    childId: string,
    childAge: number,
    results: GameResult[],
    threshold: number = 70
  ): SubSkillId[] {
    return subSkillEvaluator.identifyWeakSubSkills(childId, childAge, results, threshold);
  }

  /**
   * Get adaptive recommendation for next focus area based on sub-skill performance
   */
  public recommendNextSubSkillFocus(
    childId: string,
    childAge: number,
    results: GameResult[],
    mainSkill?: MainSkillId
  ): {
    subSkills: SubSkillId[];
    reason: string;
    suggestedDifficulty: DifficultyLevel;
    estimatedSessionMinutes: number;
    confidence: number;
  } {
    return subSkillEvaluator.recommendNextFocus(childId, childAge, results, mainSkill);
  }

  /**
   * Get extended child metrics with sub-skill breakdown
   */
  public getExtendedChildMetrics(
    childId: string,
    childAge: number,
    results: GameResult[]
  ): ExtendedChildMetrics {
    return subSkillEvaluator.getExtendedChildMetrics(childId, childAge, results);
  }
}

export const engine = new RuleEngine(presetsJson);
