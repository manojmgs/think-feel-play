/**
 * roleService.ts — Role identity helpers and route map.
 * ─────────────────────────────────────────────────────────────────────────────
 * Single-source-of-truth for role checks and role-based routing.
 * Eliminates duplicated `user.role === 'parentAdmin'` comparisons scattered
 * across the UI layer.
 *
 * SOLID  — Open/Closed: add a new role by extending ROLE_ROUTES; no UI edits.
 * DRY    — All role comparison logic lives here.
 * KISS   — One predicate per concept. No nested conditionals.
 *
 * Architecture Laws:
 *   - Never check `user.role` raw in JSX. Import helpers from here.
 *   - `roles[]` array is authoritative; `role` string is the legacy fallback.
 *   - subscriptionStatus gates plan features — NEVER role.
 *
 * Cyclomatic Complexity : 2 per function
 * Cognitive Complexity  : 1 per function
 */

import { AuthRole } from '@/contexts/AuthCore';
import type { UserProfile } from '@/contexts/AuthCore';

/* ─── Internal helpers ───────────────────────────────────────────────────────
 * Canonical: check the `roles[]` array first (multi-role support);
 * fall back to the legacy `role` string for backward compat.
 * ──────────────────────────────────────────────────────────────────────────── */

function hasRole(user: UserProfile | null, ...targets: AuthRole[]): boolean {
  if (!user) return false;
  const roleSet = new Set<string>(user.roles ?? [user.role]);
  return targets.some((r) => roleSet.has(r));
}

/* ─── Public predicates ──────────────────────────────────────────────────────
 * Each function answers one question. No branching in callers.
 * ──────────────────────────────────────────────────────────────────────────── */

export function isParentRole(user: UserProfile | null): boolean {
  if (!user) return false;
  return (
    hasRole(user, AuthRole.Parent, AuthRole.ParentAdmin) ||
    user.userType === 'parent-admin'
  );
}

export function isTeacherRole(user: UserProfile | null): boolean {
  if (!user) return false;
  return (
    hasRole(user, AuthRole.Teacher, AuthRole.TeacherAdmin, AuthRole.SchoolAdmin) ||
    user.userType === 'teacher-admin'
  );
}

export function isDemoRole(user: UserProfile | null): boolean {
  return hasRole(user, AuthRole.DemoKid, AuthRole.DemoParent, AuthRole.DemoTeacher);
}

export function isChildRole(user: UserProfile | null): boolean {
  return hasRole(user, AuthRole.Child);
}

/* ─── Route map (Strategy pattern) ──────────────────────────────────────────
 * Maps each demo role to a navigation path.
 * `null` = no route; caller handles via callback (e.g. onContinueAsGuest).
 * ──────────────────────────────────────────────────────────────────────────── */

export type DemoUserRole = 'kid' | 'parent' | 'teacher';

export const ROLE_ROUTES: Readonly<Record<DemoUserRole, string | null>> = {
  kid:     null,       // handled by onContinueAsGuest callback
  parent:  '/parent',
  teacher: '/teacher',
} as const;

