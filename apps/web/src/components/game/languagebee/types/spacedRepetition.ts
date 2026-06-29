// @languagebee-mode
/**
 * Spaced Repetition — Core Types
 *
 * Design principles applied:
 *   - Strategy Pattern (GoF): SR_STAGE_TRANSITION_RULES encodes per-stage behavior as data.
 *     Adding a new stage = extend the map. Zero algorithm changes. (OCP)
 *   - ISP (SOLID): SRStoragePort split into local / server / syncQueue sub-interfaces.
 *   - DIP (SOLID): SRRepository depends on SRStoragePort interface, never on concrete adapters.
 *   - DRY: Promotion thresholds and demotion targets unified in one place.
 *
 * Storage key: profileId + conceptId + targetLanguage
 *   One child learning Spanish AND Hindi has independent SR states per language.
 *
 * ⚠️ MODULE_BIBLE COMPLIANCE:
 *   - NEVER use isCorrect: boolean — use qualityRank: 0|1|2|3 (§7)
 *   - Raw UI strings MUST NOT live here — export i18n key names via SR_STAGE_LABEL_KEYS
 *
 * Decisions recorded 2026-04-13:
 *   D1  qualityRank 0-1 = promote (growth-mindset: near-miss still advances)
 *   D2  qualityRank 2-3 = demote
 *   D3  Play tab NEVER calls SRRepository — zero SR impact from Play sessions
 *   D4  SRRepository replaces planned progressSyncService.ts (Phase 4)
 *   D5  conceptId retrofitted onto LangWord data in Phase 1 (no runtime adapter debt)
 *
 * Decision recorded 2026-06-24:
 *   D6  Repair-to-SR Verification Policy (extends D3; reviewed as child
 *       psychologist + teacher + brain trainer + architect).
 *       - Practice never touches SR (noise protection).
 *       - Repair writes ONLY to the Play-side mistakeRepository for immediate
 *         emotional closure ("you fixed it"). Repair completion is NOT SR mastery.
 *       - A same-session repair is massed retrieval — it proves the error is
 *         corrected now, not durable recall later. So it must never promote SR.
 *       - When the Learn tab/SR is live, it INGESTS open mistakes + repair
 *         evidence (failCount, lastFailedAt, repairSuccesses) as low-confidence,
 *         DELAYED verification candidates requiring independent recall in a
 *         varied context. Only a delayed independent success advances mastery —
 *         by ONE step (capped), and the original miss registers as a lapse.
 *       - SR stays the single writer; Play NEVER calls SRRepository (D3 holds).
 *       - No Repair Policy Adapter is built until SR is actually wired (YAGNI);
 *         mistakeRepository already is the candidate evidence store.
 */

import type { AgeBand } from '@pequemente/shared/types/languagebee';

// ── Language types ────────────────────────────────────────────────────────────

/**
 * Languages that can be the TARGET of learning (CEFR progression applies).
 * Added hi + ar 2026-04-13 (India primary market; Arabic content support).
 */
export type TargetLanguage = 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ar';

/**
 * Languages that can be used as support/UI language.
 * Same set as TargetLanguage — a learner's L1 can be any supported language.
 */
export type SupportLanguage = 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ar';

// ── CEFR levels ───────────────────────────────────────────────────────────────

/** CEFR proficiency levels supported up to C2 (PRD §1.1). */
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/**
 * Recommended minimum age band for CEFR level content.
 *
 * NOT a hard gate — a motivated 10-year-old may study B1.
 * C1 vocabulary complexity benefits from 14+ cognitive development (Piaget Formal Ops).
 * Used by set-selector UI and teacher set builder to surface recommendations.
 */
export const CEFR_RECOMMENDED_MIN_AGE_BAND: Record<CEFRLevel, AgeBand> = {
  A1: '3-5',
  A2: '6-7',
  B1: '8-10',
  B2: '11-13',
  C1: '14-18',
  C2: '14-18',
};

// ── SR stage — the 5-stage model ──────────────────────────────────────────────

export type SRStage = 'new' | 'learning' | 'practising' | 'remembering' | 'mastered';

export const SR_STAGES_ORDER: readonly SRStage[] = [
  'new', 'learning', 'practising', 'remembering', 'mastered',
] as const;

/**
 * Interval (days) before a concept in this stage should be reviewed again.
 * 'new' has no calendar interval — reviewed within the same session.
 */
export const SR_STAGE_INTERVALS_DAYS: Record<SRStage, number> = {
  new:         0,   // same session re-show
  learning:    1,   // next day
  practising:  3,   // 3 days
  remembering: 7,   // 1 week
  mastered:   30,   // 1 month
};

