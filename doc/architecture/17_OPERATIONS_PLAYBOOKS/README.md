# 17 — Operations Playbooks

## Purpose

Operations playbooks define how PequeMente behaves under pressure: outages, unsafe AI output, data deletion requests, school escalations, content defects, and deployment rollback. Operational maturity is part of child safety.

## Ownership Boundaries

**Owns:** incident response, escalation paths, kill switches, rollback playbooks, support handoff, safety event handling, operational readiness reviews.

**Does not own:** implementation internals, product strategy, legal counsel decisions.

## Required Playbooks

| Playbook | Trigger |
|----------|---------|
| AI Kill Switch | unsafe output, provider instability, prompt regression |
| TTS Degradation | browser/provider audio failure affecting ages 3-7 |
| Database Outage | MariaDB unavailable or migration failure |
| Firebase/Auth Outage | login/token refresh instability |
| Content Recall | harmful, inaccurate, non-compliant, or localized content defect |
| Data Deletion | parent/institution deletion request |
| Tenant Incident | school/district access, roster, or report issue |
| Security Incident | suspected data exposure or credential leak |

## Incident Priorities

1. Child safety.
2. Data protection.
3. Service continuity for safe paths.
4. Institutional trust and communication.
5. Root-cause correction.

## Kill Switch Requirements

Kill switches must exist for:

- AI provider calls,
- AI-generated content visibility,
- premium TTS provider,
- individual modules,
- tenant-specific features,
- admin/teacher content authoring,
- experimental adaptive strategies.

## Operational Evidence

Every major incident records:

- timeline,
- affected tenants/profiles count where safe,
- child-facing impact,
- data impact,
- mitigation,
- follow-up owner,
- documentation/test updates.

## Anti-Patterns

- Debugging in production without rollback.
- Relying on one engineer’s memory for recovery.
- Keeping unsafe content visible while investigating.
- Child-facing technical error messages.
- No support path for institutional administrators.

## Governance Rules

- Playbooks are tested through tabletop exercises.
- Post-incident actions must update architecture/tests where relevant.
- Safety incidents require cross-functional review.
- Customer communications must avoid exposing child PII.

