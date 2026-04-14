/**
 * RuleEngine — Thin Facade (GoF Facade pattern)
 *
 * This file WAS an 821-line God Class. Now it delegates to focused strategies in
 * @pequemente/pedagogy. All public methods are preserved for backward compatibility.
 *
 * Strategies:
 *   - AdaptiveDifficultyStrategy  → difficulty progression
 *   - PatternDetectionStrategy    → thinking pattern detection
 *   - AgeBandAdvisor              → cross-age-band recommendations
 *   - PresetManager               → preset lifecycle + teacher overrides
 *   - SubSkillEvaluator           → already extracted in services/ruleEngine/
 *
 * SOLID-D: Depends on IStoragePort (injected), not window.localStorage.
 */

import presetsJson from '../data/featureDomainWeights.json';
import { subSkillEvaluator } from '@/services/ruleEngine/SubSkillEvaluator';
import type { GameResult } from '@/services/ruleEngine/types';
import type { SubSkillMetricScore, SubSkillScores, ExtendedChildMetrics } from '@pequemente/shared/types/skills';
import type { MainSkillId, SubSkillId } from '@/config/skillsConfig';

import {
  AdaptiveDifficultyStrategy,
  PatternDetectionStrategy,
  AgeBandAdvisor,
  PresetManager,
} from '@pequemente/pedagogy';

import type {
  Domain,
  DifficultyLevel,
  GameModeId,
  PerformanceData,
  DetectedPattern,
  DifficultyRecommendation,
  Preset,
  FeatureWeights,
  AdaptiveRecommendation,
} from '@pequemente/pedagogy';

// Re-export types for backward compatibility
export type { Domain, DifficultyLevel, GameModeId, PerformanceData, DetectedPattern, DifficultyRecommendation, Preset, FeatureWeights };

// Import storage adapter — will be replaced by DI in Phase 3
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

export class RuleEngine {
  public readonly storageKey = 'ruleEngine_teacher_overrides_v1';
  private readonly difficulty: AdaptiveDifficultyStrategy;
  private readonly patterns: PatternDetectionStrategy;
  private readonly ageBand: AgeBandAdvisor;
  private readonly presets: PresetManager;

  constructor(presetsFile: unknown, storage = browserStorage) {
    this.presets = new PresetManager(presetsFile, storage);
    this.difficulty = new AdaptiveDifficultyStrategy();
    this.patterns = new PatternDetectionStrategy();
    this.ageBand = new AgeBandAdvisor(this.difficulty);
  }

  // ── PresetManager delegation ──

  getAgeRanges(): string[] { return this.presets.getAgeRanges(); }
  getPreset(ageRange: string): Preset | undefined { return this.presets.getPreset(ageRange); }
  getPresetForTeacher(ageRange: string, teacherId?: string) { return this.presets.getPresetForTeacher(ageRange, teacherId); }
  computeAggregates(ageRange: string) { return this.presets.computeAggregates(ageRange); }
  computeAggregatesForTeacher(ageRange: string, teacherId?: string) { return this.presets.computeAggregatesForTeacher(ageRange, teacherId); }
  verifyAgainstProfile(ageRange: string) { return this.presets.verifyAgainstProfile(ageRange); }
  verifyAgainstProfileForTeacher(ageRange: string, teacherId?: string) { return this.presets.verifyAgainstProfile(ageRange, teacherId); }
  selectPreset(ageRange: string) { return this.presets.selectPreset(ageRange); }
  selectPresetForTeacher(ageRange: string, teacherId?: string) { return this.presets.selectPreset(ageRange, teacherId); }
  getSelected() { return this.presets.getSelected(); }
  getTeacherOverride(teacherId: string, ageRange: string) { return this.presets.getTeacherOverride(teacherId, ageRange); }
  getAllOverridesForTeacher(teacherId: string) { return this.presets.getAllOverridesForTeacher(teacherId); }
  saveTeacherOverride(teacherId: string, ageRange: string, override: Partial<Preset>) { this.presets.saveTeacherOverride(teacherId, ageRange, override); }
  clearTeacherOverride(teacherId: string, ageRange: string) { this.presets.clearTeacherOverride(teacherId, ageRange); }
  loadOverrides() { return undefined; }

  // ── AdaptiveDifficultyStrategy delegation ──

  public determineNextDifficulty(
    _userId: string, currentDifficulty: DifficultyLevel, performanceHistory: PerformanceData[], age: number,
  ): DifficultyRecommendation {
    return this.difficulty.determine(currentDifficulty, performanceHistory, age);
  }

  public getAvailableDifficulties(age: number, performanceHistory: PerformanceData[]): DifficultyLevel[] {
    return this.difficulty.getAvailable(age, performanceHistory);
  }

  // ── PatternDetectionStrategy delegation ──

  public detectPatterns(_userId: string, recentActions: PerformanceData[]): DetectedPattern[] {
    return this.patterns.detect(recentActions);
  }

  // ── AgeBandAdvisor delegation ──

  public getStartingDifficultyForAge(age: number) { return this.ageBand.getStartingDifficulty(age); }

  public recommendContentForStruggling(
    childAge: number, currentAgeBand: string, currentDifficulty: DifficultyLevel, performanceHistory: PerformanceData[],
  ) {
    return this.ageBand.recommendForStruggling(childAge, currentAgeBand, currentDifficulty, performanceHistory);
  }

  public getAdaptiveRecommendation(childAge: number, performanceHistory: PerformanceData[]): AdaptiveRecommendation {
    return this.ageBand.recommend(childAge, performanceHistory);
  }

  // ── Performance tracking (thin — will move to backend in Phase 5) ──

  public trackPerformance(data: PerformanceData): void {
    console.log('[RuleEngine] Performance tracked:', {
      user: data.userId, mode: data.gameMode, difficulty: data.difficulty,
      efficiency: data.efficiency, attempts: data.attempts, correct: data.correct,
    });
  }

  // ── SubSkillEvaluator delegation (already extracted) ──

  public evaluateSubSkillPerformance(childId: string, childAge: number, subSkill: SubSkillId, results: GameResult[]): SubSkillMetricScore {
    return subSkillEvaluator.evaluateSubSkillPerformance(childId, childAge, subSkill, results);
  }

  public getSubSkillMasteryMap(childId: string, childAge: number, results: GameResult[]): SubSkillScores {
    return subSkillEvaluator.getSubSkillMasteryMap(childId, childAge, results);
  }

  public identifyWeakSubSkills(childId: string, childAge: number, results: GameResult[], threshold: number = 70): SubSkillId[] {
    return subSkillEvaluator.identifyWeakSubSkills(childId, childAge, results, threshold);
  }

  public recommendNextSubSkillFocus(childId: string, childAge: number, results: GameResult[], mainSkill?: MainSkillId) {
    return subSkillEvaluator.recommendNextFocus(childId, childAge, results, mainSkill);
  }

  public getExtendedChildMetrics(childId: string, childAge: number, results: GameResult[]): ExtendedChildMetrics {
    return subSkillEvaluator.getExtendedChildMetrics(childId, childAge, results);
  }
}

export const engine = new RuleEngine(presetsJson);

