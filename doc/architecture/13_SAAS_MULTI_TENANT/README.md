# 13 — SaaS and Multi-Tenant Architecture

## Purpose

This domain prepares PequeMente for schools, districts, therapy organizations, governments, regional partners, and enterprise SaaS customers without compromising child safety or product integrity.

## Ownership Boundaries

**Owns:** tenant context, tenant configuration layering, feature flags, institutional policy overrides, tenant-scoped repositories, tenant audit, deployment profiles.

**Does not own:** base pedagogy law, child safety minimums, core identity immutability, module content ownership.

## Tenant Model

```text
System Defaults
  -> Plan Defaults
  -> Tenant Policy Overrides
  -> Classroom / Cohort Overrides
  -> User Preferences
```

Child safety minimums are not overrideable by tenants.

## Tenant Isolation Rules

- Every tenant-owned row includes `tenant_id` or an explicit global/system scope.
- Repository methods apply tenant scoping by default.
- Analytics readers must never aggregate identifiable child data across tenants without approved anonymization.
- Feature flags are resolved with tenant and age/compliance context.
- Teacher/admin permissions are scoped to tenant and role assignment.

## Institutional Deployment Readiness

Institutional customers require:

- audit exports,
- data retention configuration,
- roster/import boundaries,
- teacher/classroom access control,
- compliance evidence,
- regional data policy support,
- offline/degraded classroom behavior.

## Anti-Patterns

- Adding `tenant_id` only to some tables.
- Tenant checks implemented only in controllers.
- Cross-tenant analytics from raw records.
- Tenant overrides that weaken child safety or age gates.
- School admin treated as global admin.

## Governance Rules

- Multi-tenant changes require threat modeling.
- New tables require tenant-scope decision.
- Tenant policy overrides require documented precedence.
- Institutional features require audit and export review.