// ── Strategy Pattern (GoF): Stage transition rules ────────────────────────────
//
// Encodes per-stage behavior as data, NOT as scattered if/else in the engine.
// OCP: new stage = extend this map. Engine algorithms unchanged.
// DRY: eliminates duplication between promotion-threshold and demotion-target.

export interface SRStageTransitionRule {
  /** Consecutive corrects needed to advance to next stage. Infinity = stays. */
  readonly promotionThreshold: number;
  /** Stage to advance to on successful promotion. */
  readonly promotedTo: SRStage;
  /** Stage to fall to on wrong answer. Same value = floor (cannot demote further). */
  readonly demotedTo: SRStage;
}

export const SR_STAGE_TRANSITION_RULES: Record<SRStage, SRStageTransitionRule> = {
  new:         { promotionThreshold: 1,        promotedTo: 'learning',    demotedTo: 'new'         },
  learning:    { promotionThreshold: 1,        promotedTo: 'practising',  demotedTo: 'learning'    },
  practising:  { promotionThreshold: 2,        promotedTo: 'remembering', demotedTo: 'learning'    },
  remembering: { promotionThreshold: 3,        promotedTo: 'mastered',    demotedTo: 'practising'  },
  mastered:    { promotionThreshold: Infinity, promotedTo: 'mastered',    demotedTo: 'remembering' },
};

// ── qualityRank → SR verdict ──────────────────────────────────────────────────
//
// Decision D1/D2 (2026-04-13):
//   qualityRank 0-1 = promote  (growth-mindset: near-miss still advances)
//   qualityRank 2-3 = demote   (weak/wrong: needs more practice)
//
// This encoding makes the pedagogical decision explicit and independently testable.
// The engine reads SR_QUALITY_VERDICT; it never branches on raw qualityRank values.

export type SRQualityRank = 0 | 1 | 2 | 3;
export type SRVerdict = 'promote' | 'demote';

export const SR_QUALITY_VERDICT: Record<SRQualityRank, SRVerdict> = {
  0: 'promote',
  1: 'promote',  // near-miss: confidence-before-correctness principle
  2: 'demote',
  3: 'demote',
};

// ── i18n keys for stage labels ────────────────────────────────────────────────
//
// These are KEY NAMES, not raw strings.
// Render via tUI(SR_STAGE_LABEL_KEYS[stage].young, lang) in components.
// Actual strings live in languagebee/i18n/i18n.ts.
// Never add raw English strings to this types file.

export const SR_STAGE_LABEL_KEYS: Record<SRStage, { young: string; older: string }> = {
  new:         { young: 'srStageNew_young',          older: 'srStageNew_older'          },
  learning:    { young: 'srStageLearning_young',     older: 'srStageLearning_older'     },
  practising:  { young: 'srStagePractising_young',   older: 'srStagePractising_older'   },
  remembering: { young: 'srStageRemembering_young',  older: 'srStageRemembering_older'  },
  mastered:    { young: 'srStageMastered_young',     older: 'srStageMastered_older'     },
};

// ── Concept — language-neutral unit of meaning ────────────────────────────────
//
// The Concept model supersedes LangWord for SR-based learning.
// Migration: LangWord entries get conceptId retrofitted in Phase 1 (Decision D5).

export interface ConceptLanguageEntry {
  /** The word/phrase in this language. */
  readonly word: string;
  /** Age-appropriate definition written IN this target language. */
  readonly definition: string;
  /** Example sentence — recommended for ages 8+ (not required for A1). */
  readonly exampleSentence?: string;
  /** Grammatical gender — Spanish/French/German/Arabic/Hindi only. */
  readonly gender?: 'M' | 'F' | 'N';
  /** Article that precedes the word: "el", "la", "der", "die", "ال". */
  readonly article?: string;
  /** Irregular plural form. */
  readonly plural?: string;
  /** Key used to request audio from ITTSPort. Ages 3-7: auto-play mandatory. */
  readonly audioKey: string;
}

/** Age-banded definitions in the SUPPORT language (shown as help text). */
export interface ConceptDefinitionsByAgeBand {
  readonly '3-5':   string;
  readonly '6-7':   string;
  readonly '8-10':  string;
  readonly '11-17': string;
}

export interface Concept {
  /** Stable unique ID, e.g. "concept-water". Retrofitted onto LangWord in Phase 1. */
  readonly conceptId: string;
  /** CEFR level of this concept. */
  readonly cefrLevel: CEFRLevel;
  /** Topic cluster, e.g. "food-basics", "colours", "feelings". */
  readonly topicTag: string;
  /**
   * Sets this concept belongs to. Allows multi-set membership:
   * a concept can be in 'a1-set-01' AND a teacher-curated set simultaneously.
   */
  readonly setIds: string[];
  /**
   * Per-language content. At least one language required.
   * English is the canonical base; others are optional.
   */
  readonly languages: Partial<Record<TargetLanguage, ConceptLanguageEntry>>;
  /**
   * Age-banded definitions in the support language.
   * Used when support language is being displayed as a help hint.
   */
  readonly definitionsByAgeBand?: ConceptDefinitionsByAgeBand;
  /** Primary visual representation for ages 3-7. */
  readonly emoji?: string;
  /** Image asset key for visual fallback. */
  readonly imageKey?: string;
}

