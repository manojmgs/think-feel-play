import { AuthRole } from '@/contexts/AuthCore';
import { safeStorage } from '@/lib/safeStorage';

export const ACTIVE_VIEW_CONTEXT_KEY = 'pequemente_active_view_context';
const LEGACY_ACTIVE_ROLE_KEY = 'active_role';

export type ActiveViewContext = 'child-session' | 'parent-dashboard' | 'teacher-dashboard';
export type DashboardViewContext = 'parent-dashboard' | 'teacher-dashboard';

const ACTIVE_VIEW_CONTEXT_VALUES = new Set<ActiveViewContext>([
  'child-session',
  'parent-dashboard',
  'teacher-dashboard',
]);

const TEACHER_ROLES = new Set<string>([AuthRole.Teacher, AuthRole.TeacherAdmin]);
const PARENT_ROLES = new Set<string>([AuthRole.Parent, AuthRole.ParentAdmin]);

function normalizeActiveViewContext(value: string | null | undefined): ActiveViewContext | null {
  if (!value || !ACTIVE_VIEW_CONTEXT_VALUES.has(value as ActiveViewContext)) {
    return null;
  }

  return value as ActiveViewContext;
}

function dashboardViewContextFromRole(role?: string | null): DashboardViewContext | null {
  if (!role) return null;
  if (TEACHER_ROLES.has(role)) return 'teacher-dashboard';
  if (PARENT_ROLES.has(role)) return 'parent-dashboard';
  return null;
}

/** Read the stored UI view context, migrating legacy active_role once if needed. */
export function readActiveViewContext(): ActiveViewContext | null {
  const storedContext = normalizeActiveViewContext(safeStorage.get(ACTIVE_VIEW_CONTEXT_KEY));
  if (storedContext) {
    if (safeStorage.get(LEGACY_ACTIVE_ROLE_KEY) !== null) {
      safeStorage.remove(LEGACY_ACTIVE_ROLE_KEY);
    }
    return storedContext;
  }

  const legacyRole = safeStorage.get(LEGACY_ACTIVE_ROLE_KEY);
  const migratedContext = dashboardViewContextFromRole(legacyRole);
  if (migratedContext) {
    safeStorage.set(ACTIVE_VIEW_CONTEXT_KEY, migratedContext);
    safeStorage.remove(LEGACY_ACTIVE_ROLE_KEY);
    return migratedContext;
  }

  return null;
}

/** Resolve the dashboard view context from storage first, then the cloud role. */
export function resolveDashboardViewContext(fallbackRole?: string | null): DashboardViewContext {
  const storedContext = readActiveViewContext();
  if (storedContext === 'teacher-dashboard' || storedContext === 'parent-dashboard') {
    return storedContext;
  }

  return dashboardViewContextFromRole(fallbackRole) ?? 'parent-dashboard';
}

/** Persist the current dashboard view preference without mutating cloud role truth. */
export function setActiveViewContext(viewContext: ActiveViewContext): void {
  safeStorage.set(ACTIVE_VIEW_CONTEXT_KEY, viewContext);
  safeStorage.remove(LEGACY_ACTIVE_ROLE_KEY);
}

/** Convenience setter for dashboard-only view modes. */
export function setDashboardViewContext(viewContext: DashboardViewContext): void {
  setActiveViewContext(viewContext);
}