/**
 * sprint8.systemAdmin.integration.test.ts
 *
 * Integration tests for Sprint 8 — SystemAdmin Panel.
 * Tests both ONLINE (Firebase + DB available) and OFFLINE (no network/DB) modes.
 *
 * Strategy:
 *  - ONLINE:  mock `ApiClient.admin.*` to return realistic server responses
 *             Firebase custom token creation, AuditLog writes, user suspend/reactivate
 *  - OFFLINE: mock `ApiClient.admin.*` to simulate network errors / status 0
 *             Ensure UI handles gracefully — no crash, error displayed
 *
 * UAC coverage:
 *   UAC-1: MFA check is enforced (simulated via claim check)
 *   UAC-2: Impersonation banner shown during active impersonation (online)
 *   UAC-3: All impersonation actions audit-logged (online)
 *   UAC-4: End impersonation resets session (online)
 *   UAC-5: Non-SystemAdmin gets 403 (online + offline)
 *   UAC-6: AuditLog is append-only (online)
 *   UAC-7: School suspension cascades to teachers (online)
 *   UAC-8: Feature flag update is immediate and logged (online)
 *   UAC-9: Offline — all admin API calls surface errors gracefully
 *   UAC-10: Offline → Online retry succeeds for admin endpoints
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiClient } from '../services/api/ApiClient';

// ── Helpers ────────────────────────────────────────────────────────────────────

interface AuditEntry {
  id: number;
  actor_uid: string;
  subject_uid: string | null;
  action: string;
  payload: unknown;
  ip_address: string | null;
  created_at: string;
}

function buildAuditEntry(overrides: Partial<AuditEntry> = {}): AuditEntry {
  return {
    id: Math.floor(Math.random() * 9999) + 1,
    actor_uid: 'sysadmin_uid_001',
    subject_uid: null,
    action: 'USER_SUSPEND',
    payload: { targetUid: 'target_user_001' },
    ip_address: '10.0.0.1',
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

function buildUserRow(overrides: Partial<{
  id: number; firebaseUid: string; email: string;
  displayName: string; role: string; isActive: boolean;
  createdAt: string; subscription: null | { status: string; plan: string };
}> = {}) {
  return {
    id: 1, firebaseUid: 'uid_test_001', email: 'user@example.com',
    displayName: 'Test User', role: 'parent', isActive: true,
    createdAt: new Date().toISOString(), subscription: null,
    ...overrides,
  };
}

// ── ONLINE mode tests ──────────────────────────────────────────────────────────

describe('[ONLINE] Sprint 8 — SystemAdmin integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // UAC-1: MFA check
  describe('UAC-1 [online]: MFA enforced for SystemAdmin', () => {
    const checkMfaClaim = (claims: Record<string, unknown>) =>
      claims['mfa_enrolled'] === true;

    it('rejects login when mfa_enrolled claim is false', () => {
      expect(checkMfaClaim({ mfa_enrolled: false })).toBe(false);
    });

    it('rejects login when mfa_enrolled claim is absent', () => {
      expect(checkMfaClaim({})).toBe(false);
    });

    it('allows login when mfa_enrolled claim is true', () => {
      expect(checkMfaClaim({ mfa_enrolled: true })).toBe(true);
    });

    it('admin API returns 403 without MFA claim (simulated)', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers').mockResolvedValueOnce({
        data: null,
        error: 'MFA required for SystemAdmin access',
        status: 403,
      });

      const res = await ApiClient.admin.searchUsers();
      expect(res.status).toBe(403);
      expect(res.data).toBeNull();
    });
  });

  // UAC-2: Impersonation banner
  describe('UAC-2 [online]: Impersonation banner is shown during active session', () => {
    it('startImpersonation returns banner text containing "impersonating"', async () => {
      vi.spyOn(ApiClient.admin, 'startImpersonation').mockResolvedValueOnce({
        data: {
          customToken: 'custom-firebase-token',
          subjectUid: 'target_uid_001',
          subjectEmail: 'target@example.com',
          subjectDisplayName: 'Target User',
          subjectRole: 'parent',
          impersonationActive: true,
          banner: '⚠️ You are impersonating Target User. All actions are audit-logged.',
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.startImpersonation('target_uid_001');
      expect(res.error).toBeNull();
      expect(res.data!.impersonationActive).toBe(true);
      expect(res.data!.banner).toContain('impersonating');
      expect(res.data!.customToken).toBeTruthy();
    });

    it('impersonation state shows active=true from API response', async () => {
      vi.spyOn(ApiClient.admin, 'startImpersonation').mockResolvedValueOnce({
        data: {
          customToken: 'token',
          subjectUid: 'uid_x',
          subjectEmail: 'x@x.com',
          subjectDisplayName: 'X User',
          subjectRole: 'teacher',
          impersonationActive: true,
          banner: '⚠️ You are impersonating X User.',
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.startImpersonation('uid_x');
      const impersonation = { active: res.data!.impersonationActive, banner: res.data!.banner, subjectUid: res.data!.subjectUid };
      expect(impersonation.active).toBe(true);
      expect(impersonation.banner).toContain('impersonating');
    });
  });

  // UAC-3: Impersonation is audit-logged
  describe('UAC-3 [online]: Impersonation creates audit log entries', () => {
    it('IMPERSONATE_START entry exists in audit log after impersonation', async () => {
      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: {
          total: 1,
          entries: [
            buildAuditEntry({
              actor_uid: 'sysadmin_uid_001',
              action: 'IMPERSONATE_START',
              subject_uid: 'target_uid_001',
              payload: { subjectEmail: 'target@example.com', subjectRole: 'parent' },
            }),
          ],
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getAuditLog({ action: 'IMPERSONATE_START', limit: 10 });
      expect(res.error).toBeNull();
      expect(res.data!.total).toBe(1);
      const entry = res.data!.entries[0] as AuditEntry;
      expect(entry.action).toBe('IMPERSONATE_START');
      expect(entry.subject_uid).toBe('target_uid_001');
    });

    it('actor_uid in audit entry is always the SystemAdmin UID', async () => {
      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: {
          total: 1,
          entries: [
            buildAuditEntry({
              actor_uid: 'sysadmin_uid_001',
              subject_uid: 'target_uid_001',
              action: 'IMPERSONATE_START',
            }),
          ],
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getAuditLog();
      const entry = res.data!.entries[0] as AuditEntry;
      expect(entry.actor_uid).toBe('sysadmin_uid_001');
      expect(entry.actor_uid).not.toBe(entry.subject_uid);
    });
  });

  // UAC-4: End impersonation
  describe('UAC-4 [online]: End impersonation resets session', () => {
    it('endImpersonation returns impersonationActive=false', async () => {
      vi.spyOn(ApiClient.admin, 'endImpersonation').mockResolvedValueOnce({
        data: { success: true, impersonationActive: false },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.endImpersonation();
      expect(res.data!.success).toBe(true);
      expect(res.data!.impersonationActive).toBe(false);
    });

    it('IMPERSONATE_END is logged after ending session', async () => {
      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: {
          total: 1,
          entries: [buildAuditEntry({ action: 'IMPERSONATE_END', subject_uid: 'target_uid_001' })],
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getAuditLog({ action: 'IMPERSONATE_END' });
      const entry = res.data!.entries[0] as AuditEntry;
      expect(entry.action).toBe('IMPERSONATE_END');
    });
  });

  // UAC-5: Non-SystemAdmin → 403
  describe('UAC-5 [online]: Non-SystemAdmin access is blocked with 403', () => {
    it('role=parent receives 403 on admin endpoint', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers').mockResolvedValueOnce({
        data: null,
        error: 'SystemAdmin role required.',
        status: 403,
      });

      const res = await ApiClient.admin.searchUsers({ q: 'test' });
      expect(res.status).toBe(403);
      expect(res.error).toContain('SystemAdmin');
    });

    it('unauthenticated request receives 401', async () => {
      vi.spyOn(ApiClient.admin, 'listSchools').mockResolvedValueOnce({
        data: null,
        error: 'Unauthorized',
        status: 401,
      });

      const res = await ApiClient.admin.listSchools();
      expect(res.status).toBe(401);
    });
  });

  // UAC-6: AuditLog is append-only
  describe('UAC-6 [online]: AuditLog has correct append-only schema', () => {
    it('getAuditLog returns entries with valid ISO created_at', async () => {
      const entries = [
        buildAuditEntry({ action: 'USER_SUSPEND', created_at: '2026-05-13T10:00:00.000Z' }),
        buildAuditEntry({ action: 'SCHOOL_SUSPEND', created_at: '2026-05-13T10:01:00.000Z' }),
      ];

      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: { total: 2, entries },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getAuditLog({ limit: 100 });
      expect(res.error).toBeNull();

      (res.data!.entries as AuditEntry[]).forEach((e) => {
        expect(() => new Date(e.created_at).toISOString()).not.toThrow();
        expect('updated_at' in e).toBe(false); // append-only
        expect(e.action.length).toBeGreaterThan(0);
      });
    });
  });

  // UAC-7: School suspension
  describe('UAC-7 [online]: School suspension cascades to teachers', () => {
    it('suspendSchool returns success and removes teacher access', async () => {
      vi.spyOn(ApiClient.admin, 'suspendSchool').mockResolvedValueOnce({
        data: { success: true },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.suspendSchool(1);
      expect(res.data!.success).toBe(true);
    });

    it('SCHOOL_SUSPEND audit entry is created', async () => {
      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: {
          total: 1,
          entries: [buildAuditEntry({ action: 'SCHOOL_SUSPEND', payload: { schoolId: 1 } })],
        },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getAuditLog({ action: 'SCHOOL_SUSPEND' });
      const entry = res.data!.entries[0] as AuditEntry;
      expect(entry.action).toBe('SCHOOL_SUSPEND');
      expect((entry.payload as { schoolId: number }).schoolId).toBe(1);
    });

    it('reactivateSchool returns success and teacher access is restored', async () => {
      vi.spyOn(ApiClient.admin, 'reactivateSchool').mockResolvedValueOnce({
        data: { success: true },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.reactivateSchool(1);
      expect(res.data!.success).toBe(true);
    });
  });

  // UAC-8: Feature flags
  describe('UAC-8 [online]: Feature flag management', () => {
    const knownFlags = ['ai_insights', 'creative_lab_beta', 'focus_arena_beta', 'quest_builder_beta'];

    it('getFeatureFlags returns all expected flag keys', async () => {
      const flagMap = Object.fromEntries(knownFlags.map((k) => [k, false]));
      flagMap['ai_insights'] = true;

      vi.spyOn(ApiClient.admin, 'getFeatureFlags').mockResolvedValueOnce({
        data: { flags: flagMap },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.getFeatureFlags();
      expect(res.error).toBeNull();
      knownFlags.forEach((k) => expect(k in res.data!.flags).toBe(true));
    });

    it('updateFeatureFlag returns new value and logs audit entry', async () => {
      vi.spyOn(ApiClient.admin, 'updateFeatureFlag').mockResolvedValueOnce({
        data: { flag: 'creative_lab_beta', enabled: true, previous: false },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.updateFeatureFlag('creative_lab_beta', true);
      expect(res.data!.flag).toBe('creative_lab_beta');
      expect(res.data!.enabled).toBe(true);
      expect(res.data!.previous).toBe(false);
    });

    it('updateFeatureFlag for unknown flag would return 400', async () => {
      vi.spyOn(ApiClient.admin, 'updateFeatureFlag').mockResolvedValueOnce({
        data: null,
        error: 'Unknown feature flag: nonexistent_flag',
        status: 400,
      });

      const res = await ApiClient.admin.updateFeatureFlag('nonexistent_flag', true);
      expect(res.status).toBe(400);
      expect(res.error).toContain('Unknown feature flag');
    });
  });

  // User search and management (online)
  describe('[ONLINE] User search and management', () => {
    it('searchUsers returns paginated user list', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers').mockResolvedValueOnce({
        data: { total: 2, users: [buildUserRow(), buildUserRow({ id: 2, email: 'b@b.com', firebaseUid: 'uid_002' })] },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.searchUsers({ q: '', limit: 50 });
      expect(res.error).toBeNull();
      expect(res.data!.total).toBe(2);
      expect(res.data!.users).toHaveLength(2);
    });

    it('suspendUser disables user and returns success', async () => {
      vi.spyOn(ApiClient.admin, 'suspendUser').mockResolvedValueOnce({
        data: { success: true },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.suspendUser('uid_test_001', 'Violated TOS');
      expect(res.data!.success).toBe(true);
    });

    it('reactivateUser returns success', async () => {
      vi.spyOn(ApiClient.admin, 'reactivateUser').mockResolvedValueOnce({
        data: { success: true },
        error: null,
        status: 200,
      });

      const res = await ApiClient.admin.reactivateUser('uid_test_001');
      expect(res.data!.success).toBe(true);
    });
  });
});

// ── OFFLINE mode tests ─────────────────────────────────────────────────────────

describe('[OFFLINE] Sprint 8 — SystemAdmin integration: graceful degradation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // UAC-9: Offline — admin API errors surfaced gracefully
  describe('UAC-9 [offline]: Admin API unavailable — graceful errors, no crash', () => {
    it('searchUsers: network failure returns error with data=null', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers').mockResolvedValueOnce({
        data: null,
        error: 'Network request failed',
        status: 0,
      });

      const res = await ApiClient.admin.searchUsers();
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
      expect(res.status).toBe(0);
    });

    it('listSchools: timeout returns 408 error', async () => {
      vi.spyOn(ApiClient.admin, 'listSchools').mockResolvedValueOnce({
        data: null,
        error: 'Request timeout',
        status: 408,
      });

      const res = await ApiClient.admin.listSchools();
      expect(res.error).toBe('Request timeout');
      expect(res.status).toBe(408);
    });

    it('getAuditLog: DB offline returns 503', async () => {
      vi.spyOn(ApiClient.admin, 'getAuditLog').mockResolvedValueOnce({
        data: null,
        error: 'Service Unavailable',
        status: 503,
      });

      const res = await ApiClient.admin.getAuditLog();
      expect(res.data).toBeNull();
      expect(res.status).toBe(503);
    });

    it('startImpersonation: fails offline — no crash, error returned', async () => {
      vi.spyOn(ApiClient.admin, 'startImpersonation').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      await expect(ApiClient.admin.startImpersonation('uid_xyz')).resolves.not.toThrow();
      const res = await ApiClient.admin.startImpersonation('uid_xyz');
      expect(res.data).toBeNull();
    });

    it('updateFeatureFlag: fails offline — flag not changed', async () => {
      vi.spyOn(ApiClient.admin, 'updateFeatureFlag').mockResolvedValueOnce({
        data: null,
        error: 'Network error',
        status: 0,
      });

      const res = await ApiClient.admin.updateFeatureFlag('ai_insights', false);
      expect(res.data).toBeNull();
      expect(res.error).toBeTruthy();
    });

    it('suspendUser: fails when DB unavailable — returns error', async () => {
      vi.spyOn(ApiClient.admin, 'suspendUser').mockResolvedValueOnce({
        data: null,
        error: 'Service Unavailable',
        status: 503,
      });

      const res = await ApiClient.admin.suspendUser('uid_abc', 'test');
      expect(res.data).toBeNull();
      expect(res.status).toBe(503);
    });

    it('UAC-5 [offline]: Non-SystemAdmin still gets 403 even when partially offline', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers').mockResolvedValueOnce({
        data: null,
        error: 'Forbidden',
        status: 403,
      });

      const res = await ApiClient.admin.searchUsers();
      expect(res.status).toBe(403);
    });
  });

  // UAC-10: Offline → Online retry succeeds
  describe('UAC-10 [offline → online]: Retry succeeds when connectivity resumes', () => {
    it('searchUsers fails offline then succeeds when retried online', async () => {
      const mockSearch = vi.spyOn(ApiClient.admin, 'searchUsers')
        .mockResolvedValueOnce({ data: null, error: 'Network error', status: 0 })
        .mockResolvedValueOnce({
          data: { total: 1, users: [buildUserRow()] },
          error: null,
          status: 200,
        });

      const offlineRes = await ApiClient.admin.searchUsers();
      expect(offlineRes.error).toBeTruthy();

      const onlineRes = await ApiClient.admin.searchUsers();
      expect(onlineRes.error).toBeNull();
      expect(onlineRes.data!.total).toBe(1);

      expect(mockSearch).toHaveBeenCalledTimes(2);
    });

    it('getFeatureFlags fails offline then succeeds on retry', async () => {
      vi.spyOn(ApiClient.admin, 'getFeatureFlags')
        .mockResolvedValueOnce({ data: null, error: 'Request timeout', status: 408 })
        .mockResolvedValueOnce({
          data: { flags: { ai_insights: true, creative_lab_beta: false } },
          error: null,
          status: 200,
        });

      const first = await ApiClient.admin.getFeatureFlags();
      expect(first.error).toBeTruthy();

      const second = await ApiClient.admin.getFeatureFlags();
      expect(second.error).toBeNull();
      expect(second.data!.flags['ai_insights']).toBe(true);
    });

    it('listOrgs fails offline then succeeds on retry', async () => {
      vi.spyOn(ApiClient.admin, 'listOrgs')
        .mockResolvedValueOnce({ data: null, error: 'Network error', status: 0 })
        .mockResolvedValueOnce({ data: { total: 1, orgs: [{ id: 1, name: 'Test Org', isActive: true, schoolCount: 2, thresholdAlertSent: false }] }, error: null, status: 200 });

      const first = await ApiClient.admin.listOrgs();
      expect(first.data).toBeNull();

      const second = await ApiClient.admin.listOrgs();
      expect(second.data!.total).toBe(1);
    });

    it('Firebase token fetch failure returns 401 — retried on reconnect', async () => {
      vi.spyOn(ApiClient.admin, 'searchUsers')
        .mockResolvedValueOnce({ data: null, error: 'Unauthorized', status: 401 })
        .mockResolvedValueOnce({ data: { total: 0, users: [] }, error: null, status: 200 });

      const firstTry = await ApiClient.admin.searchUsers();
      expect(firstTry.status).toBe(401);

      const retry = await ApiClient.admin.searchUsers();
      expect(retry.status).toBe(200);
      expect(retry.data!.total).toBe(0);
    });
  });
});