// ── SR state — per (profileId × conceptId × targetLanguage) ──────────────────

export interface ConceptSRState {
  readonly profileId: string;
  readonly conceptId: string;
  readonly targetLanguage: TargetLanguage;

  /** Current learning stage in the 5-stage model. */
  stage: SRStage;

  /**
   * ISO date string (YYYY-MM-DD).
   * null = available immediately (new concepts, or overdue).
   */
  nextReviewDate: string | null;

  /** Consecutive correct answers at the current stage (resets on promotion/demotion). */
  correctStreak: number;

  /** Total times this concept has appeared across all sessions. */
  totalExposures: number;

  /** Total times answered with qualityRank 0 or 1. */
  totalCorrect: number;

  /** ISO datetime of first introduction. */
  introducedAt: string;

  /** ISO datetime of most recent exposure (any quality). */
  lastSeenAt: string;

  /** ISO datetime of last qualityRank 0-1 answer. */
  lastCorrectAt: string | null;

  /**
   * Which game formats this concept has been seen in (last 4).
   * Engine uses this for format rotation — never the same format twice in a row.
   */
  seenInFormats: SRGameFormat[];

  /**
   * Server sync status — managed by SRRepository only.
   * Engine functions never read or write this field.
   */
  _syncStatus: 'synced' | 'pending' | 'conflict';

  /** ISO datetime of last successful server sync. */
  _lastSyncedAt: string | null;
}

// ── Game format rotation ──────────────────────────────────────────────────────

/**
 * Subset of game formats the SR engine can request for the Learn tab.
 * Maps 1:1 to LanguageGameType. Learn-only — Play tab uses its own selection.
 */
export type SRGameFormat =
  | 'flashcard'
  | 'meaning-to-word'
  | 'sentence-to-word'
  | 'pronunciation';

/**
 * Default rotation order — cycles through formats on each review.
 * Engine picks the first format NOT recently seen for this concept.
 */
export const SR_FORMAT_ROTATION: readonly SRGameFormat[] = [
  'flashcard',
  'meaning-to-word',
  'pronunciation',
  'sentence-to-word',
] as const;

/**
 * Formats available per age band.
 * Ages 3-5: no text-production tasks (MODULE_BIBLE: no text input < age 8).
 */
export const SR_FORMATS_BY_AGE_BAND: Record<AgeBand, readonly SRGameFormat[]> = {
  '3-5':   ['flashcard', 'pronunciation'],
  '6-7':   ['flashcard', 'meaning-to-word', 'pronunciation'],
  '8-10':  ['flashcard', 'meaning-to-word', 'pronunciation', 'sentence-to-word'],
  '11-13': ['flashcard', 'meaning-to-word', 'pronunciation', 'sentence-to-word'],
  '14-18': ['flashcard', 'meaning-to-word', 'pronunciation', 'sentence-to-word'],
};

// ── Session config — age-band driven ─────────────────────────────────────────

export interface SRSessionConfig {
  /** Total items cap (reviews + new). Stopping here leaves child wanting more. */
  readonly maxItems: number;
  /** Max new concepts introduced in one session (working memory limit). */
  readonly maxNewPerSession: number;
  /**
   * Times a newly-introduced concept is re-shown in the same session.
   * Research: seeing a new word 2× before leaving the session doubles next-day recall.
   */
  readonly reShowNewCount: number;
  /**
   * Minimum ratio of reviews to new concepts.
   * Prevents working-memory overload from all-new sessions.
   * e.g. 3 → at least 3 reviews for every 1 new concept.
   */
  readonly minReviewToNewRatio: number;
  /** Show next review date? Teens only — meaningful for them; confusing for young kids. */
  readonly showNextReviewDate: boolean;
  /** Show SR stage label? Disabled for 3-7 (abstract concept). */
  readonly showStageLabel: boolean;
  /** Choices in multiple-choice questions. MODULE_BIBLE: max 3 for ages 3-5, 4 for 5-7. */
  readonly choiceCount: number;
  /** Timer permitted? Never for ages 3-10 (pressure impedes learning). */
  readonly timerAllowed: boolean;
}

