/**
 * Intervention Engine — Engine
 *
 * Maps situations (zone + signals + profile) to pedagogical interventions.
 * Decides WHAT action to take and HOW to communicate it to the child.
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  InterventionAction,
  InterventionTrigger,
  InterventionTriggerType,
  InterventionStrategy,
  InterventionRecord,
} from './types';
import { TRIGGER_ACTION_MAP } from './types';
import type { AdaptiveZone } from '../adaptive-zones/types';
import type { EngagementSignal } from '../engagement-intelligence/types';
import type { LearnerProfile, AdaptationNeed } from '../learner-profile/types';
import type { ConfidenceScore } from '../confidence-scoring/types';

/** Max interventions per session to avoid overwhelming the child */
const MAX_INTERVENTIONS_PER_SESSION = 4;
/** Cooldown between same-type interventions (ms) */
const INTERVENTION_COOLDOWN_MS = 60_000;

export class InterventionEngine {
  /**
   * Evaluate current state and decide if an intervention is needed.
   * Returns null if no intervention is warranted.
   */
  evaluate(
    zone: AdaptiveZone,
    signals: readonly EngagementSignal[],
    profile: LearnerProfile | null,
    recentConfidence: readonly ConfidenceScore[],
    interventionHistory: readonly InterventionRecord[],
  ): InterventionStrategy | null {
    // Don't over-intervene
    if (interventionHistory.length >= MAX_INTERVENTIONS_PER_SESSION) return null;

    const triggers = this.detectTriggers(zone, signals, recentConfidence);
    if (triggers.length === 0) return null;

    // Sort by confidence (strongest evidence first)
    const sorted = [...triggers].sort((a, b) => b.confidence - a.confidence);
    const top = sorted[0];

    // Check cooldown
    if (this.isInCooldown(top.type, interventionHistory)) return null;

    return this.buildStrategy(top, profile);
  }

  /**
   * Detect all active triggers from current state.
   */
  private detectTriggers(
    zone: AdaptiveZone,
    signals: readonly EngagementSignal[],
    confidence: readonly ConfidenceScore[],
  ): readonly InterventionTrigger[] {
    const triggers: InterventionTrigger[] = [];
    const now = Date.now();

    // Zone-based triggers
    if (zone === 'frustration') {
      triggers.push({ type: 'zone-frustration', confidence: 0.9, detectedAt: now });
    } else if (zone === 'comfort') {
      triggers.push({ type: 'zone-comfort', confidence: 0.7, detectedAt: now });
    }

    // Engagement signal triggers
    for (const signal of signals) {
      const triggerType = this.mapSignalToTrigger(signal.type);
      if (triggerType) {
        triggers.push({ type: triggerType, confidence: signal.confidence, detectedAt: now });
      }
    }

    // Confidence-based triggers
    if (confidence.length >= 3) {
      const avgConf = confidence.slice(-3).reduce((s, c) => s + c.value, 0) / 3;
      if (avgConf < 0.3) {
        triggers.push({ type: 'confidence-low', confidence: 0.8, detectedAt: now });
      }
    }

    return triggers;
  }

  private mapSignalToTrigger(signalType: string): InterventionTriggerType | null {
    const map: Record<string, InterventionTriggerType> = {
      'rage-tap': 'engagement-rage-tap',
      'drop-accuracy': 'engagement-drop-accuracy',
      'long-pause': 'engagement-idle',
      'exit-mid-session': 'engagement-exit-attempt',
    };
    return map[signalType] ?? null;
  }

  private buildStrategy(trigger: InterventionTrigger, profile: LearnerProfile | null): InterventionStrategy {
    const action = this.selectAction(trigger, profile);
    const message = this.generateMessage(action, profile);
    const parentExplanation = this.generateParentExplanation(trigger, action);

    return {
      action,
      trigger,
      priority: this.computePriority(trigger),
      message,
      parentExplanation,
      interrupting: action === 'pause' || action === 'switch-context',
      maxPerSession: MAX_INTERVENTIONS_PER_SESSION,
    };
  }

  private selectAction(trigger: InterventionTrigger, profile: LearnerProfile | null): InterventionAction {
    const defaultAction = TRIGGER_ACTION_MAP[trigger.type];

    // Profile-aware override
    if (profile) {
      if (profile.needs.includes('scaffold_heavy') && defaultAction === 'simplify') {
        return 'scaffold'; // prefer scaffolding over pure simplification
      }
      if (profile.needs.includes('encouragement_boost') && trigger.type === 'confidence-low') {
        return 'encourage';
      }
    }

    return defaultAction;
  }

  private generateMessage(action: InterventionAction, profile: LearnerProfile | null): string {
    const messages: Record<InterventionAction, string> = {
      'simplify': "Let's try something a bit different. You're a thoughtful learner! 🌟",
      'scaffold': "Here's a helper clue — careful thinkers like you use these well! 🧩",
      'switch-context': "Let's explore something new for a moment! Your brain loves variety. 🌈",
      'encourage': "You ARE a brave thinker! Every challenge makes your brain stronger. 💪",
      'slow-down': "Let's think slowly together. The best thinkers take their time. 🤔",
      'increase-challenge': "You're ready for something bigger! Let's level up together. 🚀",
      'pause': "Your brain has been working hard! Take a breath. You're doing amazing. 🌿",
      'shorten-session': "Great thinking today! Let's wrap up strong. 🎯",
      'change-modality': "Let's try this a different way! 🎨",
    };
    return messages[action];
  }

  private generateParentExplanation(trigger: InterventionTrigger, action: InterventionAction): string {
    const explanations: Partial<Record<InterventionTriggerType, string>> = {
      'zone-frustration': 'Your child was finding the challenge level too high. We simplified to rebuild confidence.',
      'engagement-rage-tap': 'We noticed signs of frustration and offered a calming moment.',
      'engagement-drop-accuracy': 'Accuracy dropped significantly. We added supportive scaffolding.',
      'confidence-low': 'Your child seemed uncertain. We provided encouragement to boost confidence.',
      'zone-comfort': 'Your child was breezing through. We increased the challenge to keep them growing.',
    };
    return explanations[trigger.type] ?? `Adaptive intervention: ${action} triggered by ${trigger.type}.`;
  }

  private computePriority(trigger: InterventionTrigger): number {
    const priorities: Partial<Record<InterventionTriggerType, number>> = {
      'zone-frustration': 1,
      'engagement-rage-tap': 2,
      'engagement-exit-attempt': 2,
      'engagement-drop-accuracy': 3,
      'confidence-low': 4,
      'zone-comfort': 6,
    };
    return priorities[trigger.type] ?? 5;
  }

  private isInCooldown(type: InterventionTriggerType, history: readonly InterventionRecord[]): boolean {
    const last = history.filter((r) => r.strategy.trigger.type === type).pop();
    if (!last) return false;
    return Date.now() - last.firedAt < INTERVENTION_COOLDOWN_MS;
  }
}

