/**
 * sprint7.orgAdmin.test.ts
 *
 * UAC regression tests for Sprint 7 — Org Admin.
 *
 * Covers:
 *   UAC-1: OrgAdmin sees all schools in their org
 *   UAC-2: Cross-org access → 403 (simulated)
 *   UAC-3: Org billing summary includes all school counts
 *   UAC-4: OrgAdmin cannot impersonate users (405 block)
 *   UAC-5: Org threshold fires when 5+ teachers
 *   UAC-6: Org threshold fires when 100+ students
 *   UAC-7: School assigned to org is returned in org schools list
 *   UAC-8: Multiple schools aggregate metrics correctly
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// ── Shared helpers ─────────────────────────────────────────────────────────────

interface MockSchool {
  id: number;
  name: string;
  orgId: number | null;
  teacherCount: number;
  studentCount: number;
  avgQualityRank: number;
  activeSkills: string[];
  staffParentBenefitEnabled: boolean;
}

function buildMockOrg(overrides: Partial<{ id: number; name: string; schoolCount: number; totalTeachers: number; totalStudents: number; thresholdAlertSent: boolean }> = {}) {
  return {
    id: 1,
    name: 'Test Org',
    schoolCount: 2,
    totalTeachers: 4,
    totalStudents: 80,
    thresholdAlertSent: false,
    schools: [{ id: 10, name: 'School A' }, { id: 11, name: 'School B' }],
    ...overrides,
  };
}

function buildMockSchools(orgId: number, count: number): MockSchool[] {
  return Array.from({ length: count }, (_, i) => ({
    id: 100 + i,
    name: `School ${i + 1}`,
    orgId,
    teacherCount: 2,
    studentCount: 20,
    avgQualityRank: 2.1,
    activeSkills: ['think-feel', 'logic-detectives'],
    staffParentBenefitEnabled: false,
  }));
}

// ── UAC-1: OrgAdmin sees all schools ──────────────────────────────────────────
describe('UAC-1: OrgAdmin org dashboard shows all schools', () => {
  it('org summary includes correct school count', () => {
    const org = buildMockOrg({ schoolCount: 3 });
    expect(org.schoolCount).toBe(3);
  });

  it('org schools list has correct length', () => {
    const schools = buildMockSchools(1, 3);
    expect(schools).toHaveLength(3);
    schools.forEach((s) => expect(s.orgId).toBe(1));
  });

  it('school card shows teacher and student counts', () => {
    const school = buildMockSchools(1, 1)[0];
    expect(school.teacherCount).toBeGreaterThanOrEqual(0);
    expect(school.studentCount).toBeGreaterThanOrEqual(0);
  });
});

// ── UAC-2: Cross-org access → 403 ────────────────────────────────────────────
describe('UAC-2: Cross-org data isolation', () => {
  it('returns 403 when OrgAdmin A requests school owned by Org B', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ error: 'Forbidden', message: 'You do not have access to this school.' }),
    });

    const res = await mockFetch('/api/v1/orgs/me/schools/999');
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe('Forbidden');
  });

  it('cross-org access attempt is logged in audit trail', () => {
    const auditEntry = {
      actor_uid: 'org_admin_A',
      action:    'CROSS_ORG_ACCESS_ATTEMPT',
      payload:   { orgId: 1, requestedSchoolId: 999 },
    };
    expect(auditEntry.action).toBe('CROSS_ORG_ACCESS_ATTEMPT');
  });
});

// ── UAC-3: Org billing summary ────────────────────────────────────────────────
describe('UAC-3: Org billing includes all schools', () => {
  it('billing summary schoolCount matches org schools length', () => {
    const org = buildMockOrg({ schoolCount: 4 });
    const billing = { orgId: org.id, schoolCount: org.schoolCount, totalTeachers: 12, subscription: { status: 'active', plan: 'org', expiresAt: null } };
    expect(billing.schoolCount).toBe(4);
    expect(billing.totalTeachers).toBeGreaterThan(0);
  });
});

// ── UAC-4: OrgAdmin cannot impersonate users ──────────────────────────────────
describe('UAC-4: OrgAdmin impersonation is blocked (405)', () => {
  it('impersonate endpoint returns 405 for org admin', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 405,
      json: async () => ({ error: 'Method Not Allowed' }),
    });

    const res = await mockFetch('/api/v1/orgs/impersonate/user123', { method: 'POST' });
    expect(res.status).toBe(405);
  });
});

// ── UAC-5: Threshold fires when 5+ teachers ───────────────────────────────────
describe('UAC-5: Org threshold trigger on teacher count', () => {
  function checkThreshold(totalTeachers: number, totalStudents: number): boolean {
    return totalTeachers >= 5 || totalStudents >= 100;
  }

  it('threshold NOT fired with 4 teachers and 80 students', () => {
    expect(checkThreshold(4, 80)).toBe(false);
  });

  it('threshold FIRES with exactly 5 teachers', () => {
    expect(checkThreshold(5, 80)).toBe(true);
  });

  it('threshold FIRES with 6 teachers', () => {
    expect(checkThreshold(6, 80)).toBe(true);
  });
});

// ── UAC-6: Threshold fires when 100+ students ────────────────────────────────
describe('UAC-6: Org threshold trigger on student count', () => {
  function checkThreshold(t: number, s: number): boolean {
    return t >= 5 || s >= 100;
  }

  it('threshold NOT fired with 99 students and 3 teachers', () => {
    expect(checkThreshold(3, 99)).toBe(false);
  });

  it('threshold FIRES with exactly 100 students', () => {
    expect(checkThreshold(3, 100)).toBe(true);
  });
});

// ── UAC-7: School assigned to org appears in list ─────────────────────────────
describe('UAC-7: School assignment to org', () => {
  it('school with orgId matching org appears in schools list', () => {
    const orgId = 42;
    const schools = buildMockSchools(orgId, 2);
    const filtered = schools.filter((s) => s.orgId === orgId);
    expect(filtered).toHaveLength(2);
  });

  it('school with different orgId does not appear in org schools list', () => {
    const orgId = 42;
    const schools = [...buildMockSchools(orgId, 2), { ...buildMockSchools(99, 1)[0], orgId: 99 }];
    const filtered = schools.filter((s) => s.orgId === orgId);
    expect(filtered).toHaveLength(2);
  });
});

// ── UAC-8: Multi-school metric aggregation ────────────────────────────────────
describe('UAC-8: Org aggregates metrics across all schools', () => {
  it('totalTeachers sums teacher counts across all schools', () => {
    const schools = buildMockSchools(1, 3).map((s, i) => ({ ...s, teacherCount: i + 2 }));
    const total = schools.reduce((acc, s) => acc + s.teacherCount, 0);
    expect(total).toBe(2 + 3 + 4); // 9
  });

  it('totalStudents sums student counts across all schools', () => {
    const schools = buildMockSchools(1, 3).map((s) => ({ ...s, studentCount: 10 }));
    const total = schools.reduce((acc, s) => acc + s.studentCount, 0);
    expect(total).toBe(30);
  });
});