export const SR_SESSION_CONFIG_BY_AGE_BAND: Record<AgeBand, SRSessionConfig> = {
  '3-5': {
    maxItems:            4,
    maxNewPerSession:    1,
    reShowNewCount:      2,
    minReviewToNewRatio: 3,
    showNextReviewDate:  false,
    showStageLabel:      false,
    choiceCount:         2,
    timerAllowed:        false,
  },
  '6-7': {
    maxItems:            6,
    maxNewPerSession:    2,
    reShowNewCount:      2,
    minReviewToNewRatio: 2,
    showNextReviewDate:  false,
    showStageLabel:      false,
    choiceCount:         3,
    timerAllowed:        false,
  },
  '8-10': {
    maxItems:            8,
    maxNewPerSession:    3,
    reShowNewCount:      1,
    minReviewToNewRatio: 2,
    showNextReviewDate:  false,
    showStageLabel:      true,
    choiceCount:         3,
    timerAllowed:        false,
  },
  '11-13': {
    maxItems:            10,
    maxNewPerSession:    4,
    reShowNewCount:      1,
    minReviewToNewRatio: 2,
    showNextReviewDate:  true,
    showStageLabel:      true,
    choiceCount:         4,
    timerAllowed:        true,
  },
  '14-18': {
    maxItems:            12,
    maxNewPerSession:    4,
    reShowNewCount:      1,
    minReviewToNewRatio: 2,
    showNextReviewDate:  true,
    showStageLabel:      true,
    choiceCount:         4,
    timerAllowed:        true,
  },
};

// ── Session queue item ────────────────────────────────────────────────────────

/**
 * One item in the session queue as produced by the engine.
 * Wraps concept + SR state + presentation decisions.
 * Converted to LanguageGameQuestion by the orchestrator before passing to game components.
 */
export interface SRQueueItem {
  readonly concept: Concept;
  readonly srState: ConceptSRState;
  /** Game format selected for this item. */
  readonly format: SRGameFormat;
  /**
   * Reason this item is in the queue — drives analytics and session-header copy.
   * ("3 reviews · 1 new word")
   */
  readonly reason: 'review' | 'new-introduction' | 'new-reshow';
}

// ── Session result ────────────────────────────────────────────────────────────

/**
 * What a game component reports back about one concept in a Learn session.
 *
 * ⚠️ MODULE_BIBLE §7: NEVER isCorrect: boolean — always qualityRank: 0|1|2|3
 *   SR_QUALITY_VERDICT maps this to 'promote' | 'demote' in the engine.
 *
 * ⚠️ Decision D3: Only the Learn tab produces SRConceptResult.
 *   Play tab results MUST NOT be passed to SRRepository.
 */
export interface SRConceptResult {
  readonly conceptId: string;
  readonly targetLanguage: TargetLanguage;
  readonly format: SRGameFormat;
  /**
   * Answer quality:
   *   0 = perfect answer
   *   1 = near-miss (still promotes — confidence before correctness)
   *   2 = weak answer (demotes)
   *   3 = wrong answer (demotes)
   */
  readonly qualityRank: SRQualityRank;
  readonly timeSpentSeconds: number;
  /** Stage the concept was in when the question was served — analytics gold. */
  readonly stageAtTime: SRStage;
}

// ── Storage port — ISP-compliant sub-interfaces ───────────────────────────────
//
// Each sub-interface has a single responsibility.
// Implementations are injected via createSRStoragePort() — never imported directly.

export interface SRLocalCache {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SRServerOps {
  /**
   * Fetch latest SR states from server.
   * Returns null if offline or server error — caller falls back to local cache.
   */
  fetchSRStates(profileId: string, targetLanguage: TargetLanguage): Promise<ConceptSRState[] | null>;
  /**
   * Persist a batch of SR state mutations.
   * Returns true on success. On failure, caller enqueues via syncQueue.
   */
  persistSRStates(profileId: string, mutations: ConceptSRState[]): Promise<boolean>;
}

export interface SRSyncQueuePort {
  /** Enqueue a mutation for retry when connectivity returns. */
  enqueueMutation(mutation: SRSyncMutation): void;
}

/**
 * Full storage port — composes the three sub-interfaces.
 * Satisfies Interface Segregation: each consumer depends only on what it uses.
 */
export interface SRStoragePort {
  readonly local:     SRLocalCache;
  readonly server:    SRServerOps;
  readonly syncQueue: SRSyncQueuePort;
}

/** Shape of a mutation queued for offline retry. */
export interface SRSyncMutation {
  readonly type:           'sr_state_update';
  readonly profileId:      string;
  readonly targetLanguage: TargetLanguage;
  readonly conceptId:      string;
  readonly payload:        ConceptSRState;
  readonly enqueuedAt:     string;
  readonly attemptCount:   number;
}

