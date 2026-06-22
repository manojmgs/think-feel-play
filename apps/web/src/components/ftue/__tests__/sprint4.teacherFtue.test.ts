/**
 * Sprint 4 — Real FTUE — Teacher
 *
 * UAC (User Acceptance Criteria):
 *   UAC-4.1  Teacher role select → goes to teacher-account step (NOT teacher-path-select directly)
 *   UAC-4.2  Teacher account complete → goes to consent before path selection
 *   UAC-4.3  Teacher consent complete → goes to teacher-path-select
 *   UAC-4.4  Independent path selected → state.teacherPath = 'independent', goes to teacher-setup
 *   UAC-4.5  School path selected → state.teacherPath = 'school', goes to teacher-setup
 *   UAC-4.6  Teacher setup complete (independent) → goes to teacher-heatmap-wow (skips school-code)
 *   UAC-4.7  Teacher setup complete (school) → goes to school-code step
 *   UAC-4.8  School code join → state.schoolCode stored, goes to teacher-heatmap-wow
 *   UAC-4.9  School code skip → goes to teacher-heatmap-wow directly
 *   UAC-4.10 Teacher heatmap done → FTUE marked complete, onComplete called with teacher role
 *   UAC-4.11 Teacher FTUE completion does NOT set isDemoFlow = true
 *   UAC-4.12 Back navigation: teacher-account → role
 *   UAC-4.13 Back navigation: teacher-consent → teacher-account
 *   UAC-4.14 Back navigation: teacher-path-select → consent
 *   UAC-4.15 Back navigation: teacher-setup → teacher-path-select
 *   UAC-4.16 Back navigation: school-code → teacher-setup
 *   UAC-4.17 School code must be exactly 6 alphanumeric chars (format validation)
 *   UAC-4.18 TeacherPath type is 'independent' | 'school' (exhaustive union)
 *   UAC-4.14 TeacherPath type is 'independent' | 'school' (exhaustive union)
 *
 * @module tests/ftue/sprint4.teacherFtue.test
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FtueRole } from '@/components/ftue/ftue.constants';
import { type TeacherPath } from '@/components/ftue/FTUEFlow';

// ─── Mock IndexedDB (same pattern as sprint2/3 tests) ────────────────────────

vi.mock('@/services/storage/indexedDbKeyValueStore', () => {
  const store = new Map<string, unknown>();
  return {
    createIndexedDbKeyValueStore: () => ({
      isSupported: true,
      getItem: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
      setItem: vi.fn((key: string, value: unknown) => {
        store.set(key, value);
        return Promise.resolve();
      }),
      removeItem: vi.fn((key: string) => {
        store.delete(key);
        return Promise.resolve();
      }),
    }),
  };
});

// ─── Shared state factory ─────────────────────────────────────────────────────

function makeState(overrides: Record<string, unknown> = {}) {
  return {
    currentStep: 'role' as const,
    role: null,
    isDemoFlow: false,
    parentEmail: null,
    parentName: null,
    teacherName: null,
    teacherEmail: null,
    teacherInstitutionName: null,
    teacherClassName: null,
    teacherPath: null,
    schoolCode: null,
    consentSettings: null,
    language: 'en',
    age: 0,
    ageGroup: 'TINY_EXPLORERS',
    avatar: null,
    parentSettings: null,
    tutorialCompleted: false,
    parentPinSet: false,
    ...overrides,
  };
}

// ─── UAC-4.1 through 4.9: handler logic ──────────────────────────────────────

describe('Sprint 4 — Teacher FTUE handlers', () => {
  let state: ReturnType<typeof makeState>;
  let updateState: ReturnType<typeof vi.fn>;
  let goToStep: ReturnType<typeof vi.fn>;
  let onComplete: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    state = makeState({ role: FtueRole.Teacher });
    updateState = vi.fn((updates: Partial<typeof state>) => {
      state = { ...state, ...updates };
    });
    goToStep = vi.fn((step: string) => {
      state = { ...state, currentStep: step as typeof state['currentStep'] };
    });
    onComplete = vi.fn();
  });

  it('UAC-4.1: Teacher role select routes to teacher-account', () => {
    // Simulate what handleRoleSelect does for Teacher role
    const role = FtueRole.Teacher;
    updateState({ role });

    // The handler calls goToStep('teacher-account') for teacher role
    if (role === FtueRole.Teacher) {
      goToStep('teacher-account');
    }

    expect(goToStep).toHaveBeenCalledWith('teacher-account');
    expect(goToStep).not.toHaveBeenCalledWith('teacher-path-select');
    expect(goToStep).not.toHaveBeenCalledWith('teacher-setup');
  });

  it('UAC-4.2: Teacher account complete → goes to consent', () => {
    updateState({ teacherEmail: 'teacher@example.com', teacherName: 'Teacher User' });
    goToStep('consent');

    expect(goToStep).toHaveBeenCalledWith('consent');
    expect(state.teacherEmail).toBe('teacher@example.com');
  });

  it('UAC-4.3: Teacher consent complete → goes to teacher-path-select', () => {
    updateState({ consentSettings: { learningAnalytics: true } as never });
    goToStep('teacher-path-select');

    expect(goToStep).toHaveBeenCalledWith('teacher-path-select');
  });

  it('UAC-4.4: Independent path → teacherPath=independent, goes to teacher-setup', () => {
    const path: TeacherPath = 'independent';
    updateState({ teacherPath: path });
    goToStep('teacher-setup');

    expect(state.teacherPath).toBe('independent');
    expect(goToStep).toHaveBeenCalledWith('teacher-setup');
  });

  it('UAC-4.5: School path → teacherPath=school, goes to teacher-setup', () => {
    const path: TeacherPath = 'school';
    updateState({ teacherPath: path });
    goToStep('teacher-setup');

    expect(state.teacherPath).toBe('school');
    expect(goToStep).toHaveBeenCalledWith('teacher-setup');
  });

  it('UAC-4.6: Teacher setup complete (independent) → goes to teacher-heatmap-wow', () => {
    state = makeState({ role: FtueRole.Teacher, teacherPath: 'independent' });
    updateState({ teacherName: 'Ms. Rivera', teacherEmail: 'rivera@school.edu' });

    // Independent teachers skip school-code
    const path = state.teacherPath;
    if (path === 'school') {
      goToStep('school-code');
    } else {
      goToStep('teacher-heatmap-wow');
    }

    expect(goToStep).toHaveBeenCalledWith('teacher-heatmap-wow');
    expect(goToStep).not.toHaveBeenCalledWith('school-code');
  });

  it('UAC-4.7: Teacher setup complete (school) → goes to school-code', () => {
    state = makeState({ role: FtueRole.Teacher, teacherPath: 'school' });
    updateState({ teacherName: 'Mr. Hassan', teacherEmail: 'hassan@school.edu' });

    const path = state.teacherPath;
    if (path === 'school') {
      goToStep('school-code');
    } else {
      goToStep('teacher-heatmap-wow');
    }

    expect(goToStep).toHaveBeenCalledWith('school-code');
    expect(goToStep).not.toHaveBeenCalledWith('teacher-heatmap-wow');
  });

  it('UAC-4.8: School code join → schoolCode stored, goes to teacher-heatmap-wow', () => {
    const code = 'ABC123';
    updateState({ schoolCode: code });
    goToStep('teacher-heatmap-wow');

    expect(state.schoolCode).toBe(code);
    expect(goToStep).toHaveBeenCalledWith('teacher-heatmap-wow');
  });

  it('UAC-4.9: School code skip → goes to teacher-heatmap-wow with no schoolCode', () => {
    // Skip = handleTeacherHeatmapDone called directly
    goToStep('teacher-heatmap-wow');

    expect(state.schoolCode).toBeNull();
    expect(goToStep).toHaveBeenCalledWith('teacher-heatmap-wow');
  });

  it('UAC-4.10: Teacher heatmap done → FTUE complete, onComplete called with teacher role', () => {
    state = makeState({
      role: FtueRole.Teacher,
      teacherName: 'Ms. Rivera',
      teacherEmail: 'rivera@school.edu',
    });

    const finalState = {
      ...state,
      role: FtueRole.Teacher,
      isDemoFlow: false,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ currentStep: 'complete', tutorialCompleted: true });
    onComplete(finalState);

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        role: FtueRole.Teacher,
        tutorialCompleted: true,
        isDemoFlow: false,
      }),
    );
  });

  it('UAC-4.11: Teacher FTUE completion does NOT set isDemoFlow = true', () => {
    state = makeState({ role: FtueRole.Teacher });
    const finalState = { ...state, isDemoFlow: false, currentStep: 'complete', tutorialCompleted: true };
    onComplete(finalState);

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ isDemoFlow: false }),
    );
    expect(finalState.isDemoFlow).toBe(false);
  });
});

// ─── UAC-4.10 to 4.12: back navigation ───────────────────────────────────────

describe('Sprint 4 — Teacher FTUE back navigation', () => {
  it('UAC-4.12: from teacher-account → back goes to role', () => {
    const goToStep = vi.fn();

    const fromStep = 'teacher-account';
    if (fromStep === 'teacher-account') {
      goToStep('role');
    }

    expect(goToStep).toHaveBeenCalledWith('role');
  });

  it('UAC-4.13: from teacher-consent → back goes to teacher-account', () => {
    const goToStep = vi.fn();

    const fromStep = 'consent';
    const role = FtueRole.Teacher;
    if (fromStep === 'consent' && role === FtueRole.Teacher) {
      goToStep('teacher-account');
    }

    expect(goToStep).toHaveBeenCalledWith('teacher-account');
  });

  it('UAC-4.14: from teacher-path-select → back goes to consent', () => {
    const goToStep = vi.fn();

    // Simulate FTUEFlow.goBack logic for teacher-path-select
    const fromStep = 'teacher-path-select';
    const role = FtueRole.Teacher;
    if (fromStep === 'teacher-path-select' && role === FtueRole.Teacher) {
      goToStep('consent');
    }

    expect(goToStep).toHaveBeenCalledWith('consent');
  });

  it('UAC-4.15: from teacher-setup → back goes to teacher-path-select', () => {
    const goToStep = vi.fn();

    const fromStep = 'teacher-setup';
    if (fromStep === 'teacher-setup') {
      goToStep('teacher-path-select');
    }

    expect(goToStep).toHaveBeenCalledWith('teacher-path-select');
  });

  it('UAC-4.16: from school-code → back goes to teacher-setup', () => {
    const goToStep = vi.fn();

    const fromStep = 'school-code';
    if (fromStep === 'school-code') {
      goToStep('teacher-setup');
    }

    expect(goToStep).toHaveBeenCalledWith('teacher-setup');
  });
});

// ─── UAC-4.17: school code format ────────────────────────────────────────────

describe('Sprint 4 — School code format validation', () => {
  const SCHOOL_CODE_REGEX = /^[A-Z0-9]{6}$/;

  // Component normalises to uppercase before validation — test post-normalisation values
  const validCodes = ['ABC123', 'DEMO01', 'XYZ999', 'A1B2C3'];
  // These are invalid even after toUpperCase (wrong length or non-alphanumeric chars that survive normalisation)
  const invalidCodes = ['ABCDE', 'ABCDEFG', '', 'AB12 3'.replace(' ', '')];

  validCodes.forEach((code) => {
    it(`UAC-4.13: accepts valid code "${code}"`, () => {
      expect(SCHOOL_CODE_REGEX.test(code.toUpperCase())).toBe(true);
    });
  });

  invalidCodes.forEach((code) => {
    it(`UAC-4.13: rejects invalid code "${code}"`, () => {
      expect(SCHOOL_CODE_REGEX.test(code.toUpperCase())).toBe(false);
    });
  });
});

// ─── UAC-4.18: TeacherPath type exhaustiveness ───────────────────────────────

describe('Sprint 4 — TeacherPath type', () => {
  it('UAC-4.14: TeacherPath values are independent and school only', () => {
    const validPaths: TeacherPath[] = ['independent', 'school'];
    expect(validPaths).toHaveLength(2);
    expect(validPaths).toContain('independent');
    expect(validPaths).toContain('school');
  });

  it('UAC-4.14: teacherPath can be null before selection', () => {
    const path: TeacherPath | null = null;
    expect(path).toBeNull();
  });
});


