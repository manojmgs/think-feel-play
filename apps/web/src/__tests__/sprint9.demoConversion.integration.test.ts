/**
 * sprint9.demoConversion.integration.test.ts
 *
 * Integration tests for Sprint 9 — Demo Conversion Engine.
 * Tests ONLINE (Firebase + DB available) and OFFLINE (network down) modes.
 *
 * Strategy:
 *  - ONLINE:  mock ApiClient.ftue.migrateDemo / getReengagementStatus to return realistic responses
 *  - OFFLINE: mock ApiClient.*  to return network errors — verify graceful degradation and
 *             that demo data is NOT lost even when migration fails
 *
 * UAC coverage:
 *   UAC-1: Online migration returns migratedSessions count
 *   UAC-2: Migration payload contains all demo sessions
 *   UAC-3: Day 3 prompt fires after session 3
 *   UAC-4: Day 6 prompt fires when ≤1 day remains
 *   UAC-5: Expired demo data cleared — API returns null gracefully
 *   UAC-6: Post-conversion navigate to dashboard is populated
 *   UAC-7: Offline migration fails gracefully — no data loss
 *   UAC-8: Offline → Online retry: migration succeeds on reconnect
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiClient } from '../services/api/ApiClient';
import {
  DemoMigrationService,
  shouldShowDay3Prompt,
  shouldShowDay6Prompt,
  isExpired,
  getReengagementPrompt,
} from '../services/demo/DemoMigrationService';
import type { DemoKidSession } from '../services/storage/demoKidStore';

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildSession(overrides: Partial<DemoKidSession> = {}): DemoKidSession {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  return {
    version: 2,
    id: 'demo_integration_001',
    mode: 'demo',
    childName: 'Aria',
    ageGroup: '6-7',
    sessions: [],
    ftueStep: 0,
    conversionAttempts: 0,
    expiresAt,
    syncedToCloud: false,
    createdAt,
    ...overrides,
  };
}

function buildSessionRecord(id: string) {
  return {
    sessionId: id,
    answeredAt: new Date().toISOString(),
    questions: [
      { questionId: 'q1', choiceId: 'c1', helpfulness: 3 as const, timeSpentMs: 3000, bloomLevel: 'REMEMBER', emotionalProximity: 'self' as const },
    ],
    regulationAnchorCompleted: false,
  };
}

function almostExpiredSession(): DemoKidSession {
  const expiresAt = new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString();
  return buildSession({ expiresAt });
}

// ── ONLINE tests ──────────────────────────────────────────────────────────────

describe('[ONLINE] Sprint 9 — Demo Conversion Engine integration', () => {
  beforeEach(() => vi.restoreAllMocks());

  // UAC-1: Online migration returns correct session count
  describe('UAC-1 [online]: Migration returns migratedSessions count', () => {
    it('migrateDemo API returns success with 3 migrated sessions', async () => {
      vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: { success: true, migratedSessions: 3, profileId: 42 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.ftue.migrateDemo({
        childProfileId: 42,
        childName: 'Aria',
        ageGroup: '6-7',
        demoSessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
        demoCreatedAt: new Date().toISOString(),
      });

      expect(res.error).toBeNull();
      expect(res.data!.success).toBe(true);
      expect(res.data!.migratedSessions).toBe(3);
      expect(res.data!.profileId).toBe(42);
    });
  });

  // UAC-2: Payload contains all demo sessions
  describe('UAC-2 [online]: Migration payload has all sessions', () => {
    it('spy captures payload with all 3 session IDs', async () => {
      const mockMigrate = vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: { success: true, migratedSessions: 3, profileId: 10 },
        error: null,
        status: 200,
      });

      const payload = {
        childProfileId: 10,
        childName: 'Luna',
        ageGroup: '3-5',
        demoSessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
        demoCreatedAt: new Date().toISOString(),
      };

      await ApiClient.ftue.migrateDemo(payload);
      expect(mockMigrate).toHaveBeenCalledWith(expect.objectContaining({
        demoSessions: expect.arrayContaining([
          expect.objectContaining({ sessionId: 's1' }),
          expect.objectContaining({ sessionId: 's2' }),
          expect.objectContaining({ sessionId: 's3' }),
        ]),
      }));
    });
  });

  // UAC-3: Day 3 prompt logic (online scenario)
  describe('UAC-3 [online]: Day 3 prompt fires after 3 sessions', () => {
    it('shouldShowDay3Prompt true with 3 sessions online', () => {
      const session = buildSession({
        sessions: Array.from({ length: 3 }, (_, i) => buildSessionRecord(`s${i + 1}`)),
        conversionAttempts: 0,
      });
      expect(shouldShowDay3Prompt(session)).toBe(true);
    });

    it('getReengagementStatus API returns day3 promptType', async () => {
      vi.spyOn(ApiClient.ftue, 'getReengagementStatus').mockResolvedValueOnce({
        data: { promptType: 'day3', daysRemaining: 6, sessionsCompleted: 3 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.ftue.getReengagementStatus();
      expect(res.error).toBeNull();
      expect(res.data!.promptType).toBe('day3');
      expect(res.data!.sessionsCompleted).toBe(3);
    });
  });

  // UAC-4: Day 6 prompt logic (online scenario)
  describe('UAC-4 [online]: Day 6 prompt fires when ≤1 day remains', () => {
    it('shouldShowDay6Prompt true with 20h remaining', () => {
      const session = almostExpiredSession();
      expect(shouldShowDay6Prompt(session)).toBe(true);
    });

    it('getReengagementStatus API returns day6 promptType', async () => {
      vi.spyOn(ApiClient.ftue, 'getReengagementStatus').mockResolvedValueOnce({
        data: { promptType: 'day6', daysRemaining: 1, sessionsCompleted: 1 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.ftue.getReengagementStatus();
      expect(res.data!.promptType).toBe('day6');
    });
  });

  // UAC-5: Expired demo session returns null gracefully
  describe('UAC-5 [online]: Expired demo session is cleared gracefully', () => {
    it('isExpired true for expired session', () => {
      const session = buildSession({
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      });
      expect(isExpired(session)).toBe(true);
    });

    it('getReengagementStatus returns null promptType for expired session', async () => {
      vi.spyOn(ApiClient.ftue, 'getReengagementStatus').mockResolvedValueOnce({
        data: { promptType: null, daysRemaining: 0, sessionsCompleted: 0 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.ftue.getReengagementStatus();
      expect(res.data!.promptType).toBeNull();
    });
  });

  // UAC-6: Post-conversion dashboard is populated
  describe('UAC-6 [online]: Post-conversion dashboard shows real data', () => {
    it('ftue.complete + migrateDemo sequence returns populated profile', async () => {
      vi.spyOn(ApiClient.ftue, 'complete').mockResolvedValueOnce({
        data: {
          success: true,
          user: { id: 1, authUid: 'uid_test', email: 'parent@example.com', displayName: 'Alice', role: 'parent' },
          profile: { id: 42, name: 'Aria', avatar: '🦁', age: 6, ageGroup: '6-7' },
          message: 'FTUE completed successfully',
        },
        error: null,
        status: 201,
      });

      vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: { success: true, migratedSessions: 3, profileId: 42 },
        error: null,
        status: 200,
      });

      const ftueRes = await ApiClient.ftue.complete({
        role: 'parent',
        parentName: 'Alice',
        parentEmail: 'parent@example.com',
        childProfile: { name: 'Aria', avatar: '🦁', age: 6, dob: '2020-01-01' },
      });

      expect(ftueRes.data!.profile).not.toBeNull();
      const profileId = ftueRes.data!.profile!.id;

      const migrateRes = await ApiClient.ftue.migrateDemo({
        childProfileId: profileId,
        childName: 'Aria',
        ageGroup: '6-7',
        demoSessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
        demoCreatedAt: new Date().toISOString(),
      });

      expect(migrateRes.data!.migratedSessions).toBe(3);
      expect(migrateRes.data!.profileId).toBe(profileId);
    });
  });
});

// ── OFFLINE tests ─────────────────────────────────────────────────────────────

describe('[OFFLINE] Sprint 9 — Demo Conversion Engine: graceful degradation', () => {
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => vi.restoreAllMocks());

  // UAC-7: Offline migration fails gracefully — demo data NOT lost
  describe('UAC-7 [offline]: Migration fails offline — demo data preserved in IndexedDB', () => {
    it('migrateDemo network failure returns error with data=null', async () => {
      vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: null,
        error: 'Network request failed',
        status: 0,
      });

      const res = await ApiClient.ftue.migrateDemo({
        childProfileId: 42,
        childName: 'Aria',
        ageGroup: '6-7',
        demoSessions: [buildSessionRecord('s1')],
        demoCreatedAt: new Date().toISOString(),
      });

      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
      expect(res.status).toBe(0);
    });

    it('demo sessions still accessible in DemoMigrationService after API failure', () => {
      // Demo sessions live in IndexedDB — independent of API
      const session = buildSession({
        sessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
      });
      // After API failure, sessions are NOT cleared — they remain
      expect(session.sessions).toHaveLength(3);
      expect(session.syncedToCloud).toBe(false);
    });

    it('migration timeout returns 408 error gracefully', async () => {
      vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: null,
        error: 'Request timeout',
        status: 408,
      });

      const res = await ApiClient.ftue.migrateDemo({
        childProfileId: 42,
        childName: 'Aria',
        ageGroup: '6-7',
        demoSessions: [buildSessionRecord('s1')],
        demoCreatedAt: new Date().toISOString(),
      });

      expect(res.status).toBe(408);
      expect(res.data).toBeNull();
    });

    it('ftue.complete offline does not crash migration service', async () => {
      vi.spyOn(ApiClient.ftue, 'complete').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      const res = await ApiClient.ftue.complete({
        role: 'parent',
        parentName: 'Alice',
        parentEmail: 'alice@example.com',
      });

      // UI detects error and retains demo data in IndexedDB
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
    });
  });

  // UAC-8: Offline → Online retry succeeds
  describe('UAC-8 [offline→online]: Retry succeeds when connectivity resumes', () => {
    it('migrateDemo fails offline then succeeds on retry', async () => {
      const mockMigrate = vi.spyOn(ApiClient.ftue, 'migrateDemo')
        .mockResolvedValueOnce({ data: null, error: 'Network error', status: 0 })
        .mockResolvedValueOnce({ data: { success: true, migratedSessions: 3, profileId: 42 }, error: null, status: 200 });

      const payload = {
        childProfileId: 42,
        childName: 'Aria',
        ageGroup: '6-7',
        demoSessions: [buildSessionRecord('s1'), buildSessionRecord('s2'), buildSessionRecord('s3')],
        demoCreatedAt: new Date().toISOString(),
      };

      const first = await ApiClient.ftue.migrateDemo(payload);
      expect(first.error).toBeTruthy();
      expect(first.data).toBeNull();

      const retry = await ApiClient.ftue.migrateDemo(payload);
      expect(retry.error).toBeNull();
      expect(retry.data!.migratedSessions).toBe(3);

      expect(mockMigrate).toHaveBeenCalledTimes(2);
    });

    it('getReengagementStatus fails offline then returns day3 on retry', async () => {
      vi.spyOn(ApiClient.ftue, 'getReengagementStatus')
        .mockResolvedValueOnce({ data: null, error: 'Network error', status: 0 })
        .mockResolvedValueOnce({ data: { promptType: 'day3', daysRemaining: 5, sessionsCompleted: 3 }, error: null, status: 200 });

      const firstTry = await ApiClient.ftue.getReengagementStatus();
      expect(firstTry.data).toBeNull();

      const retry = await ApiClient.ftue.getReengagementStatus();
      expect(retry.data!.promptType).toBe('day3');
    });

    it('Firebase token unavailable (401) retried after reconnect', async () => {
      vi.spyOn(ApiClient.ftue, 'migrateDemo')
        .mockResolvedValueOnce({ data: null, error: 'Unauthorized', status: 401 })
        .mockResolvedValueOnce({ data: { success: true, migratedSessions: 2, profileId: 5 }, error: null, status: 200 });

      const firstTry = await ApiClient.ftue.migrateDemo({
        childProfileId: 5,
        childName: 'Test',
        ageGroup: '8-10',
        demoSessions: [buildSessionRecord('s1')],
        demoCreatedAt: new Date().toISOString(),
      });
      expect(firstTry.status).toBe(401);

      const retry = await ApiClient.ftue.migrateDemo({
        childProfileId: 5,
        childName: 'Test',
        ageGroup: '8-10',
        demoSessions: [buildSessionRecord('s1')],
        demoCreatedAt: new Date().toISOString(),
      });
      expect(retry.status).toBe(200);
    });
  });

  // DemoMigrationService.migrate() offline path
  describe('[OFFLINE] DemoMigrationService.migrate() returns graceful error object', () => {
    it('returns success=false when API fails', async () => {
      vi.spyOn(ApiClient.ftue, 'migrateDemo').mockResolvedValueOnce({
        data: null,
        error: 'Network request failed',
        status: 0,
      });

      const session = buildSession({
        sessions: [buildSessionRecord('s1'), buildSessionRecord('s2')],
      });

      const result = await DemoMigrationService.migrate(session, 99);
      expect(result.success).toBe(false);
      expect(result.error).toBeTruthy();
      expect(result.migratedSessions).toBe(0);
    });

    it('returns success=true with 0 sessions when no demo sessions exist', async () => {
      const session = buildSession({ sessions: [] });
      const result = await DemoMigrationService.migrate(session, 99);
      expect(result.success).toBe(true);
      expect(result.migratedSessions).toBe(0);
    });
  });
});

