# 08 — Data and Analytics

## Purpose

Data architecture makes thinking visible without turning children into advertising profiles or ranked performers. Analytics exists to support learning, parent/teacher insight, safety, quality, and platform reliability.

## Ownership Boundaries

**Owns:** canonical data models, analytics event contracts, metric definitions, aggregation rules, telemetry pipeline, child-safe dashboards, data quality checks.

**Does not own:** UI rendering, pedagogy decision authority, legal policy text, AI prompt content.

## Source of Truth

MariaDB is the primary application database. Firebase Auth is an identity provider. Firestore is limited to signal workflows such as auth/token signals and push-notification triggers unless an ADR expands scope.

Local storage is an offline cache and queue layer, never the durable cross-device source of truth.

## Analytics Pipeline

```text
Domain Event
  -> Event Validation
  -> Privacy Minimization
  -> Local/Server Queue
  -> Analytics Sink
  -> Aggregation Jobs
  -> Metrics Reader
  -> Parent/Teacher/Admin Dashboards
```

## Child-Safe Metrics

Allowed metrics describe behavior patterns and growth:

- planning time,
- strategy variety,
- reflection engagement,
- sub-skill exposure,
- ZPD zone movement,
- set completion,
- spacing review readiness,
- self-comparison growth.

Forbidden metrics:

- peer ranking,
- behavioral advertising segments,
- shame labels,
- clinical diagnoses,
- hidden engagement manipulation scores.

## Event Contract Requirements

Every event includes:

- event name,
- schema version,
- occurredAt,
- tenantId where applicable,
- profileId or anonymized profile reference,
- sessionId where applicable,
- moduleId/subSkillId where applicable,
- minimal payload,
- source app/service.

## Analytics Subscribers

| Subscriber | Purpose |
|------------|---------|
| SessionCollector | session counts, completion, duration |
| MasteryCollector | sub-skill progression and review intervals |
| EngagementCollector | healthy engagement and abandonment signals |
| SafetyCollector | blocked unsafe AI/TTS/content outcomes |
| QualityCollector | content gaps, localization failures, compliance drift |

## Anti-Patterns

- Analytics calls embedded directly in JSX.
- Collecting raw child text for convenience.
- Dashboards that compare children publicly.
- Metrics without product/pedagogy purpose.
- Long-lived raw event storage without retention policy.

## Governance Rules

- New events require schema review and privacy classification.
- Dashboard metrics require explainability and non-shaming language.
- Aggregate model changes require historical compatibility notes.
- Analytics outages must not block child gameplay.

