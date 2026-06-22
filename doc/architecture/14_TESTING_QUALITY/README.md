# 14 — Testing and Quality

## Purpose

Testing is the enforcement layer for pedagogy, safety, localization, architecture boundaries, and runtime correctness. A feature is not complete because it works locally; it is complete when it proves it does not violate platform law.

## Ownership Boundaries

**Owns:** test pyramid, compliance tests, quality gates, CI expectations, architecture boundary tests, module test contracts, release readiness.

**Does not own:** feature implementation details, product prioritization, manual support playbooks.

## Testing Pyramid

| Layer | Target | Purpose |
|-------|--------|---------|
| Unit | 60-70% | pure engines, services, helpers, policies |
| Integration | 20-30% | session flows, persistence adapters, module continuity |
| E2E | 5-10% | critical user journeys and deployment confidence |

Use fake classes over brittle mocks when testing ports.

## Mandatory Module Tests

Every game module ships:

1. `engine.test.ts`
2. `ageBand.test.ts`
3. `stateTransitions.integration.test.ts`
4. `content.compliance.test.ts`
5. `pedagogyRules.compliance.test.ts`
6. `questionSetContinuity.integration.test.ts`

## Compliance-First Priority

Fix order:

1. P0 compliance failures,
2. P0 age safety failures,
3. P1 domain logic failures,
4. P2 integration/e2e failures,
5. P3 performance or refactor improvements.

## Quality Gates

- TypeScript clean.
- Tests passing.
- No direct storage or infra bypasses in domain/component layers.
- Localization complete for user-facing strings.
- Accessibility states covered.
- AI outputs filtered and fallback-tested.
- Offline behavior specified for critical flows.

## Anti-Patterns

- Snapshot tests as primary safety proof.
- Skipping compliance tests to unblock UI polish.
- Testing implementation details instead of contracts.
- Mocking away identity/tenant/permission boundaries.
- E2E-only confidence with no engine tests.

## Governance Rules

- Test file exceptions require Architecture Council approval.
- Flaky tests must be quarantined with an owner and deadline.
- New platform rules require corresponding tests.
- Compliance failures block release regardless of business priority.

