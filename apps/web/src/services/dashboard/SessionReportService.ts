/**
 * SessionReportService — Composes a parent-facing narrative from an EQ game session.
 *
 * Pure functions — no React, no I/O. Input: UnifiedGameSession with metadata.eqDetail.
 * Output: ParentSessionReport — the data model that drives the parent "wow moment" widget.
 *
 * @see apps/web/src/components/dashboard/widgets/EQSessionReportModal.tsx
 * @see doc/modules/THINK_FEEL_MODULE.md §8.1
 * @module services/dashboard
 */
import type { UnifiedGameSession, EQSessionDetail } from '@/services/game/UnifiedSessionService';

// ── Sub-skill metadata ────────────────────────────────────────────────────

const SUBSKILL_EMOJI: Record<string, string> = {
  EQ_EMOTION_AWARENESS:     '😊',
  EQ_SELF_AWARENESS:        '🪞',
  EQ_EMOTION_UNDERSTANDING: '💡',
  EQ_SELF_REGULATION:       '🌬️',
  EQ_EMPATHY:               '💜',
  EQ_SOCIAL_SKILLS:         '🤝',
  EQ_CONFLICT_RESOLUTION:   '🕊️',
  EQ_RELATIONSHIPS:         '💛',
  EQ_ETHICS:                '⚖️',
  EQ_RESILIENCE:            '🌱',
};

/** Short human-readable descriptions used in parent report. */
const SUBSKILL_BLURB: Record<string, string> = {
  EQ_EMOTION_AWARENESS:     'naming and noticing feelings',
  EQ_SELF_AWARENESS:        'understanding their own thoughts and reactions',
  EQ_EMOTION_UNDERSTANDING: 'seeing why feelings happen',
  EQ_SELF_REGULATION:       'calming down and making thoughtful choices',
  EQ_EMPATHY:               'understanding how others feel',
  EQ_SOCIAL_SKILLS:         'sharing, turn-taking, and working together',
  EQ_CONFLICT_RESOLUTION:   'solving disagreements kindly',
  EQ_RELATIONSHIPS:         'building trust and friendship',
  EQ_ETHICS:                'fairness, honesty, and doing what is right',
  EQ_RESILIENCE:            'bouncing back after a tough moment',
};

/** Quality-rank tier label. */
const RANK_LABELS = ['Brilliant 🌟', 'Thoughtful 💚', 'Learning 🌱', 'Exploring 🔍'] as const;

// ── Public types ─────────────────────────────────────────────────────────

export interface SkillHighlight {
  /** e.g. 'EQ_EMPATHY' */
  subSkillId: string;
  /** e.g. 'Empathy' */
  label: string;
  /** e.g. '💜' */
  emoji: string;
  /** Short blurb for parents. */
  blurb: string;
  /** Times the child chose optimal/good on this sub-skill. */
  positiveChoices: number;
}

export interface ReflectionMoment {
  subSkillId: string;
  subSkillLabel: string;
  subSkillEmoji: string;
  /** What the child chose that triggered the gate. */
  chosenActionText: string;
  /** What the child did after. */
  exitChosen: 'retry' | 'micro' | 'course';
  /** Parent-facing label for the exit. */
  exitLabel: string;
}

export interface ParentSessionReport {
  /** Session ID — used for deduplication in UI. */
  sessionId: string;
  /** ISO timestamp. */
  completedAt: string;
  /** Minutes played. */
  durationMinutes: number;
  /** Skills where child made at least one optimal/good choice, sorted by positiveChoices desc. */
  skillHighlights: SkillHighlight[];
  /** Moments the child paused at a reflection gate. */
  reflectionMoments: ReflectionMoment[];
  /** Overall quality breakdown. */
  qualityBreakdown: EQSessionDetail['qualityBreakdown'];
  /** 0–100 — the quick headline "how thoughtful was today". */
  overallQualityScore: number;
  /** Age band — used to tone-adjust parent language. */
  ageBand: string;
  /** 2–4 personalised conversation starters based on sub-skills and reflections. */
  conversationStarters: string[];
  /** True when the session has rich EQ detail to display. */
  hasRichDetail: true;
}

