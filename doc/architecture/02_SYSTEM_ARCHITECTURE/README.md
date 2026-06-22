# 02 — System Architecture

## Purpose

This domain defines the platform topology: bounded contexts, dependency flow, events, offline-first operation, and future system evolution. It is the bridge between product doctrine and implementation boundaries.

## Bounded Contexts

| Context | Responsibility |
|---------|----------------|
| Identity | Immutable user/profile identity and account linkage |
| View Context | Which interface is currently being viewed: child, parent, teacher, admin, demo |
| Session Context | Current learning session, module, age band, question set, sync status |
| Permission Context | What actions are allowed for the actor in the current tenant/view |
| Pedagogy | Adaptive decisions, age gates, Bloom gates, ZPD, sequencing |
| Content | Question definitions, localization, validation, set contracts |
| Analytics | Child-safe events, metrics, dashboards, growth trajectories |
| AI Governance | AI routing, safety filters, prompt/version policy, confidence handling |
| Compliance | Consent, retention, audit, deletion, data minimization |
| Tenant | Institutional boundaries, feature flags, policy overrides |

## Architecture Pattern

PequeMente follows hexagonal architecture:

```text
UI / Routes
  -> Controllers / Hooks
  -> Application Services
  -> Domain Engines / Policies
  -> Ports
  -> Infrastructure Adapters
```

Domain logic must be pure wherever possible. I/O belongs behind ports. Composition roots wire concrete adapters.

## Event-Driven Evolution Roadmap

Synchronous application flows may publish domain events. Subscribers must be side-effect isolated.

```text
SessionEngine
  ├─ publishes session.started
  ├─ publishes question.served
  ├─ publishes answer.submitted
  ├─ publishes mastery.updated
  └─ publishes session.completed

Domain Event Bus
  ├─ AnalyticsSubscriber
  ├─ AdaptiveProfileSubscriber
  ├─ NotificationSubscriber
  ├─ AuditLogSubscriber
  └─ SyncQueueSubscriber
```

### Event Rules

1. Events are facts that already happened; commands are requests to do something.
2. Events must include tenant, profile, session, schema version, and occurredAt.
3. Events must not include unnecessary child PII.
4. Subscribers may fail independently; core gameplay must not fail because analytics failed.
5. Event schemas are versioned and covered by contract tests.

## Offline-First Operating Model

Offline is a product state, not an exception:

- Reads prefer local cache when network is unavailable.
- Writes enter a durable sync queue.
- Sync resolves conflicts by domain policy, not last-write-wins everywhere.
- Gameplay continues only when local content, TTS policy, and safety rules allow it.
- Child-facing error messages never expose infrastructure failures.

## Degraded Mode Strategy

| Dependency Failure | Degraded Behavior |
|-------------------|-------------------|
| Supabase data unavailable | Queue writes locally; serve cached progress/content; disable cross-device freshness claims |
| Supabase auth unavailable | Preserve local session; block new authenticated transitions requiring token refresh |
| TTS unavailable ages 3-7 | Block gameplay and notify parent because audio is required |
| TTS unavailable ages 8+ | Continue visual-only with tap-to-hear disabled |
| AI unavailable | Use deterministic rule-engine output silently |
| Analytics unavailable | Buffer events; never block gameplay |

## Anti-Patterns

- UI directly writing server models.
- Analytics side effects embedded in gameplay components.
- Role mutation to change screens.
- “Temporary” bypasses of ports for faster integration.
- Events without schema/version/tenant context.

## Governance Rules

- New bounded contexts require an ADR.
- Cross-context writes require application service ownership.
- Event contract changes require consumer review.
- Offline behavior must be documented for every new critical dependency.

