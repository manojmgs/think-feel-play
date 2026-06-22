/**
 * DemoMigrationService
 *
 * Pure-function engine (no React, no direct I/O) for Sprint 9 — Demo Conversion Engine.
 *
 * Responsibilities:
 *   1. migrate()         — Submit demo sessions to backend for migration to a real profile
 *   2. shouldShowDay3Prompt()  — Fire after session 3 in demo
 *   3. shouldShowDay6Prompt()  — Fire when ≤1 day remains before 7-day expiry
 *   4. getReengagementPrompt() — Return localized honest re-engagement copy
 *   5. isExpired()       — True if demo TTL elapsed
 *   6. daysSinceCreation() — Days since demo was started
 *
 * @module services/demo/DemoMigrationService
 */

import type { DemoKidSession } from '@/services/storage/demoKidStore';
import { ApiClient } from '@/services/api/ApiClient';

// ── Types ─────────────────────────────────────────────────────────────────────

export type ReengagementPromptType = 'day3' | 'day6' | null;

export interface ReengagementPrompt {
  type: ReengagementPromptType;
  /** Localized headline */
  headline: string;
  /** Localized body text */
  body: string;
  /** Localized CTA */
  cta: string;
  /** Days remaining before expiry (0 = today) */
  daysRemaining: number;
}

export interface MigrationResult {
  success: boolean;
  migratedSessions: number;
  profileId: number;
  error?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const DAY_3_SESSION_THRESHOLD = 3;
const DAY_6_DAYS_REMAINING_THRESHOLD = 1;

// ── Pure helpers ──────────────────────────────────────────────────────────────

/** Return days since the demo was created (floored). */
export function daysSinceCreation(session: DemoKidSession): number {
  const createdMs = new Date(session.createdAt).getTime();
  const elapsed = Date.now() - createdMs;
  return Math.floor(elapsed / (1000 * 60 * 60 * 24));
}

/** Return days remaining until expiry (0 if expired). */
export function daysUntilExpiry(session: DemoKidSession): number {
  const expiresMs = new Date(session.expiresAt).getTime();
  const remaining = expiresMs - Date.now();
  return Math.max(0, Math.ceil(remaining / (1000 * 60 * 60 * 24)));
}

/** True if the 7-day TTL has elapsed. */
export function isExpired(session: DemoKidSession): boolean {
  return new Date(session.expiresAt).getTime() < Date.now();
}

/**
 * Day 3 prompt: show after the child has completed at least 3 demo sessions.
 * Fires at most once (checked by caller before incrementConversionAttempts).
 */
export function shouldShowDay3Prompt(session: DemoKidSession): boolean {
  if (isExpired(session)) return false;
  if (session.conversionAttempts > 0) return false; // already prompted
  return session.sessions.length >= DAY_3_SESSION_THRESHOLD;
}

/**
 * Day 6 prompt: show when ≤1 day remains before expiry.
 * Fires regardless of session count — last-chance re-engagement.
 */
export function shouldShowDay6Prompt(session: DemoKidSession): boolean {
  if (isExpired(session)) return false;
  return daysUntilExpiry(session) <= DAY_6_DAYS_REMAINING_THRESHOLD;
}

/**
 * Which re-engagement prompt should show (priority: day6 > day3 > null).
 */
export function getPromptType(session: DemoKidSession): ReengagementPromptType {
  if (shouldShowDay6Prompt(session)) return 'day6';
  if (shouldShowDay3Prompt(session)) return 'day3';
  return null;
}

// ── Localized copy (honest, non-manipulative) ─────────────────────────────────

const PROMPTS: Record<string, Record<'day3' | 'day6', Omit<ReengagementPrompt, 'type' | 'daysRemaining'>>> = {
  en: {
    day3: {
      headline: `${''}\u{1F331} Your child's thinking journey is taking shape`,
      body: "You've seen how your child thinks. Create a free account to keep their insights safe and build on them.",
      cta: 'Save your child\'s progress',
    },
    day6: {
      headline: '\u23F1\uFE0F Your demo data clears tomorrow',
      body: "Your child's thinking patterns will be lost unless you create a free account today. No credit card needed.",
      cta: 'Keep this data',
    },
  },
  es: {
    day3: {
      headline: '\u{1F331} El pensamiento de tu hijo está tomando forma',
      body: 'Has visto cómo piensa tu hijo. Crea una cuenta gratuita para guardar sus avances.',
      cta: 'Guardar el progreso',
    },
    day6: {
      headline: '\u23F1\uFE0F Tus datos de demo se borran mañana',
      body: 'Los patrones de pensamiento de tu hijo se perderán si no creas una cuenta gratuita hoy.',
      cta: 'Conservar estos datos',
    },
  },
  hi: {
    day3: {
      headline: '\u{1F331} आपके बच्चे की सोच आकार ले रही है',
      body: 'आपने देखा कि आपका बच्चा कैसे सोचता है। उनकी प्रगति बचाने के लिए मुफ़्त खाता बनाएं।',
      cta: 'प्रगति सहेजें',
    },
    day6: {
      headline: '\u23F1\uFE0F कल डेमो डेटा साफ़ हो जाएगा',
      body: 'मुफ़्त खाता न बनाने पर आपके बच्चे के विचार पैटर्न खो जाएंगे।',
      cta: 'डेटा बचाएं',
    },
  },
};

/**
 * Build a localized re-engagement prompt for the given session and language.
 * Returns null if no prompt should be shown.
 */
export function getReengagementPrompt(
  session: DemoKidSession,
  lang = 'en',
): ReengagementPrompt | null {
  const type = getPromptType(session);
  if (!type) return null;

  const copy = PROMPTS[lang]?.[type] ?? PROMPTS['en'][type];
  return {
    type,
    ...copy,
    daysRemaining: daysUntilExpiry(session),
  };
}

// ── Migration (calls ApiClient — side-effectful, not pure) ───────────────────

/**
 * Migrate all demo sessions to a real child profile in MariaDB.
 * Called once after the user completes real FTUE.
 *
 * @param session       The DemoKidSession from IndexedDB
 * @param childProfileId  The real profile ID returned by /ftue/complete
 * @returns MigrationResult
 */
export async function migrate(
  session: DemoKidSession,
  childProfileId: number,
): Promise<MigrationResult> {
  if (!session.sessions.length) {
    return { success: true, migratedSessions: 0, profileId: childProfileId };
  }

  const res = await ApiClient.ftue.migrateDemo({
    childProfileId,
    childName: session.childName,
    ageGroup: session.ageGroup,
    demoSessions: session.sessions,
    demoCreatedAt: session.createdAt,
    insightGenerated: session.insightGenerated,
  });

  if (res.error || !res.data) {
    return {
      success: false,
      migratedSessions: 0,
      profileId: childProfileId,
      error: res.error ?? 'Unknown migration error',
    };
  }

  return {
    success: true,
    migratedSessions: res.data.migratedSessions,
    profileId: childProfileId,
  };
}

export const DemoMigrationService = {
  daysSinceCreation,
  daysUntilExpiry,
  isExpired,
  shouldShowDay3Prompt,
  shouldShowDay6Prompt,
  getPromptType,
  getReengagementPrompt,
  migrate,
} as const;