/** Sentinel returned when a session has no EQ detail. */
export interface BasicSessionReport {
  sessionId: string;
  completedAt: string;
  durationMinutes: number;
  gameType: string;
  score: number;
  hasRichDetail: false;
}

export type SessionReport = ParentSessionReport | BasicSessionReport;

// ── Private helpers ───────────────────────────────────────────────────────

const EXIT_LABELS: Record<string, string> = {
  retry:  'tried again right away 💪',
  micro:  'explored a quick tip 💡',
  course: 'dived deeper into the topic 📚',
};

function buildConversationStarters(
  skillHighlights: SkillHighlight[],
  reflectionMoments: ReflectionMoment[],
  childName: string,
): string[] {
  const starters: string[] = [];

  // Reflection-based — most personal
  for (const r of reflectionMoments.slice(0, 1)) {
    starters.push(
      `${childName} took a big thinking pause about ${r.subSkillLabel.toLowerCase()} today — ask them what they discovered!`,
    );
  }

  // Top skill highlights
  for (const s of skillHighlights.slice(0, 2)) {
    const blurb = SUBSKILL_BLURB[s.subSkillId] ?? s.label.toLowerCase();
    starters.push(
      `Today ${childName} practised ${blurb}. Ask: "Can you show me how you would do that?"`,
    );
  }

  // Generic fallback
  if (starters.length === 0) {
    starters.push(
      `Ask ${childName}: "What feeling did the character in the story have today?"`,
      `Ask ${childName}: "If you were the character, what would YOU have done?"`,
    );
  }

  return starters.slice(0, 3);
}

// ── Main service ──────────────────────────────────────────────────────────

