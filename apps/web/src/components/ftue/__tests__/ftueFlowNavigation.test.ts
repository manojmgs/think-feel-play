import { describe, expect, it } from 'vitest';
import { resolveFtueBackStep } from '../ftueFlowNavigation';

interface BackRouteCase {
  step: Parameters<typeof resolveFtueBackStep>[0];
  role: Parameters<typeof resolveFtueBackStep>[1];
  expected: ReturnType<typeof resolveFtueBackStep>;
}

const backRouteCases: BackRouteCase[] = [
  { step: 'splash', role: null, expected: null },
  { step: 'language', role: null, expected: 'splash' },
  { step: 'role', role: null, expected: 'language' },
  { step: 'parent-verification', role: 'parent', expected: 'value-prop' },
  { step: 'parent-verification', role: 'kid', expected: 'value-prop' },
  { step: 'parent-setup', role: 'parent', expected: 'create-profile' },
  { step: 'parent-setup', role: 'kid', expected: 'avatar' },
  { step: 'consent', role: 'teacher', expected: 'teacher-account' },
  { step: 'consent', role: 'parent', expected: 'privacy-policy' },
  { step: 'teacher-account', role: 'teacher', expected: 'role' },
  { step: 'teacher-path-select', role: 'teacher', expected: 'consent' },
  { step: 'teacher-path-select', role: null, expected: 'role' },
  { step: 'teacher-setup', role: 'teacher', expected: 'teacher-path-select' },
  { step: 'school-code', role: 'teacher', expected: 'teacher-setup' },
  { step: 'teacher-heatmap-wow', role: 'teacher', expected: 'teacher-setup' },
  { step: 'age-gate', role: null, expected: null },
];

describe('resolveFtueBackStep', () => {
  it.each(backRouteCases)('resolves $step for $role to $expected', ({ step, role, expected }) => {
    expect(resolveFtueBackStep(step, role)).toBe(expected);
  });
});
