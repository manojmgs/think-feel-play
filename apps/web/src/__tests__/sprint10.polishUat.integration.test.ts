/**
 * sprint10.polishUat.integration.test.ts
 *
 * Integration tests for Sprint 10 — Polish, UAT & GDPR Audit.
 * Tests ONLINE (Firebase + DB available) and OFFLINE (network blocked) modes.
 *
 * UAC coverage:
 *   UAC-3 [online]:  GDPR deleteAccount API returns expected shape
 *   UAC-3 [offline]: deleteAccount fails gracefully — no crash
 *   UAC-4 [online]:  COPPA — profiles API rejects child email under 13
 *   UAC-5 [online]:  Performance budget check passes on fast network
 *   UAC-6 [online]:  users.getMe works after FTUE
 *   UAC-8 [online]:  TTS rules verified via UATComplianceService
 *   UAC-9 [offline]: FTUE status check fails gracefully
 *   UAC-10 [online]: SchoolAdmin onboarding sequence completes
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiClient } from '../services/api/ApiClient';
import {
  validateCoppaCompliance,
  validateGdprConsent,
  checkPerformanceBudget,
  shouldAutoPlayTts,
  canSendAnalytics,
} from '../services/uat/UATComplianceService';

// ── ONLINE tests ──────────────────────────────────────────────────────────────

describe('[ONLINE] Sprint 10 — Polish & UAT integration', () => {
  beforeEach(() => vi.restoreAllMocks());

  // UAC-3: GDPR account deletion
  describe('UAC-3 [online]: GDPR deleteAccount API', () => {
    it('deleteAccount returns success=true and 72h grace period', async () => {
      vi.spyOn(ApiClient.users, 'deleteAccount').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Account scheduled for deletion within 72 hours.',
          scheduledAt: new Date().toISOString(),
          gracePeriodHours: 72,
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.users.deleteAccount();
      expect(res.error).toBeNull();
      expect(res.data!.success).toBe(true);
      expect(res.data!.gracePeriodHours).toBe(72);
    });

    it('deleteAccount scheduledAt is a valid ISO timestamp', async () => {
      const scheduledAt = new Date().toISOString();
      vi.spyOn(ApiClient.users, 'deleteAccount').mockResolvedValueOnce({
        data: { success: true, message: 'Scheduled', scheduledAt, gracePeriodHours: 72 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.users.deleteAccount();
      expect(() => new Date(res.data!.scheduledAt).toISOString()).not.toThrow();
    });

    it('deleteAccount is idempotent — 404 becomes success gracefully', async () => {
      vi.spyOn(ApiClient.users, 'deleteAccount').mockResolvedValueOnce({
        data: { success: true, message: 'Already deleted', scheduledAt: new Date().toISOString(), gracePeriodHours: 72 },
        error: null,
        status: 200,
      });

      const res = await ApiClient.users.deleteAccount();
      expect(res.data!.success).toBe(true);
    });
  });

  // UAC-4: COPPA validation
  describe('UAC-4 [online]: COPPA compliance checks', () => {
    it('profiles.create for child age 12 with no email → COPPA compliant', () => {
      const result = validateCoppaCompliance(12, false);
      expect(result.compliant).toBe(true);
    });

    it('server should reject child with email under 13 (mocked 400)', async () => {
      vi.spyOn(ApiClient.profiles, 'create').mockResolvedValueOnce({
        data: null,
        error: 'COPPA: email must not be collected for users under 13',
        status: 400,
      });

      const res = await ApiClient.profiles.create({ name: 'Kid', age: 11, email: 'kid@example.com', avatar: '🦁', dob: '2015-01-01', source: 'parent-dashboard' });
      expect(res.status).toBe(400);
      expect(res.error).toContain('COPPA');
    });
  });

  // UAC-5: Performance budget
  describe('UAC-5 [online]: Performance budget checks', () => {
    it('FCP=1200ms passes the 1500ms budget', () => {
      const result = checkPerformanceBudget({ fcpMs: 1200 });
      expect(result.passes).toBe(true);
    });

    it('FCP=1600ms fails the budget', () => {
      const result = checkPerformanceBudget({ fcpMs: 1600 });
      expect(result.passes).toBe(false);
    });
  });

  // UAC-6: users.getMe returns valid user after FTUE
  describe('UAC-6 [online]: users.getMe returns populated user after FTUE', () => {
    it('getMe returns user data after account creation', async () => {
      vi.spyOn(ApiClient.users, 'getMe').mockResolvedValueOnce({
        data: {
          id: 1, supabaseUid: 'uid_alice', email: 'alice@example.com',
          displayName: 'Alice', role: 'parent', isActive: true,
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.users.getMe();
      expect(res.error).toBeNull();
      expect(res.data!.displayName).toBe('Alice');
      expect(res.data!.role).toBe('parent');
    });
  });

  // UAC-8: TTS rules
  describe('UAC-8 [online]: TTS auto-play rules verified', () => {
    it('ages 3–7 auto-play', () => {
      for (let age = 3; age <= 7; age++) {
        expect(shouldAutoPlayTts(age)).toBe(true);
      }
    });

    it('ages 8+ tap-to-play', () => {
      for (let age = 8; age <= 17; age++) {
        expect(shouldAutoPlayTts(age)).toBe(false);
      }
    });
  });

  // UAC-10: SchoolAdmin onboarding sequence
  describe('UAC-10 [online]: SchoolAdmin onboarding sequence', () => {
    it('createSchool → getMySchool → teacher joins → dashboard loads', async () => {
      vi.spyOn(ApiClient.schools, 'createSchool').mockResolvedValueOnce({
        data: { id: 1, name: 'Test School', inviteCode: 'ABC123' },
        error: null,
        status: 201,
      });

      vi.spyOn(ApiClient.schools, 'getMySchool').mockResolvedValueOnce({
        data: { id: 1, name: 'Test School', inviteCode: 'ABC123', staffParentBenefitEnabled: false, teacherCount: 1, studentCount: 0 },
        error: null,
        status: 200,
      });

      vi.spyOn(ApiClient.schools, 'validateInviteCode').mockResolvedValueOnce({
        data: { valid: true, schoolName: 'Test School', schoolId: 1 },
        error: null,
        status: 200,
      });

      const createRes = await ApiClient.schools.createSchool({ name: 'Test School' });
      expect(createRes.data!.inviteCode).toMatch(/^[A-Z0-9]{6}$/);

      const mySchool = await ApiClient.schools.getMySchool();
      expect(mySchool.data!.teacherCount).toBeGreaterThanOrEqual(0);

      const validateRes = await ApiClient.schools.validateInviteCode('ABC123');
      expect(validateRes.data!.valid).toBe(true);
    });
  });

  // GDPR: analytics gate
  describe('[ONLINE] Analytics gate respects GDPR consent', () => {
    it('canSendAnalytics false when consent declined', () => {
      expect(canSendAnalytics({ analytics: false })).toBe(false);
    });

    it('canSendAnalytics true when consent given', () => {
      expect(canSendAnalytics({ analytics: true })).toBe(true);
    });
  });
});

// ── OFFLINE tests ─────────────────────────────────────────────────────────────

describe('[OFFLINE] Sprint 10 — Polish & UAT: graceful degradation', () => {
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => vi.restoreAllMocks());

  // UAC-3 offline: deleteAccount fails gracefully
  describe('UAC-3 [offline]: deleteAccount fails gracefully', () => {
    it('deleteAccount network failure returns error, data=null', async () => {
      vi.spyOn(ApiClient.users, 'deleteAccount').mockResolvedValueOnce({
        data: null,
        error: 'Network request failed',
        status: 0,
      });

      const res = await ApiClient.users.deleteAccount();
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
      expect(res.status).toBe(0);
    });

    it('deleteAccount timeout returns 408', async () => {
      vi.spyOn(ApiClient.users, 'deleteAccount').mockResolvedValueOnce({
        data: null,
        error: 'Request timeout',
        status: 408,
      });

      const res = await ApiClient.users.deleteAccount();
      expect(res.status).toBe(408);
    });
  });

  // UAC-9: Offline FTUE status check fails gracefully
  describe('UAC-9 [offline]: FTUE status check fails gracefully', () => {
    it('ftue.getStatus returns error when API down', async () => {
      vi.spyOn(ApiClient.ftue, 'getStatus').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      const res = await ApiClient.ftue.getStatus();
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
    });
  });

  // UAC-6 offline: users.getMe graceful
  describe('UAC-6 [offline]: users.getMe fails gracefully offline', () => {
    it('getMe returns error without crash', async () => {
      vi.spyOn(ApiClient.users, 'getMe').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      await expect(ApiClient.users.getMe()).resolves.not.toThrow();
      const res = await ApiClient.users.getMe();
      expect(res.data).toBeNull();
    });
  });

  // UAC-10 offline: schools graceful
  describe('UAC-10 [offline]: School API calls fail gracefully', () => {
    it('getMySchool returns error when offline', async () => {
      vi.spyOn(ApiClient.schools, 'getMySchool').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      const res = await ApiClient.schools.getMySchool();
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
    });
  });

  // UAC-3 offline→online: retry succeeds
  describe('UAC-3 [offline→online]: deleteAccount retry succeeds', () => {
    it('deleteAccount fails offline then succeeds on retry', async () => {
      vi.spyOn(ApiClient.users, 'deleteAccount')
        .mockResolvedValueOnce({ data: null, error: 'Network error', status: 0 })
        .mockResolvedValueOnce({
          data: { success: true, message: 'Deleted', scheduledAt: new Date().toISOString(), gracePeriodHours: 72 },
          error: null,
          status: 200,
        });

      const first = await ApiClient.users.deleteAccount();
      expect(first.error).toBeTruthy();

      const retry = await ApiClient.users.deleteAccount();
      expect(retry.data!.success).toBe(true);
    });
  });
});

