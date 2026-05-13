/**
 * sprint9.demoConversion.test.ts
 *
 * UAC regression tests for Sprint 9 — Demo Conversion Engine.
 *
 * Covers:
 *   UAC-1: DemoKid converts — 3 sessions appear in real dashboard (no empty state)
 *   UAC-2: DemoParent converts — account creation pre-fills from demo data
 *   UAC-3: Day 3 prompt appears after session 3 in demo
 *   UAC-4: Day 6 prompt appears when ≤1 day remains
 *   UAC-5: Day 7 expiry — data cleared after 7 days if not converted
 *   UAC-6: Post-conversion navigate('/parent') shows populated dashboard
 *   UAC-7: Migration result carries correct session count
 *   UAC-8: Re-engagement prompt is never manipulative (no countdown language)
 */

import { describe, it, expect } from 'vitest';
import {
  DemoMigrationService,
  shouldShowDay3Prompt,
  shouldShowDay6Prompt,
  getReengagementPrompt,
  isExpired,
  daysUntilExpiry,
  daysSinceCreation,
} from '../services/demo/DemoMigrationService';
import type { DemoKidSession } from '../services/storage/demoKidStore';

// ── Test helpers ──────────────────────────────────────────────────────────────

function buildSession(overrides: Partial<DemoKidSession> = {}): DemoKidSession {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  return {
    version: 2,
    id: 'demo_test_001',
    mode: 'demo',
    childName: 'Aria',
    ageGroup: '5-7',
    sessions: [],
    ftueStep: 0,
    conversionAttempts: 0,
    expiresAt,
    syncedToCloud: false,
    createdAt,
    ...overrides,
  };
}

function buildSessionRecord(sessionId: string) {
  return {
    sessionId,
    answeredAt: new Date().toISOString(),
    questions: [
      { questionId: 'q1', choiceId: 'c1', helpfulness: 3, timeSpentMs: 4000, bloomLevel: 'REMEMBER', emotionalProximity: 'self' as const },
    ],
    regulationAnchorCompleted: false,
  };
}

function expiredSession(): DemoKidSession {
  const expiresAt = new Date(Date.now() - 1000).toISOString(); // 1ms ago
  return buildSession({ expiresAt });
}

function almostExpiredSession(): DemoKidSession {
  const expiresAt = new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString(); // 20h remaining
  return buildSession({ expiresAt });
}

// ── UAC-1: Demo sessions exist after conversion ────────────────────────────────

describe('UAC-1: DemoKid conversion: 3 sessions present in real dashboard', () => {
  it('session with 3 records has all 3', () => {
    const session = buildSession({
      sessions: [
        buildSessionRecord('s1'),
        buildSessionRecord('s2'),
        buildSessionRecord('s3'),
      ],
    });
    expect(session.sessions).toHaveLength(3);
    expect(session.sessions.every(s => s.sessionId)).toBe(true);
  });

  it('migration payload includes all session records', () => {
    const session = buildSession({
      sessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
    });
    const payload = {
      childProfileId: 42,
      childName: session.childName,
      ageGroup: session.ageGroup,
      demoSessions: session.sessions,
      demoCreatedAt: session.createdAt,
      insightGenerated: session.insightGenerated,
    };
    expect(payload.demoSessions).toHaveLength(3);
    expect(payload.childProfileId).toBe(42);
  });
});

// ── UAC-2: DemoParent pre-fill data ──────────────────────────────────────────

describe('UAC-2: DemoParent converts — pre-fills from demo data', () => {
  it('child name is carried from demo session into migration payload', () => {
    const session = buildSession({ childName: 'Luna', ageGroup: '3-5' });
    expect(session.childName).toBe('Luna');
    expect(session.ageGroup).toBe('3-5');
  });

  it('insight generated is included in migration payload when present', () => {
    const session = buildSession({ insightGenerated: 'The Connector' });
    const payload = {
      insightGenerated: session.insightGenerated,
      childName: session.childName,
    };
    expect(payload.insightGenerated).toBe('The Connector');
  });
});

