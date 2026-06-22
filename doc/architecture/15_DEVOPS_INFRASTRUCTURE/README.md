# 15 — DevOps and Infrastructure

## Purpose

Infrastructure architecture ensures PequeMente can deploy safely, recover predictably, and support global/institutional operations without exposing child data or creating fragile manual procedures.

## Ownership Boundaries

**Owns:** environments, CI/CD, hosting topology, secrets management, observability, backups, rollback, reliability objectives.

**Does not own:** application domain policy, pedagogy decisions, content authoring rules.

## Environment Model

| Environment | Purpose |
|-------------|---------|
| Local | developer iteration with Vite + Supabase |
| Preview | PR validation and stakeholder review |
| Staging | production-like validation, migrations, integrations |
| Production | live child/parent/teacher/institution use |

## Infrastructure Principles

1. Production secrets never exist in client bundles.
2. Build artifacts are immutable.
3. Migrations are reversible or forward-fix documented.
4. Observability is deployed before scaling traffic.
5. Rollback must be faster than debugging during incidents.
6. Child-facing degradation must be graceful and safe.

## CI/CD Gate Sequence

```text
Install
  -> Typecheck
  -> Lint / Architecture Boundaries
  -> Unit Tests
  -> Compliance Tests
  -> Integration Tests
  -> Build
  -> Security/Secret Scan
  -> Preview Deploy
  -> Manual or Policy Gate
  -> Production Deploy
```

## Outage Strategy

- Supabase data outage: queue safe writes, disable freshness claims.
- Supabase auth outage: preserve safe local state; block token-dependent privileged transitions.
- AI outage: deterministic fallback.
- TTS outage: age-specific blocked/visual fallback.
- Netlify/static outage: serve fallback only if safe and current enough.

## Anti-Patterns

- Manual production changes without runbook.
- Secrets in `.env` files committed or exposed through `VITE_*`.
- Deploying migrations without backup/rollback plan.
- Monitoring only server uptime, not safety-filter failures.
- Treating legacy infrastructure parity as more important than the active Supabase production path.

## Governance Rules

- Infrastructure changes require rollback notes.
- New providers require security review and outage behavior.
- Production deployments require clean tests/build and migration review.
- Incident learnings must update playbooks.