export const SessionReportService = {

  /**
   * Build a full ParentSessionReport from a UnifiedGameSession that has EQ detail.
   * Returns BasicSessionReport when no eqDetail is present.
   */
  buildReport(
    session: UnifiedGameSession,
    childName: string = 'your child',
  ): SessionReport {
    const basic: BasicSessionReport = {
      sessionId: session.id,
      completedAt: session.completedAt,
      durationMinutes: Math.max(1, Math.round(session.durationSeconds / 60)),
      gameType: session.gameId,
      score: session.score,
      hasRichDetail: false,
    };

    const eqDetail = (session.metadata?.eqDetail as EQSessionDetail | undefined);
    if (!eqDetail || !Array.isArray(eqDetail.answers) || eqDetail.answers.length === 0) {
      return basic;
    }

    // ── Skill highlights ──────────────────────────────────────────────────
    const positiveBySkill = new Map<string, { label: string; count: number }>();
    for (const a of eqDetail.answers) {
      if (a.qualityRank <= 1) {
        const existing = positiveBySkill.get(a.subSkillId);
        if (existing) {
          existing.count++;
        } else {
          positiveBySkill.set(a.subSkillId, { label: a.subSkillLabel, count: 1 });
        }
      }
    }

    const skillHighlights: SkillHighlight[] = [...positiveBySkill.entries()]
      .map(([id, data]) => ({
        subSkillId: id,
        label: data.label,
        emoji: SUBSKILL_EMOJI[id] ?? '✨',
        blurb: SUBSKILL_BLURB[id] ?? data.label.toLowerCase(),
        positiveChoices: data.count,
      }))
      .sort((a, b) => b.positiveChoices - a.positiveChoices);

    // ── Reflection moments ────────────────────────────────────────────────
    const reflectionMoments: ReflectionMoment[] = eqDetail.reflectionMoments.map(r => ({
      subSkillId: r.subSkillId,
      subSkillLabel: r.subSkillLabel,
      subSkillEmoji: SUBSKILL_EMOJI[r.subSkillId] ?? '🔍',
      chosenActionText: r.chosenActionText,
      exitChosen: r.exitChosen,
      exitLabel: EXIT_LABELS[r.exitChosen] ?? r.exitChosen,
    }));

    const conversationStarters = buildConversationStarters(skillHighlights, reflectionMoments, childName);

    return {
      sessionId: session.id,
      completedAt: session.completedAt,
      durationMinutes: Math.max(1, Math.round(session.durationSeconds / 60)),
      skillHighlights,
      reflectionMoments,
      qualityBreakdown: eqDetail.qualityBreakdown,
      overallQualityScore: eqDetail.overallQualityScore,
      ageBand: eqDetail.ageBand,
      conversationStarters,
      hasRichDetail: true,
    };
  },

  /**
   * Build a rich EQSessionDetail from raw answer records.
   * Call this at session end, BEFORE calling createThinkFeelSession.
   */
  buildEQDetail(
    answers: Array<{
      questionId: string;
      subSkillId: string;
      subSkillLabel: string;
      qualityRank: 0 | 1 | 2 | 3;
      chosenActionText: string;
      reflectionFired: boolean;
      reflectionExit?: 'retry' | 'micro' | 'course';
    }>,
    ageBand: string,
  ): EQSessionDetail {
    const breakdown = { optimal: 0, good: 0, suboptimal: 0, risky: 0 };
    const skillsLearnedSet = new Set<string>();
    const skillsLearnedLabels: string[] = [];
    const reflectionMoments: EQSessionDetail['reflectionMoments'] = [];

    for (const a of answers) {
      if (a.qualityRank === 0) breakdown.optimal++;
      else if (a.qualityRank === 1) breakdown.good++;
      else if (a.qualityRank === 2) breakdown.suboptimal++;
      else breakdown.risky++;

      if (a.qualityRank <= 1 && !skillsLearnedSet.has(a.subSkillId)) {
        skillsLearnedSet.add(a.subSkillId);
        skillsLearnedLabels.push(a.subSkillLabel);
      }

      if (a.reflectionFired && a.reflectionExit) {
        reflectionMoments.push({
          subSkillId: a.subSkillId,
          subSkillLabel: a.subSkillLabel,
          chosenActionText: a.chosenActionText,
          exitChosen: a.reflectionExit,
        });
      }
    }

    const total = answers.length || 1;
    const overallQualityScore = Math.round(((breakdown.optimal + breakdown.good) / total) * 100);

    return {
      answers: answers.map(a => ({
        questionId: a.questionId,
        subSkillId: a.subSkillId,
        subSkillLabel: a.subSkillLabel,
        qualityRank: a.qualityRank,
        chosenActionText: a.chosenActionText,
        reflectionFired: a.reflectionFired,
        reflectionExit: a.reflectionExit,
      })),
      skillsLearnedIds: [...skillsLearnedSet],
      skillsLearnedLabels,
      qualityBreakdown: breakdown,
      reflectionMoments,
      ageBand,
      overallQualityScore,
    };
  },

  /**
   * Get a single rank label for any qualityRank value.
   */
  getRankLabel(rank: 0 | 1 | 2 | 3): string {
    return RANK_LABELS[rank];
  },

  /**
   * Get a short emoji + headline for the overall quality score.
   */
  getQualityHeadline(score: number): { emoji: string; headline: string; subtitle: string } {
    if (score >= 80) return { emoji: '🌟', headline: 'Brilliant Thinker!', subtitle: 'Made thoughtful choices throughout' };
    if (score >= 60) return { emoji: '💚', headline: 'Great Effort!', subtitle: 'Showed real emotional thinking' };
    if (score >= 40) return { emoji: '🌱', headline: 'Growing!', subtitle: 'Every session builds new skills' };
    return { emoji: '🔍', headline: 'Exploring!', subtitle: 'Discovering how feelings work' };
  },
};