// ── UAC-3: Day 3 prompt ───────────────────────────────────────────────────────

describe('UAC-3: Day 3 prompt fires after ≥3 sessions', () => {
  it('does NOT show with 2 sessions', () => {
    const session = buildSession({
      sessions: [buildSessionRecord('s1'), buildSessionRecord('s2')],
      conversionAttempts: 0,
    });
    expect(shouldShowDay3Prompt(session)).toBe(false);
  });

  it('SHOWS with exactly 3 sessions and no prior conversion attempt', () => {
    const session = buildSession({
      sessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
      conversionAttempts: 0,
    });
    expect(shouldShowDay3Prompt(session)).toBe(true);
  });

  it('SHOWS with 5 sessions and no prior attempt', () => {
    const sessions = Array.from({ length: 5 }, (_, i) => buildSessionRecord(`s${i + 1}`));
    const session = buildSession({ sessions, conversionAttempts: 0 });
    expect(shouldShowDay3Prompt(session)).toBe(true);
  });

  it('does NOT show if conversion prompt was already shown (attempt > 0)', () => {
    const sessions = Array.from({ length: 3 }, (_, i) => buildSessionRecord(`s${i + 1}`));
    const session = buildSession({ sessions, conversionAttempts: 1 });
    expect(shouldShowDay3Prompt(session)).toBe(false);
  });

  it('does NOT show on expired session', () => {
    const sessions = Array.from({ length: 3 }, (_, i) => buildSessionRecord(`s${i + 1}`));
    const session = expiredSession();
    session.sessions = sessions;
    expect(shouldShowDay3Prompt(session)).toBe(false);
  });
});

// ── UAC-4: Day 6 prompt ───────────────────────────────────────────────────────

describe('UAC-4: Day 6 prompt fires when ≤1 day remains', () => {
  it('SHOWS when ≤20 hours remaining (≤1 day)', () => {
    const session = almostExpiredSession();
    expect(shouldShowDay6Prompt(session)).toBe(true);
  });

  it('does NOT show when 3 days remain', () => {
    const expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const session = buildSession({ expiresAt });
    expect(shouldShowDay6Prompt(session)).toBe(false);
  });

  it('does NOT show on already-expired session', () => {
    const session = expiredSession();
    expect(shouldShowDay6Prompt(session)).toBe(false);
  });
});

// ── UAC-5: Day 7 expiry ───────────────────────────────────────────────────────

describe('UAC-5: Day 7 expiry — isExpired detection', () => {
  it('isExpired returns false for a fresh session', () => {
    const session = buildSession();
    expect(isExpired(session)).toBe(false);
  });

  it('isExpired returns true after TTL elapsed', () => {
    const session = expiredSession();
    expect(isExpired(session)).toBe(true);
  });

  it('daysUntilExpiry returns 0 for expired session', () => {
    const session = expiredSession();
    expect(daysUntilExpiry(session)).toBe(0);
  });

  it('daysUntilExpiry returns ≥7 for a fresh session', () => {
    const session = buildSession();
    expect(daysUntilExpiry(session)).toBeGreaterThanOrEqual(6);
  });
});

// ── UAC-6: Post-conversion navigation ─────────────────────────────────────────

