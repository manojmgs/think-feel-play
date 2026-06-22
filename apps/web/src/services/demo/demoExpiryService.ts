/**
 * demoExpiryService — 7-day TTL enforcement and re-engagement prompt logic.
 *
 * Checks on every app load whether a DemoKidSession has expired or is nearing
 * expiry, then triggers the appropriate re-engagement prompt.
 *
 * Re-engagement rules (from doc/ftue/01_demo_experience.md §Step 7):
 *   Session 3 completed    → "Did you know {Name} has discovered 3 thinking patterns?"
 *   Day 6 (1 day remaining)→ "{Name}'s thinking history expires in 24 hours. Save it now?"
 *   Day 7 (expired)        → "{Name}'s thinking history has expired. Start fresh or create an account."
 *
 * Anti-dark-pattern rule: Honest storage language. NO countdown timers. NO fear language.
 *
 * @module services/demo/demoExpiryService
 */

import { demoKidStore, type DemoKidSession } from '@/services/storage/demoKidStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ReEngagementTrigger =
  | 'session-3-complete'
  | 'day-6-expiry-warning'
  | 'day-7-expired';

export interface ReEngagementPrompt {
  trigger: ReEngagementTrigger;
  title: string;
  message: string;
  /** CTA label for creating a real account */
  ctaLabel: string;
  /** Whether this is an expiry warning (affects UI urgency) */
  isExpiry: boolean;
}

// ─── Prompt builders ──────────────────────────────────────────────────────────

function buildSessionThreePrompt(childName: string): ReEngagementPrompt {
  return {
    trigger: 'session-3-complete',
    title: `${childName} found 3 thinking patterns 🌟`,
    message: `Did you know ${childName} has discovered 3 thinking patterns? Save them so you can come back to explore more.`,
    ctaLabel: `Save ${childName}'s thinking history`,
    isExpiry: false,
  };
}

function buildDaySixPrompt(childName: string): ReEngagementPrompt {
  return {
    trigger: 'day-6-expiry-warning',
    title: `${childName}'s progress is saved until tomorrow`,
    message: `${childName}'s thinking history is stored on this device. Create a free account to keep it forever.`,
    ctaLabel: `Keep ${childName}'s thinking history`,
    isExpiry: true,
  };
}

function buildExpiredPrompt(childName: string): ReEngagementPrompt {
  return {
    trigger: 'day-7-expired',
    title: `${childName}'s thinking history has cleared`,
    message: `The 7-day local storage has cleared. ${childName} can start a new adventure, or create a free account to save everything going forward.`,
    ctaLabel: 'Create a free account',
    isExpiry: true,
  };
}

// ─── Check TTL ────────────────────────────────────────────────────────────────

function getDaysRemaining(session: DemoKidSession): number {
  const msRemaining = new Date(session.expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
}

function getTotalSessionsAnswered(session: DemoKidSession): number {
  return session.sessions.reduce((sum, s) => sum + s.questions.length, 0);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Check for re-engagement trigger conditions.
 * Returns a prompt to show, or null if no trigger is active.
 *
 * Call on app startup and after each session completes.
 */
export async function checkDemoReEngagement(): Promise<ReEngagementPrompt | null> {
  const session = await demoKidStore.load();

  // No active session
  if (!session) return null;

  // Don't prompt if already converted
  if (session.syncedToCloud) return null;

  const daysRemaining = getDaysRemaining(session);
  const totalAnswered = getTotalSessionsAnswered(session);

  // Day 7 — expired (load() auto-clears; if we still have it, expiry just hit)
  if (daysRemaining === 0) {
    return buildExpiredPrompt(session.childName);
  }

  // Day 6 — 1 day warning
  if (daysRemaining === 1) {
    return buildDaySixPrompt(session.childName);
  }

  // Session 3+ completed trigger
  if (totalAnswered >= 3 && session.conversionAttempts === 0) {
    return buildSessionThreePrompt(session.childName);
  }

  return null;
}

/**
 * Check if any demo data exists (regardless of TTL state).
 * Used to decide whether to show the DemoProgressInvite banner.
 */
export async function hasDemoData(): Promise<boolean> {
  return demoKidStore.has();
}

/**
 * Force clear all demo data (user explicitly chose to start fresh).
 */
export async function clearAllDemoData(): Promise<void> {
  await Promise.all([demoKidStore.clear(), ftueCompletionStore.clear()]);
}

