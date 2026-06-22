/**
 * IBandProgressStore — Port for Age-Band Progression Persistence
 *
 * Tracks a child's teaching band (which may differ from their biological age band),
 * the sliding-window set-quality records used for promotion/demotion decisions,
 * and the promotion/demotion cooldown timestamps.
 *
 * Adapters:
 *   - LocalBandProgressStore  (apps/web/src/infra/) — localStorage, offline-first
 *   - SequelizeBandProgressStore (apps/api/src/infra/repositories/) — MariaDB, source of truth
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §12
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 */


// ── Value types (self-contained in shared so adapters don't import pedagogy) ──

export type QualityRankFloat = number; // 0.0 (best) – 3.0 (needs support)

/**
 * Record of one completed set's aggregate quality,
 * used in the 3-of-5 sliding window for demotion gating.
 */
export interface SetQualityRecord {
  /** Set ID (matches QuestionSetDefinition.id) */
  readonly setId: string;
  /** Teaching band active when this set was played */
  readonly ageBand: string;
  /** Sub-skill covered */
  readonly subSkillId: string;
  /** Average qualityRank across all 5 questions (0.0 = rank-0 throughout, 3.0 = all rank-3) */
  readonly avgQualityRank: QualityRankFloat;
  /** Which reflection gate exit the child chose on the last gate that fired (null = gate never fired) */
  readonly reflectionGateExitChosen: 'retry' | 'micro' | 'course' | null;
  /** Epoch ms when the set was completed */
  readonly timestamp: number;
}

/**
 * Full persisted state for one child's band progression.
 */
export interface BandProgressState {
  readonly profileId: string;
  /**
   * The "teaching band" — may be below the child's biological age band
   * if they were demoted, or above if they were promoted.
   * Band labels are NEVER shown to the child.
   */
  readonly currentBand: string; // AgeBand string literal
  /**
   * Sliding window: last ≤5 completed set results.
   * Used by evaluateDemotion() — three or more failures in this window triggers demotion.
   */
  readonly recentSetResults: readonly SetQualityRecord[];
  /**
   * Epoch ms when the reflection gate was last approved (exitChosen = 'micro' | 'course').
   * Used as one of the promotion gates.
   * null = never had a constructive gate exit.
   */
  readonly reflectionGateApprovedAt: number | null;
  /**
   * Epoch ms until no demotion should happen (bounce prevention).
   * Default: 48h after a demotion.
   */
  readonly demotionCooldownUntil: number;
  /**
   * Epoch ms until no promotion should happen (false-positive prevention after a great day).
   * Default: 24h after a promotion.
   */
  readonly promotionCooldownUntil: number;
  /**
   * How many full cycles through all sets in the current band the child has completed.
   * Incremented when wrap-around occurs in SetRegistry.
   */
  readonly cycleCount: number;
  /** Epoch ms of last state update */
  readonly updatedAt: number;
}

// ── Port Interface ─────────────────────────────────────────────────────────────

/**
 * Port for persisting age-band progression state.
 * Consumed by BandPromotionStrategy (pure — injected via this port).
 */
export interface IBandProgressStore {
  /**
   * Load band progression state for a child.
   * Returns null if no record exists (first session).
   */
  getBandProgress(profileId: string): Promise<BandProgressState | null>;

  /**
   * Persist (upsert) the full band progression state.
   */
  saveBandProgress(state: BandProgressState): Promise<void>;

  /**
   * Append a completed set record and trim the sliding window to the last 5 entries.
   * Convenience method — implementations must atomically append + trim.
   */
  recordSetCompletion(profileId: string, record: SetQualityRecord): Promise<BandProgressState>;
}