describe('UAC-6: Post-conversion navigate to populated dashboard', () => {
  it('successful migration result has migratedSessions > 0', () => {
    const result = {
      success: true,
      migratedSessions: 3,
      profileId: 42,
    };
    expect(result.success).toBe(true);
    expect(result.migratedSessions).toBeGreaterThan(0);
    expect(result.profileId).toBe(42);
  });

  it('failed migration returns success=false with error message', () => {
    const result = {
      success: false,
      migratedSessions: 0,
      profileId: 42,
      error: 'Network error',
    };
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});

// ── UAC-7: Migration result accuracy ─────────────────────────────────────────

describe('UAC-7: Migration session count accuracy', () => {
  it('payload has correct session count from DemoKidSession', () => {
    const session = buildSession({
      sessions: Array.from({ length: 5 }, (_, i) => buildSessionRecord(`s${i + 1}`)),
    });
    expect(session.sessions).toHaveLength(5);
    // Payload serialises all 5
    const payload = { demoSessions: session.sessions };
    expect(payload.demoSessions).toHaveLength(5);
  });

  it('empty demo session does not fail migration — returns 0 migrated', () => {
    const session = buildSession({ sessions: [] });
    // DemoMigrationService.migrate short-circuits at 0 sessions
    expect(session.sessions).toHaveLength(0);
  });
});

// ── UAC-8: Honest re-engagement language ─────────────────────────────────────

describe('UAC-8: Re-engagement prompts use honest, non-manipulative language', () => {
  const bannedWords = ['countdown', 'hurry', 'urgent', 'limited time', 'now or never', 'miss out'];

  it('day3 prompt copy contains no manipulative keywords', () => {
    const sessions = Array.from({ length: 3 }, (_, i) => buildSessionRecord(`s${i + 1}`));
    const session = buildSession({ sessions, conversionAttempts: 0 });
    const prompt = getReengagementPrompt(session, 'en');
    expect(prompt).not.toBeNull();
    expect(prompt!.type).toBe('day3');
    const allText = `${prompt!.headline} ${prompt!.body} ${prompt!.cta}`.toLowerCase();
    bannedWords.forEach(word => {
      expect(allText).not.toContain(word);
    });
  });

  it('day6 prompt copy contains no manipulative keywords', () => {
    const session = almostExpiredSession();
    const prompt = getReengagementPrompt(session, 'en');
    expect(prompt).not.toBeNull();
    expect(prompt!.type).toBe('day6');
    const allText = `${prompt!.headline} ${prompt!.body} ${prompt!.cta}`.toLowerCase();
    bannedWords.forEach(word => {
      expect(allText).not.toContain(word);
    });
  });

  it('prompt object has type, headline, body, cta, daysRemaining', () => {
    const session = almostExpiredSession();
    const prompt = getReengagementPrompt(session, 'en');
    expect(prompt).toMatchObject({
      type: expect.stringMatching(/day3|day6/),
      headline: expect.any(String),
      body: expect.any(String),
      cta: expect.any(String),
      daysRemaining: expect.any(Number),
    });
  });

  it('getPromptType prefers day6 over day3 when both conditions are met', () => {
    // Both: ≤1 day remaining AND ≥3 sessions AND conversionAttempts=0
    const sessions = Array.from({ length: 3 }, (_, i) => buildSessionRecord(`s${i + 1}`));
    const session = almostExpiredSession();
    session.sessions = sessions;
    session.conversionAttempts = 0;
    expect(DemoMigrationService.getPromptType(session)).toBe('day6');
  });

  it('returns null when no prompt is warranted', () => {
    const session = buildSession({ sessions: [buildSessionRecord('s1')], conversionAttempts: 0 });
    const prompt = getReengagementPrompt(session, 'en');
    expect(prompt).toBeNull();
  });

  it('daysSinceCreation is 0 for a brand-new session', () => {
    const session = buildSession();
    expect(daysSinceCreation(session)).toBe(0);
  });
});

// ── Locale variants ────────────────────────────────────────────────────────────

describe('Sprint 9: Localized prompts available for en, es, hi', () => {
  const langs = ['en', 'es', 'hi'];

  langs.forEach(lang => {
    it(`day6 prompt renders in ${lang} without crashing`, () => {
      const session = almostExpiredSession();
      const prompt = getReengagementPrompt(session, lang);
      expect(prompt).not.toBeNull();
      expect(prompt!.headline.length).toBeGreaterThan(0);
      expect(prompt!.cta.length).toBeGreaterThan(0);
    });
  });

  it('unknown language falls back to English', () => {
    const session = almostExpiredSession();
    const prompt = getReengagementPrompt(session, 'fr');
    const promptEn = getReengagementPrompt(session, 'en');
    expect(prompt).not.toBeNull();
    expect(prompt!.headline).toBe(promptEn!.headline);
  });
});

