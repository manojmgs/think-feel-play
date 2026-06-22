/**
 * Unified game session — the normalised shape stored by UnifiedSessionService.
 *
 * Every module produces this when a game round completes.
 * Parent Dashboard reads this to show cross-game activity.
 */
export interface SessionOutcome {
  readonly score: number;
  readonly totalQuestions: number;
  readonly correctAnswers: number;
  readonly durationMs: number;
  readonly skillTags: readonly string[];
}

export interface UnifiedSession {
  readonly id: string;
  readonly profileId: string;
  readonly moduleId: string;
  readonly difficulty: string;
  readonly outcome: SessionOutcome;
  readonly completedAt: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

