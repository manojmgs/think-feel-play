/**
 * Analyzer: Growth Trajectory
 *
 * Week-over-week cognitive growth analysis.
 * Feeds the "wow moment" parent dashboard card.
 */

import type { IMetricsReader, TimeRange, SkillGrowth } from '../ports';

export interface GrowthReport {
  readonly profileId: string;
  readonly period: TimeRange;
  readonly overallGrowthScore: number;   // 0-100
  readonly skillsImproved: number;
  readonly skillsDeclined: number;
  readonly skillsStable: number;
  readonly topGrowthSkills: readonly SkillGrowth[];
  readonly attentionNeeded: readonly SkillGrowth[];
  readonly wowMoment: string | null;     // shareable insight for parents
}

export class GrowthTrajectoryAnalyzer {
  constructor(private readonly reader: IMetricsReader) {}

  async analyze(profileId: string, range: TimeRange): Promise<GrowthReport> {
    const growth = await this.reader.getSkillGrowth(profileId, range);

    const improved = growth.filter((g) => g.accuracyDelta > 0.05);
    const declined = growth.filter((g) => g.accuracyDelta < -0.05);
    const stable = growth.filter((g) => Math.abs(g.accuracyDelta) <= 0.05);

    const overallDelta = growth.length > 0
      ? growth.reduce((sum, g) => sum + g.accuracyDelta, 0) / growth.length
      : 0;

    const overallGrowthScore = Math.min(100, Math.max(0, 50 + overallDelta * 100));

    const topGrowth = [...improved]
      .sort((a, b) => b.accuracyDelta - a.accuracyDelta)
      .slice(0, 3);

    const attentionNeeded = [...declined]
      .sort((a, b) => a.accuracyDelta - b.accuracyDelta)
      .slice(0, 3);

    const wowMoment = this.generateWowMoment(improved, topGrowth);

    return {
      profileId,
      period: range,
      overallGrowthScore,
      skillsImproved: improved.length,
      skillsDeclined: declined.length,
      skillsStable: stable.length,
      topGrowthSkills: topGrowth,
      attentionNeeded,
      wowMoment,
    };
  }

  private generateWowMoment(
    improved: SkillGrowth[],
    top: SkillGrowth[],
  ): string | null {
    if (top.length === 0) return null;

    const best = top[0];
    const pct = Math.round(best.accuracyDelta * 100);

    if (improved.length >= 3) {
      return `🎉 ${improved.length} skills improved this week! ${best.subSkillId} grew ${pct}%.`;
    }

    if (pct >= 15) {
      return `🌟 Amazing growth in ${best.subSkillId} — up ${pct}% this week!`;
    }

    if (improved.length > 0) {
      return `📈 Steady progress — ${best.subSkillId} improved by ${pct}%.`;
    }

    return null;
  }
}

