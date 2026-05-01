/**
 * EQDashboardService — Parent-Facing EQ Progress Summary
 *
 * Aggregates session data + band progression into parent-friendly
 * "wow moment" summaries. Called by the dashboardEQ route.
 *
 * Architecture rules:
 *  - Never expose raw `currentBand` string to parents (use parentMessage).
 *  - Never show scores/XP/badges — only growth narrative.
 *  - All numbers are framed as "how" not "how much".
 *
 * @see apps/api/src/routes/dashboardEQ.ts
 * @see packages/shared/src/ports/IBandProgressStore.ts
 */

import type { IBandProgressStore, BandProgressState, SetQualityRecord } from '@pequemente/shared/ports/IBandProgressStore';

// ── Response shape (matches dashboardEQ.ts contract comment) ─────────────────

export interface SubskillCoverageItem {
  subSkillId: string;
  practicedThisPeriod: boolean;
  lastPracticedAt: number | null;
  avgQualityRank: number;
}

export interface QualityTrendItem {
  weekLabel: string;
  avgQualityRank: number;
}

export interface ReflectionSummary {
  count: number;
  constructiveExits: number;
  lastAt: number | null;
}

export interface BandJourney {
  /**
   * Human-readable teaching band description — NEVER the raw band string.
   * e.g. "exploring age-appropriate challenges" instead of "8-10"
   */
  teachingBandDescription: string;
  promotions: Array<{ at: number; message: string }>;
  demotions: Array<{ at: number; message: string }>;
}

export type WowMomentType = 'new_subskill' | 'quality_leap' | 'promoted' | 'streak';

export interface WowMoment {
  type: WowMomentType;
  message: string; // positive, parent-facing
}

export interface EQDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  subskillCoverage: SubskillCoverageItem[];
  qualityTrend: QualityTrendItem[];
  reflectionMoments: ReflectionSummary;
  bandJourney: BandJourney;
  wowMoments: WowMoment[];
}

// ── Band description map (parent-friendly, no ages, no "level") ───────────────

const BAND_DESCRIPTIONS: Record<string, string> = {
  '3-5':   'exploring foundational feelings',
  '5-7':   'building emotion vocabulary',
  '8-10':  'connecting feelings to actions',
  '11-13': 'understanding others\' perspectives deeply',
  '14-17': 'reasoning about complex social situations',
};

function bandDescription(band: string): string {
  return BAND_DESCRIPTIONS[band] ?? 'growing in emotional intelligence';
}

// ── Week label helper ─────────────────────────────────────────────────────────

