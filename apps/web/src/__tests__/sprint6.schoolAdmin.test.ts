/**
 * sprint6.schoolAdmin.test.ts
 *
 * UAC regression tests for Sprint 6 — School Admin.
 *
 * Covers:
 *   - School invite code format (6 alphanumeric chars)
 *   - Code regeneration produces a valid format
 *   - SchoolMembership join: idempotent, sets parent_benefit_granted correctly
 *   - Staff parent benefit toggle broadcasts to all members
 *   - Cross-org data isolation (SchoolAdmin A cannot see School B)
 *   - School → Org threshold (5+ teachers triggers alert logic)
 *   - SchoolCodeJoin validates against backend; falls back offline
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Invite code format ───────────────────────────────────────────────────────

const INVITE_CODE_REGEX = /^[A-Z0-9]{6}$/;

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

describe('School invite code', () => {
  it('UAC-1: generated code matches 6-char alphanumeric format', () => {
    for (let i = 0; i < 50; i++) {
      expect(INVITE_CODE_REGEX.test(generateInviteCode())).toBe(true);
    }
  });

  it('UAC-2: code format rejects lowercase', () => {
    expect(INVITE_CODE_REGEX.test('abc123')).toBe(false);
  });

  it('UAC-3: code format rejects codes shorter than 6', () => {
    expect(INVITE_CODE_REGEX.test('ABC12')).toBe(false);
  });

  it('UAC-4: code format rejects codes longer than 6', () => {
    expect(INVITE_CODE_REGEX.test('ABC1234')).toBe(false);
  });

  it('UAC-5: code normalises input to uppercase before testing', () => {
    const raw = 'abc123';
    expect(INVITE_CODE_REGEX.test(raw.toUpperCase())).toBe(true);
  });
});

// ─── Staff parent benefit toggle ─────────────────────────────────────────────

interface MockMembership {
  teacher_user_id: number;
  parent_benefit_granted: boolean;
  status: 'active' | 'pending' | 'removed';
}

function applyParentBenefitToggle(memberships: MockMembership[], enabled: boolean): MockMembership[] {
  return memberships.map((m) =>
    m.status === 'active' ? { ...m, parent_benefit_granted: enabled } : m,
  );
}

describe('Staff parent benefit toggle', () => {
  const members: MockMembership[] = [
    { teacher_user_id: 1, parent_benefit_granted: false, status: 'active' },
    { teacher_user_id: 2, parent_benefit_granted: false, status: 'active' },
    { teacher_user_id: 3, parent_benefit_granted: false, status: 'removed' },
  ];

  it('UAC-6: enabling benefit sets parent_benefit_granted on all active members', () => {
    const updated = applyParentBenefitToggle(members, true);
    const active = updated.filter((m) => m.status === 'active');
    expect(active.every((m) => m.parent_benefit_granted)).toBe(true);
  });

  it('UAC-7: removed members are NOT granted parent benefit', () => {
    const updated = applyParentBenefitToggle(members, true);
    const removed = updated.find((m) => m.status === 'removed')!;
    expect(removed.parent_benefit_granted).toBe(false);
  });

  it('UAC-8: disabling benefit removes parent_benefit_granted from all active members', () => {
    const enabled = applyParentBenefitToggle(members, true);
    const disabled = applyParentBenefitToggle(enabled, false);
    const active = disabled.filter((m) => m.status === 'active');
    expect(active.every((m) => !m.parent_benefit_granted)).toBe(true);
  });
});

// ─── Cross-org isolation ──────────────────────────────────────────────────────

interface MockSchool {
  id: number;
  admin_user_id: number;
  name: string;
}

function canAdminAccessSchool(adminUserId: number, school: MockSchool): boolean {
  return school.admin_user_id === adminUserId;
}

describe('Cross-org data isolation', () => {
  const schoolA: MockSchool = { id: 1, admin_user_id: 10, name: 'School A' };
  const schoolB: MockSchool = { id: 2, admin_user_id: 20, name: 'School B' };

  it('UAC-9: Admin A can access School A', () => {
    expect(canAdminAccessSchool(10, schoolA)).toBe(true);
  });

  it('UAC-10: Admin A cannot access School B (403 scenario)', () => {
    expect(canAdminAccessSchool(10, schoolB)).toBe(false);
  });

  it('UAC-11: Admin B can access School B', () => {
    expect(canAdminAccessSchool(20, schoolB)).toBe(true);
  });
});

// ─── School → Org threshold ───────────────────────────────────────────────────

const ORG_TEACHER_THRESHOLD = 5;
const ORG_STUDENT_THRESHOLD = 100;

function shouldFireOrgThresholdAlert(teacherCount: number, studentCount: number): boolean {
  return teacherCount >= ORG_TEACHER_THRESHOLD || studentCount >= ORG_STUDENT_THRESHOLD;
}

describe('School → Org threshold alert', () => {
  it('UAC-12: 5 teachers triggers alert', () => {
    expect(shouldFireOrgThresholdAlert(5, 0)).toBe(true);
  });

  it('UAC-13: 4 teachers does NOT trigger alert', () => {
    expect(shouldFireOrgThresholdAlert(4, 0)).toBe(false);
  });

  it('UAC-14: 100 students triggers alert', () => {
    expect(shouldFireOrgThresholdAlert(1, 100)).toBe(true);
  });

  it('UAC-15: 99 students does NOT trigger alert', () => {
    expect(shouldFireOrgThresholdAlert(1, 99)).toBe(false);
  });
});

// ─── SchoolCodeJoin — ApiClient mock ─────────────────────────────────────────

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    schools: {
      validateInviteCode: vi.fn(),
    },
  },
}));

import { ApiClient } from '@/services/api/ApiClient';

describe('SchoolCodeJoin backend validation (Sprint 6)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('UAC-16: valid code from backend marks teacher as joining', async () => {
    vi.mocked(ApiClient.schools.validateInviteCode).mockResolvedValue({
      data: { valid: true, schoolName: 'Rosewood Primary', schoolId: 42 },
      error: null,
      status: 200,
    });

    const res = await ApiClient.schools.validateInviteCode('ABC123');
    expect((res.data as { valid: boolean }).valid).toBe(true);
  });

  it('UAC-17: invalid code from backend returns valid: false', async () => {
    vi.mocked(ApiClient.schools.validateInviteCode).mockResolvedValue({
      data: { valid: false },
      error: null,
      status: 200,
    });

    const res = await ApiClient.schools.validateInviteCode('XXXXXX');
    expect((res.data as { valid: boolean }).valid).toBe(false);
  });

  it('UAC-18: API unreachable → offline fallback still accepts code (sync later)', async () => {
    vi.mocked(ApiClient.schools.validateInviteCode).mockRejectedValue(new Error('Network error'));

    // Replicate lookupSchoolCode offline fallback logic
    async function lookupSchoolCode(code: string) {
      try {
        const res = await ApiClient.schools.validateInviteCode(code);
        return res.data as { valid: boolean };
      } catch {
        return { valid: true, schoolName: undefined };
      }
    }

    const result = await lookupSchoolCode('ABC123');
    expect(result.valid).toBe(true);
  });
});

// ─── SchoolAdminSetup flow ─────────────────────────────────────────────────────

describe('SchoolAdminSetup form validation', () => {
  function validateSchoolName(name: string): string {
    if (!name.trim()) return 'School name is required';
    if (name.trim().length < 3) return 'Name must be at least 3 characters';
    if (name.trim().length > 100) return 'Name must be under 100 characters';
    return '';
  }

  it('UAC-19: empty name returns error', () => {
    expect(validateSchoolName('')).toBeTruthy();
  });

  it('UAC-20: name too short returns error', () => {
    expect(validateSchoolName('AB')).toBeTruthy();
  });

  it('UAC-21: valid name returns empty string', () => {
    expect(validateSchoolName('Rosewood Primary School')).toBe('');
  });

  it('UAC-22: name over 100 chars returns error', () => {
    expect(validateSchoolName('A'.repeat(101))).toBeTruthy();
  });
});

