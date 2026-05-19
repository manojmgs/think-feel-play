# 04 — Backend Engineering

## Purpose

Backend architecture provides durable authority for identity-linked data, consent, tenancy, audit, AI/TTS proxying, content authoring, and institutional workflows. It must be resilient, observable, and replaceable at adapter boundaries.

## Ownership Boundaries

**Owns:** Supabase edge/server handlers, application services, repositories, Supabase persistence, server-side AI/TTS proxies, worker jobs, audit logs, tenant middleware, rate limits.

**Does not own:** frontend rendering, pedagogy algorithm internals, module-local content files, product copy.

## Layering Standard

```text
Routes
  -> Controllers
  -> Application Services
  -> Domain Policies / Engines
  -> Repository Ports
  -> DB / External Adapters
```

Routes parse transport. Controllers adapt requests. Services enforce use cases. Repositories persist. Domain engines stay pure.

## Application Service Rules

Application services must:

- accept dependencies through constructors or composition roots,
- validate inputs with schemas,
- enforce tenant and permission context,
- publish domain events after successful state changes,
- return domain-shaped results instead of Express responses.

## Repository Rules

- Every tenant-owned table must include tenant scoping before institutional deployment.
- Repositories never trust caller-provided tenant filters alone.
- Direct provider-specific data access outside repository/adapters is forbidden.
- Child data queries must default to minimum fields.

## Worker Architecture

Workers handle side effects that should not block child interaction:

- analytics aggregation,
- notification fanout,
- AI batch summarization for parent/teacher dashboards,
- sync reconciliation,
- retention purges,
- audit export generation.

Workers consume events and commands. They must be idempotent.

## Resilience Rules

| Concern | Rule |
|---------|------|
| AI provider failure | Return deterministic fallback |
| TTS premium failure | Fall back to Web Speech or policy-defined blocked state |
| DB transient failure | Retry bounded server-side operations; queue where safe |
| Rate limits | Child gameplay gets safe degradation; admin bulk operations fail explicitly |
| External webhooks | Verify signatures and process idempotently |

## Observability

Backend services must emit:

- request IDs,
- tenant IDs where applicable,
- domain event IDs,
- latency metrics,
- failure categories,
- safety-filter outcomes,
- retention/audit job outcomes.

No logs may contain raw child free-text, secrets, full prompts, or unnecessary PII.

## Anti-Patterns

- Fat route handlers with business logic.
- AI keys in browser-exposed variables.
- Reintroducing ad-hoc browser writes that bypass RLS, repository rules, or service boundaries.
- Permission checks implemented only in frontend.
- Non-idempotent workers.

## Governance Rules

- New endpoints require service, validation, tests, and audit consideration.
- New tables require retention and tenant-scope decision.
- New integrations require threat model and outage behavior.

