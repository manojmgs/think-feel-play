# 00 — Platform Foundation

## Purpose

The Platform Foundation defines what PequeMente is allowed to become technically. It protects the system from early-stage shortcuts that later make child safety, SaaS tenancy, institutional deployment, AI governance, or offline operation impossible.

PequeMente is a platform operating system, not a single web app. The architecture must support consumer families, classrooms, school districts, therapy contexts, government deployments, and future native/offline clients without rewriting domain logic.

## Ownership Boundaries

**Owns:**

- Monorepo structure and dependency direction.
- Package boundaries and public contracts.
- Composition roots and dependency injection rules.
- Cross-cutting ports: auth, storage, events, analytics, TTS, AI, notifications.
- Platform-wide enums/constants for repeated domain values.

**Does not own:**

- Module-specific learning content.
- Pedagogy strategy details.
- Product copy or visual design.
- Infrastructure provider-specific runbooks.

## Approved Stack Baseline

| Layer | Standard |
|-------|----------|
| Web | React + TypeScript + Vite |
| API | Node + Express + TypeScript |
| Primary DB | MariaDB through backend repositories |
| Auth | Firebase Auth as identity provider, not domain identity owner |
| Real-time Signals | Firestore only for auth/signal workflows |
| Monorepo | pnpm workspaces |
| DI | `@pequemente/shared/di/ServiceContainer` |
| Domain Engines | Pure functions in packages; no React, no I/O |

## Architectural Rules

1. `packages/` never imports from `apps/`.
2. Domain code depends on types and ports only.
3. Infrastructure adapters are replaceable at composition roots.
4. User-facing strings use localization boundaries; no plain strings in domain content.
5. Repeated domain values must use central enum-backed constants.
6. Public exports require TSDoc.
7. Architecture boundaries must be enforceable by tooling, not memory.

## Dependency Rules

```text
apps/web       -> packages/* + web infra only
apps/api       -> packages/* + server infra only
apps/worker    -> packages/* + worker infra only
packages/shared -> no app imports
packages/config -> no app imports
packages/pedagogy -> pure logic + shared types/ports only
packages/content -> content schemas + validators only
packages/analytics -> event contracts + analytics ports only
```

## Future Scalability Considerations

- Native apps should reuse pedagogy/content/session engines without importing web code.
- Institutional deployments must introduce tenant scoping without rewriting repositories.
- Offline clients must use storage ports and sync queues, not direct `localStorage` coupling.
- Feature flags must be tenant-aware, age-aware, and compliance-aware.

## Anti-Patterns

- Importing an app component from a package.
- Creating a global utility folder that silently owns domain behavior.
- Direct browser APIs in domain or engine code.
- Firebase becoming the de facto application database.
- Raw role, route, storage-key, or workflow strings scattered through components.

## Governance Rules

- Boundary changes require an ADR.
- New packages require Architecture Council approval.
- New external dependencies require owner, purpose, threat model, and removal plan.
- Any storage/auth/event abstraction bypass must be corrected before release.

