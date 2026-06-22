# 11 — Demo Mode

## Purpose

Demo mode lets families, teachers, and stakeholders experience PequeMente without creating durable child records. It must never become a backdoor identity, permission, analytics, or compliance bypass.

## Ownership Boundaries

**Owns:** anonymous/demo session boundaries, demo reset rules, conversion policy, demo storage keys, demo analytics minimization, privilege isolation.

**Does not own:** production identity, billing, full progress model, long-term analytics.

## Demo Isolation Rules

1. Demo state is namespaced separately from authenticated state.
2. Demo profile IDs cannot collide with real profile IDs.
3. Demo permissions cannot perform privileged operations.
4. Demo analytics is minimized and never treated as a child’s durable learning record.
5. Demo conversion is explicit and consent-aware.

## Why Demo Systems Fail Without Identity Isolation

Demo systems fail when they reuse production identity shortcuts. Common failures include:

- anonymous children getting durable profiles without guardian consent,
- parent preview state overwriting child state,
- demo route access unlocking teacher/admin operations,
- demo analytics inflating real child metrics,
- conversion flows importing unsafe or unverified data.

## Conversion Policy

Demo-to-account conversion must decide:

- which child-safe settings may be retained,
- which progress records are discarded or marked provisional,
- when parental consent is required,
- how tenant context is assigned,
- how audit records represent the conversion.

## Anti-Patterns

- Using the same storage keys for demo and real FTUE.
- Allowing demo sessions to call privileged endpoints.
- Showing “real progress” claims from demo-only interactions.
- Carrying raw demo analytics into institutional dashboards.

## Governance Rules

- Demo storage keys are centralized constants.
- Demo flows require privilege tests.
- Demo conversion requires compliance review.
- Demo data retention must be short and documented.

