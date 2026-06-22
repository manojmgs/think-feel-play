import { beforeEach, describe, expect, it } from 'vitest';
import { safeStorage } from '@/lib/safeStorage';
import {
  ACTIVE_VIEW_CONTEXT_KEY,
  readActiveViewContext,
  resolveDashboardViewContext,
  setActiveViewContext,
} from '../activeViewContext';

describe('activeViewContext', () => {
  beforeEach(() => {
    safeStorage.remove(ACTIVE_VIEW_CONTEXT_KEY);
    safeStorage.remove('active_role');
  });

  it('prefers active_view_context over the legacy active_role key', () => {
    safeStorage.set(ACTIVE_VIEW_CONTEXT_KEY, 'teacher-dashboard');
    safeStorage.set('active_role', 'parent');

    expect(readActiveViewContext()).toBe('teacher-dashboard');
    expect(safeStorage.get('active_role')).toBeNull();
  });

  it('migrates a legacy active_role into active_view_context when no preferred view exists', () => {
    safeStorage.set('active_role', 'teacher');

    expect(resolveDashboardViewContext('parent')).toBe('teacher-dashboard');
    expect(safeStorage.get(ACTIVE_VIEW_CONTEXT_KEY)).toBe('teacher-dashboard');
    expect(safeStorage.get('active_role')).toBeNull();
  });

  it('falls back to the cloud role when storage is empty', () => {
    expect(resolveDashboardViewContext('teacher')).toBe('teacher-dashboard');
    expect(resolveDashboardViewContext('parent')).toBe('parent-dashboard');
  });

  it('writes only active_view_context when the dashboard view changes', () => {
    setActiveViewContext('parent-dashboard');

    expect(safeStorage.get(ACTIVE_VIEW_CONTEXT_KEY)).toBe('parent-dashboard');
    expect(safeStorage.get('active_role')).toBeNull();
  });
});