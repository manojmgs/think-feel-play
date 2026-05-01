/**
 * Engagement Intelligence — Engine
 *
 * Detects behavioral signals from raw interaction events.
 * Sliding window approach: processes events in real-time,
 * maintains state across the session.
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  InteractionEvent,
  EngagementSignal,
  EngagementSignalType,
  EngagementState,
  EngagementLevel,
  EngagementDetectionConfig,
} from './types';
import { DEFAULT_ENGAGEMENT_CONFIG, INITIAL_ENGAGEMENT_STATE } from './types';

export class EngagementIntelligence {
  private readonly config: EngagementDetectionConfig;

  constructor(config: Partial<EngagementDetectionConfig> = {}) {
    this.config = { ...DEFAULT_ENGAGEMENT_CONFIG, ...config };
  }

  /**
   * Process a new interaction event and return updated state.
   * Immutable — returns a new state object.
   */
  processEvent(event: InteractionEvent, state: EngagementState): EngagementState {
    const recentEvents = this.trimWindow([...state.recentEvents, event]);
    const newSignals = this.detectSignals(recentEvents, event.timestamp);
    const addedSignals = newSignals.filter(
      (s) => !state.signals.some((existing) => existing.type === s.type && event.timestamp - existing.detectedAt < 5_000),
    );

    const allSignals = [...state.signals, ...addedSignals];
    const level = this.computeLevel(allSignals, event.timestamp);

    return {
      level,
      signals: allSignals,
      recentEvents,
      lastInteractionAt: event.timestamp,
      totalSignalsFired: state.totalSignalsFired + addedSignals.length,
      isActivelyEngaged: level !== 'disengaged' && level !== 'low',
    };
  }

  /**
   * Detect signals from a window of events.
   */
  detectSignals(events: readonly InteractionEvent[], now: number): readonly EngagementSignal[] {
    const signals: EngagementSignal[] = [];

    const rageTap = this.detectRageTap(events, now);
    if (rageTap) signals.push(rageTap);

    const rapidTap = this.detectRapidTap(events, now);
    if (rapidTap) signals.push(rapidTap);

    const longPause = this.detectLongPause(events, now);
    if (longPause) signals.push(longPause);

    const exitAttempt = this.detectExitAttempt(events, now);
    if (exitAttempt) signals.push(exitAttempt);

    return signals;
  }

  /**
   * Detect accuracy drop from recent answer correctness.
   * Called separately since it needs answer history, not interaction events.
   */
  detectAccuracyDrop(recentCorrectness: readonly boolean[]): EngagementSignal | null {
    const windowSize = this.config.accuracyWindowSize;
    if (recentCorrectness.length < windowSize * 2) return null;

    const recent = recentCorrectness.slice(-windowSize);
    const previous = recentCorrectness.slice(-windowSize * 2, -windowSize);

    const recentAcc = recent.filter(Boolean).length / recent.length;
    const prevAcc = previous.filter(Boolean).length / previous.length;
    const drop = prevAcc - recentAcc;

    if (drop >= this.config.accuracyDropThreshold) {
      return {
        type: 'drop-accuracy',
        confidence: Math.min(drop / 0.5, 1.0),
        detectedAt: Date.now(),
        evidenceCount: windowSize,
        description: `Accuracy dropped ${Math.round(drop * 100)}% in last ${windowSize} questions.`,
      };
    }
    return null;
  }

  // ── Private Detectors ──

  private detectRageTap(events: readonly InteractionEvent[], now: number): EngagementSignal | null {
    const window = events.filter(
      (e) => e.type === 'tap' && now - e.timestamp < this.config.rageTapWindowMs,
    );
    if (window.length >= this.config.rageTapMinTaps) {
      return {
        type: 'rage-tap',
        confidence: Math.min(window.length / (this.config.rageTapMinTaps * 2), 1.0),
        detectedAt: now,
        evidenceCount: window.length,
        description: `${window.length} rapid taps in ${this.config.rageTapWindowMs}ms window.`,
      };
    }
    return null;
  }

  private detectRapidTap(events: readonly InteractionEvent[], now: number): EngagementSignal | null {
    const taps = events.filter((e) => e.type === 'tap').slice(-6);
    if (taps.length < 3) return null;

    let rapidCount = 0;
    for (let i = 1; i < taps.length; i++) {
      if (taps[i].timestamp - taps[i - 1].timestamp < this.config.rapidTapMaxIntervalMs) {
        rapidCount++;
      }
    }

    if (rapidCount >= 3) {
      return {
        type: 'rapid-tap',
        confidence: Math.min(rapidCount / 5, 1.0),
        detectedAt: now,
        evidenceCount: rapidCount,
        description: `${rapidCount} taps with <${this.config.rapidTapMaxIntervalMs}ms intervals.`,
      };
    }
    return null;
  }

  private detectLongPause(events: readonly InteractionEvent[], now: number): EngagementSignal | null {
    if (events.length === 0) return null;
    const last = events[events.length - 1];
    const gap = now - last.timestamp;

    if (gap >= this.config.longPauseMs) {
      return {
        type: 'long-pause',
        confidence: Math.min(gap / (this.config.longPauseMs * 3), 1.0),
        detectedAt: now,
        evidenceCount: 1,
        description: `No interaction for ${Math.round(gap / 1000)}s.`,
      };
    }
    return null;
  }

  private detectExitAttempt(events: readonly InteractionEvent[], now: number): EngagementSignal | null {
    const navAway = events.filter(
      (e) => e.type === 'navigation-away' && now - e.timestamp < 30_000,
    );
    if (navAway.length >= 1) {
      return {
        type: 'exit-mid-session',
        confidence: Math.min(navAway.length / 3, 1.0),
        detectedAt: now,
        evidenceCount: navAway.length,
        description: `Child attempted to navigate away ${navAway.length} time(s).`,
      };
    }
    return null;
  }

  // ── Helpers ──

  private trimWindow(events: readonly InteractionEvent[]): readonly InteractionEvent[] {
    if (events.length <= this.config.maxRecentEvents) return events;
    return events.slice(-this.config.maxRecentEvents);
  }

  private computeLevel(signals: readonly EngagementSignal[], now: number): EngagementLevel {
    // Only consider recent signals (last 60s)
    const recent = signals.filter((s) => now - s.detectedAt < 60_000);
    if (recent.length === 0) return 'high';

    const hasRage = recent.some((s) => s.type === 'rage-tap');
    const hasExit = recent.some((s) => s.type === 'exit-mid-session');
    const hasPause = recent.some((s) => s.type === 'long-pause');

    if (hasRage || hasExit) return 'disengaged';
    if (hasPause || recent.length >= 3) return 'low';
    if (recent.length >= 1) return 'moderate';
    return 'high';
  }
}

