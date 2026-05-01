/**
 * Engagement Intelligence — Domain Types
 *
 * Detects behavioral signals indicating engagement state:
 *
 *   Signal             Detection Rule
 *   rage-tap           5+ taps in 2 seconds
 *   rapid-tap          < 500ms between consecutive taps
 *   drop-accuracy      30%+ accuracy drop in sliding window
 *   exit-mid-session   Navigation away before session end
 *   long-pause         > 30s with no interaction
 *   erratic-speed      High variance in response times
 *
 * Actions: simplify question, switch context, trigger encouragement
 *
 * Pure data — no behavior, no I/O.
 */

// ── Interaction Events (raw input from UI) ───────────────────────────────────
//
// STRICT CONTRACT: Every UI component MUST collect interaction events via
// the `useInteractionTracker` hook and submit them as part of AnswerSubmission.
// The pedagogy layer REQUIRES these to power Adaptive Elite v2.
//
// Frontend hook contract:
//   useInteractionTracker(questionId: string) → { events: InteractionEvent[], flush: () => void }
//
// Tracks: taps, option changes, time, idle periods, hints, navigation.
// Returns: interactionEvents[] to include in AnswerSubmission.
//
// ⚠️  interactionEvents is REQUIRED on AnswerSubmission for Adaptive v2.
//     Empty array `[]` is valid; `undefined` is NOT.

/** Types of interaction events the UI reports */
export type InteractionEventType =
  | 'tap'
  | 'option-select'
  | 'option-deselect'
  | 'hint-request'
  | 'submit'
  | 'navigation-away'
  | 'navigation-back'
  | 'idle-timeout'
  | 'scroll'
  | 'audio-play'
  | 'answer-changed';

// ── Strict discriminated union per event type ────────────────────────────────

/** Base fields shared by all interaction events */
interface InteractionEventBase {
  /** Epoch ms when the event occurred */
  readonly timestamp: number;
}

/** Physical tap on screen (no specific target) */
export interface TapEvent extends InteractionEventBase {
  readonly type: 'tap';
}

/** Child selected an answer option */
export interface OptionSelectEvent extends InteractionEventBase {
  readonly type: 'option-select';
  /** Which choice was selected */
  readonly choiceId: string;
}

/** Child deselected an answer option */
export interface OptionDeselectEvent extends InteractionEventBase {
  readonly type: 'option-deselect';
  /** Which choice was deselected */
  readonly choiceId: string;
}

/** Child changed their answer */
export interface AnswerChangedEvent extends InteractionEventBase {
  readonly type: 'answer-changed';
  /** Previous choice ID */
  readonly fromChoiceId: string;
  /** New choice ID */
  readonly toChoiceId: string;
}

/** Child requested a hint */
export interface HintRequestEvent extends InteractionEventBase {
  readonly type: 'hint-request';
  /** Hint identifier (for multi-hint systems) */
  readonly hintId: string;
}

/** Child tapped submit */
export interface SubmitEvent extends InteractionEventBase {
  readonly type: 'submit';
}

/** Child navigated away (tab switch, back button) */
export interface NavigationAwayEvent extends InteractionEventBase {
  readonly type: 'navigation-away';
}

/** Child returned from navigation */
export interface NavigationBackEvent extends InteractionEventBase {
  readonly type: 'navigation-back';
}

/** Idle timeout detected (no interaction for configured duration) */
export interface IdleTimeoutEvent extends InteractionEventBase {
  readonly type: 'idle-timeout';
  /** Duration of idle period (ms) */
  readonly durationMs: number;
}

/** Child scrolled the question area */
export interface ScrollEvent extends InteractionEventBase {
  readonly type: 'scroll';
}

/** Child played audio (e.g., TTS) */
export interface AudioPlayEvent extends InteractionEventBase {
  readonly type: 'audio-play';
}

/**
 * Strict discriminated union of all interaction events.
 * Each variant carries only the data relevant to its type.
 *
 * @binding REQUIRED on AnswerSubmission — the Adaptive Elite v2 engines
 * depend on this data for confidence scoring, engagement detection,
 * and intervention decisions.
 */
export type InteractionEvent =
  | TapEvent
  | OptionSelectEvent
  | OptionDeselectEvent
  | AnswerChangedEvent
  | HintRequestEvent
  | SubmitEvent
  | NavigationAwayEvent
  | NavigationBackEvent
  | IdleTimeoutEvent
  | ScrollEvent
  | AudioPlayEvent;

// ── Engagement Signals (detected patterns) ───────────────────────────────────

/** Detected engagement signals */
export type EngagementSignalType =
  | 'rage-tap'
  | 'rapid-tap'
  | 'drop-accuracy'
  | 'exit-mid-session'
  | 'long-pause'
  | 'erratic-speed';

/** A detected engagement signal with evidence */
export interface EngagementSignal {
  readonly type: EngagementSignalType;
  /** Confidence in this detection (0–1) */
  readonly confidence: number;
  /** When this signal was detected (epoch ms) */
  readonly detectedAt: number;
  /** Number of events that contributed to this signal */
  readonly evidenceCount: number;
  /** Human-readable description */
  readonly description: string;
}

// ── Engagement State ─────────────────────────────────────────────────────────

/** Overall engagement level */
export type EngagementLevel = 'high' | 'moderate' | 'low' | 'disengaged';

/** Current engagement state (maintained across the session) */
export interface EngagementState {
  /** Current overall engagement level */
  readonly level: EngagementLevel;
  /** Active signals in this session */
  readonly signals: readonly EngagementSignal[];
  /** Rolling interaction events (last N for sliding window) */
  readonly recentEvents: readonly InteractionEvent[];
  /** Last interaction timestamp */
  readonly lastInteractionAt: number;
  /** Total signals triggered this session */
  readonly totalSignalsFired: number;
  /** Whether the child appears to be actively engaged */
  readonly isActivelyEngaged: boolean;
}

// ── Detection Configuration ──────────────────────────────────────────────────

/** Configurable detection thresholds */
export interface EngagementDetectionConfig {
  /** Taps within this window (ms) to count as rage-tap */
  readonly rageTapWindowMs: number;
  /** Min taps in window to trigger rage-tap */
  readonly rageTapMinTaps: number;
  /** Max interval between taps (ms) for rapid-tap */
  readonly rapidTapMaxIntervalMs: number;
  /** Accuracy drop threshold (0–1) for drop-accuracy signal */
  readonly accuracyDropThreshold: number;
  /** Window size for accuracy drop detection */
  readonly accuracyWindowSize: number;
  /** Idle time (ms) before long-pause signal */
  readonly longPauseMs: number;
  /** Max events to keep in sliding window */
  readonly maxRecentEvents: number;
}

/** Sensible defaults for child-focused environment */
export const DEFAULT_ENGAGEMENT_CONFIG: EngagementDetectionConfig = {
  rageTapWindowMs: 2_000,
  rageTapMinTaps: 5,
  rapidTapMaxIntervalMs: 500,
  accuracyDropThreshold: 0.30,
  accuracyWindowSize: 5,
  longPauseMs: 30_000,
  maxRecentEvents: 50,
};

/** Initial empty engagement state */
export const INITIAL_ENGAGEMENT_STATE: EngagementState = {
  level: 'high',
  signals: [],
  recentEvents: [],
  lastInteractionAt: 0,
  totalSignalsFired: 0,
  isActivelyEngaged: true,
};