function weekLabel(startMs: number): string {
  const d = new Date(startMs);
  return `${d.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;
}

// ── Service ───────────────────────────────────────────────────────────────────

export class EQDashboardService {
  constructor(
    private readonly bandProgressStore: IBandProgressStore,
  ) {}

  /**
   * Build EQ dashboard summary for a parent.
   *
   * @param profileId  Child's profile ID.
   * @param days       Lookback window in days (default: 7).
   */
  async getSummary(profileId: string, days = 7): Promise<EQDashboardSummary> {
    const now = Date.now();
    const from = now - days * 24 * 60 * 60 * 1000;

    const [bandState] = await Promise.all([
      this.bandProgressStore.getBandProgress(profileId),
    ]);

    // ── Sub-skill coverage ──────────────────────────────────────────────────
    const subskillCoverage = this.buildSubskillCoverage(bandState, from);

    // ── Quality trend (week-over-week for last 4 weeks) ─────────────────────
    const qualityTrend = this.buildQualityTrend(bandState, now);

    // ── Reflection moments ──────────────────────────────────────────────────
    const reflectionMoments = this.buildReflectionSummary(bandState, from);

    // ── Band journey ──────────────────────────────────────────────────────––
    const bandJourney = this.buildBandJourney(bandState);

    // ── Wow moments ─────────────────────────────────────────────────────────
    const wowMoments = this.detectWowMoments(bandState, subskillCoverage);

    return {
      profileId,
      period: { from, to: now },
      subskillCoverage,
      qualityTrend,
      reflectionMoments,
      bandJourney,
      wowMoments,
    };
  }

  // ── Private builders ───────────────────────────────────────────────────────

  private buildSubskillCoverage(
    state: BandProgressState | null,
    from: number,
  ): SubskillCoverageItem[] {
    if (!state) return [];

    const bySubSkill = new Map<string, SetQualityRecord[]>();
    for (const r of state.recentSetResults) {
      const list = bySubSkill.get(r.subSkillId) ?? [];
      list.push(r);
      bySubSkill.set(r.subSkillId, list);
    }

    return [...bySubSkill.entries()].map(([subSkillId, records]) => {
      const recent = records.filter(r => r.timestamp >= from);
      const lastRecord = records.reduce<SetQualityRecord | null>(
        (a, b) => (!a || b.timestamp > a.timestamp ? b : a),
        null,
      );
      const avgRank =
        records.length > 0
          ? records.reduce((s, r) => s + r.avgQualityRank, 0) / records.length
          : 0;

      return {
        subSkillId,
        practicedThisPeriod: recent.length > 0,
        lastPracticedAt: lastRecord?.timestamp ?? null,
        avgQualityRank: Math.round(avgRank * 10) / 10,
      };
    });
  }

  private buildQualityTrend(
    state: BandProgressState | null,
    now: number,
  ): QualityTrendItem[] {
    if (!state || state.recentSetResults.length === 0) return [];

    // Group into 4 weekly buckets (oldest first)
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
    return Array.from({ length: 4 }, (_, i) => {
      const weekStart = now - (3 - i) * WEEK_MS;
      const weekEnd = weekStart + WEEK_MS;
      const records = state.recentSetResults.filter(
        r => r.timestamp >= weekStart && r.timestamp < weekEnd,
      );
      const avg =
        records.length > 0
          ? records.reduce((s, r) => s + r.avgQualityRank, 0) / records.length
          : 0;
      return { weekLabel: weekLabel(weekStart), avgQualityRank: Math.round(avg * 10) / 10 };
    });
  }

  private buildReflectionSummary(
    state: BandProgressState | null,
    from: number,
  ): ReflectionSummary {
    if (!state) return { count: 0, constructiveExits: 0, lastAt: null };

    const relevant = state.recentSetResults.filter(
      r => r.reflectionGateExitChosen !== null && r.timestamp >= from,
    );
    const constructive = relevant.filter(
      r => r.reflectionGateExitChosen === 'micro' || r.reflectionGateExitChosen === 'course',
    );
    const lastAt = relevant.length > 0
      ? Math.max(...relevant.map(r => r.timestamp))
      : null;

    return { count: relevant.length, constructiveExits: constructive.length, lastAt };
  }

  private buildBandJourney(state: BandProgressState | null): BandJourney {
    return {
      teachingBandDescription: bandDescription(state?.currentBand ?? ''),
      // Band change history is not yet persisted per-event — only current band is stored.
      // TODO: add a band_history JSON column when promotion events need to be replayed.
      promotions: [],
      demotions: [],
    };
  }

  private detectWowMoments(
    state: BandProgressState | null,
    coverage: SubskillCoverageItem[],
  ): WowMoment[] {
    const moments: WowMoment[] = [];

    if (!state) return moments;

    // New sub-skill: practiced for the first time recently
    const newSubSkills = coverage.filter(s => s.practicedThisPeriod && s.lastPracticedAt !== null);
    if (newSubSkills.length > 0 && state.recentSetResults.length <= 3) {
      moments.push({
        type: 'new_subskill',
        message: 'Your child explored a brand-new area of emotional thinking today 🌱',
      });
    }

    // Quality leap: average improved significantly in the window
    const recent = state.recentSetResults.slice(-3);
    const older = state.recentSetResults.slice(-6, -3);
    if (recent.length >= 2 && older.length >= 2) {
      const recentAvg = recent.reduce((s, r) => s + r.avgQualityRank, 0) / recent.length;
      const olderAvg = older.reduce((s, r) => s + r.avgQualityRank, 0) / older.length;
      if (olderAvg - recentAvg >= 0.8) {
        moments.push({
          type: 'quality_leap',
          message: 'You can genuinely see the growth — their choices are getting more thoughtful 💡',
        });
      }
    }

    // Streak: 3 consecutive constructive reflection exits
    const lastThree = state.recentSetResults.slice(-3);
    const allConstructive = lastThree.every(
      r => r.reflectionGateExitChosen === 'micro' || r.reflectionGateExitChosen === 'course',
    );
    if (lastThree.length === 3 && allConstructive) {
      moments.push({
        type: 'streak',
        message: 'Three sessions in a row where they actively chose to grow — that\'s character building in action ✨',
      });
    }

    return moments;
  }
}

