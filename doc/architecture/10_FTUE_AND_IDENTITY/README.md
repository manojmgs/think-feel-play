# 10 — FTUE and Identity

## Purpose

This domain defines onboarding and identity boundaries. Its highest priority is preventing privilege confusion, role mutation, and demo-state leakage into real accounts.

## Auth Provider (May 2026 — Supabase)

Authentication is now fully driven by **Supabase Auth** (`@supabase/supabase-js`).

| Contracts | Location | Binding since |
|-----------|----------|--------------|
| `AuthContextType` | `apps/web/src/contexts/AuthCore.ts` | May 2026 |
| `supabaseUser: User \| null` | Supabase `User` type (replaces `firebaseUser`) | May 2026 |
| `session: Session \| null` | Supabase `Session` type (contains `access_token`) | May 2026 |
| Auth lifecycle | `useAuthSessionLifecycle.ts` → `supabase.auth.onAuthStateChange` | May 2026 |
| Logout | `authActionService.ts` → `supabase.auth.signOut()` | May 2026 |

**`firebaseUser` is deprecated and removed from `AuthContextType`.** Use `supabaseUser` for the Supabase User object or `user` for the app-level `UserProfile`.

## Immutable Identity Architecture

Identity must be separated into four contexts:

| Context | Meaning | Examples |
|---------|---------|----------|
| Identity | Who the actor/profile is | accountId, profileId, childId, guardianId |
| ViewContext | Which interface is being shown | child view, parent dashboard, teacher dashboard, admin console, demo |
| SessionContext | What is happening now | moduleId, sessionId, ageBand, activeSetId, offline status |
| PermissionContext | What actions are allowed | canEditProfile, canViewReports, canApproveContent |

## Why Role Mutation Is Dangerous

Role mutation creates privilege confusion. If a `user.role` changes from child to parent to show a dashboard, the system loses the difference between identity and view. That causes:

- child profiles accidentally receiving parent permissions,
- demo sessions converting into real authority,
- analytics associated with the wrong actor,
- audit logs becoming unreliable,
- school/tenant access leaking across boundaries.

A child does not become a parent because the UI changed. A parent viewing child progress does not become the child. A teacher viewing a class does not own the child identity.

## FTUE Responsibilities

FTUE must:

- capture minimal required onboarding state,
- distinguish child profile creation from parent account identity,
- persist progress safely through interruptions,
- support demo without real privilege,
- route by view context and permission context,
- avoid direct storage coupling in UI components.

## Dependency Rules

- FTUE state uses central storage keys/constants.
- Persistence uses `IStoragePort` or a dedicated service/helper.
- Route decisions use centralized route constants.
- Permission decisions are not encoded as scattered UI checks.

## Anti-Patterns

- `role = 'parent'` to render parent dashboard.
- Direct `localStorage` inside FTUE components.
- Demo data sharing keys with real child profiles.
- Treating anonymous session ID as durable identity.
- Inferring permissions from route path alone.

## Governance Rules

- Identity model changes require an ADR.
- Role/view/session/permission boundaries require tests.
- Demo-to-account conversion must document what data is promoted and what is discarded.
- Any privilege-affecting change requires security review.

