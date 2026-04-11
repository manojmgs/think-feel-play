/**
 * Strategy: Zone of Proximal Development (ZPD)
 *
 * Implements Vygotsky's ZPD — targets the sweet spot where the child
 * is challenged but not overwhelmed (≈70% accuracy).
 *
 * Pure logic — no I/O.
 *
 * If accuracy > 85% → child is in comfort zone → increase challenge
 * If accuracy 55-85% → child is in ZPD → maintain challenge
 * If accuracy < 55% → child is in frustration zone → decrease challenge
 */

import type { DifficultyLevel } from '../types/ruleEngine';
import { DIFFICULTY_ORDER } from '../types/ruleEngine';
import type { ZPDConfig, HistoryEntry } from './types';
import { DEFAULT_ZPD_CONFIG } from './types';

export type ZPDZone = 'comfort' | 'zpd' | 'frustration';

export interface ZPDAssessment {
  readonly zone: ZPDZone;
  readonly currentAccuracy: number;
  readonly targetAccuracy: number;
  readonly suggestedDifficulty: DifficultyLevel;
  readonly reason: string;
}

export class ZPDStrategy {
  private readonly config: ZPDConfig;

  constructor(config: Partial<ZPDConfig> = {}) {
    this.config = { ...DEFAULT_ZPD_CONFIG, ...config };
  }

  /**
   * Assess which zone the child is in for a given sub-skill.
   */
  assess(
    recentHistory: ReadonlyArray<HistoryEntry>,
    currentDifficulty: DifficultyLevel,
  ): ZPDAssessment {
    if (recentHistory.length < this.config.minDataPointsForAdjustment) {
      return {
        zone: 'zpd',
        currentAccuracy: 0,
        targetAccuracy: this.config.targetAccuracy,
        suggestedDifficulty: currentDifficulty,
        reason: `Insufficient data (${recentHistory.length}/${this.config.minDataPointsForAdjustment} needed)`,
      };
    }

    const accuracy = recentHistory.filter((h) => h.correct).length / recentHistory.length;
    const zone = this.classifyZone(accuracy);
    const suggestedDifficulty = this.adjustDifficulty(zone, currentDifficulty);

    return {
      zone,
      currentAccuracy: accuracy,
      targetAccuracy: this.config.targetAccuracy,
      suggestedDifficulty,
      reason: this.explainZone(zone, accuracy),
    };
  }

  private classifyZone(accuracy: number): ZPDZone {
    const upper = this.config.targetAccuracy + this.config.toleranceBand;
    const lower = this.config.targetAccuracy - this.config.toleranceBand;

    if (accuracy > upper) return 'comfort';
    if (accuracy < lower) return 'frustration';
    return 'zpd';
  }

  private adjustDifficulty(zone: ZPDZone, current: DifficultyLevel): DifficultyLevel {
    const idx = DIFFICULTY_ORDER.indexOf(current);

    if (zone === 'comfort') {
      return DIFFICULTY_ORDER[Math.min(idx + 1, DIFFICULTY_ORDER.length - 1)];
    }
    if (zone === 'frustration') {
      return DIFFICULTY_ORDER[Math.max(idx - 1, 0)];
    }
    return current; // ZPD — stay
  }

  private explainZone(zone: ZPDZone, accuracy: number): string {
    const pct = Math.round(accuracy * 100);
    switch (zone) {
      case 'comfort':
        return `Comfort zone (${pct}% accuracy) — increasing challenge`;
      case 'frustration':
        return `Frustration zone (${pct}% accuracy) — reducing challenge`;
      case 'zpd':
        return `ZPD sweet spot (${pct}% accuracy) — optimal challenge`;
    }
  }
}

