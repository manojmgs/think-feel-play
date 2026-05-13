# ADR Strategy

## Purpose

Architecture Decision Records (ADRs) prevent architectural memory from living in chat threads, PR comments, or individual engineers’ heads. ADRs document why important decisions were made, what alternatives were rejected, and what future teams must preserve.

## When an ADR Is Required

Create an ADR when a change affects:

- bounded contexts or dependency direction,
- identity, role, session, view, permission, demo, or tenant boundaries,
- AI safety, prompt governance, provider routing, or confidence thresholds,
- data models, retention, consent, audit, analytics, or storage strategy,
- offline sync queues or conflict resolution,
- event contracts and subscriber responsibilities,
- public APIs or module contracts,
- infrastructure providers or deployment topology.

## ADR Location

```text
doc/architecture/99_APPENDIX/adrs/
├── ADR-0001-title.md
├── ADR-0002-title.md
└── ...
```

## ADR Template

```markdown
# ADR-0000 — Title

**Status:** Proposed | Accepted | Superseded | Deprecated  
**Date:** YYYY-MM-DD  
**Owners:** names/roles  
**Decision Type:** Platform | Pedagogy | AI Safety | Compliance | Data | Infra

## Context
What problem forced a decision? Include constraints.

## Decision
What are we doing?

## Rationale
Why this decision and not alternatives?

## Alternatives Considered
- Option A — rejected because ...
- Option B — rejected because ...

## Consequences
Operational, security, compliance, product, and scaling consequences.

## Migration Plan
How existing code/data/docs move to this decision.

## Review Date
When should this decision be re-evaluated?
```

## Governance

- ADRs are reviewed by the owning domain plus Architecture Council.
- Accepted ADRs are binding until superseded.
- Superseded ADRs remain historical; do not delete.
- Implementation PRs must link relevant ADRs.

