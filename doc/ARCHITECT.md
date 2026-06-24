# ARCHITECT.md — Binding Architecture Gateway

**Platform:** PequeMente — The Thinking Operating System  
**Version:** 5.2  
**Last Updated:** May 17, 2026  
**Status:** Active — Binding for all development  
**Owner:** Architecture Council: Engineering + Pedagogy + Child Safety + Product + Compliance

---

> **This file is the binding entrypoint.** The detailed architecture now lives in `doc/architecture/` as a modular Architecture Operating System.
>
> If implementation conflicts with this gateway or any relevant domain document under `doc/architecture/`, it does not ship.

---

## Executive Summary

PequeMente is not a quiz app, dopamine machine, casual game app, or content library. It is a **Thinking Operating System**: a child-safe cognitive infrastructure platform that makes thinking visible, measurable, adaptive, multilingual, and emotionally safe for ages 3-17.

The architecture has been split from one monolithic bible into bounded-context documents so the platform can scale to:

- global family use,
- AI-governed education workflows,
- multi-tenant SaaS deployments,
- offline-first child-safe gameplay,
- adaptive learning engines,
- schools, districts, institutions, and government deployments,
- long-term platform evolution without architecture drift.

---

## Binding Reading Order

1. `.github/MODULE_BIBLE.md` — module law, age safety, quality rank, localization, pre-ship checklist.
2. `.github/TEST_BIBLE.md` — required test architecture and compliance-first priority.
3. `doc/PEDAGOGY_REFERENCE.md` — pedagogy non-negotiables.
4. `doc/AGE_COGNITIVE_PROFILES.md` — cognitive limits and TTS rules.
5. `doc/architecture/README.md` — enterprise architecture index.
6. Relevant `doc/architecture/<DOMAIN>/README.md` document.
7. `doc/ftue/README.md` — canonical FTUE runtime truth when working on onboarding, identity setup, consent, PIN, child creation, demo handoff, or persona routing.
8. Relevant module doc in `doc/modules/`.

---

## Architecture Operating System

Start here: [`doc/architecture/README.md`](architecture/README.md)

| Domain | Governs |
|--------|---------|
| [`00_PLATFORM_FOUNDATION`](architecture/00_PLATFORM_FOUNDATION/README.md) | Platform doctrine, monorepo, dependency rules, package boundaries |
| [`01_PRODUCT_PRINCIPLES`](architecture/01_PRODUCT_PRINCIPLES/README.md) | Mission, Thinking OS philosophy, child identity, product ethics |
| [`02_SYSTEM_ARCHITECTURE`](architecture/02_SYSTEM_ARCHITECTURE/README.md) | Bounded contexts, hexagonal architecture, events, offline-first strategy |
| [`03_FRONTEND_ENGINEERING`](architecture/03_FRONTEND_ENGINEERING/README.md) | Thin UI, React standards, age-adaptive rendering, localization boundaries |
| [`04_BACKEND_ENGINEERING`](architecture/04_BACKEND_ENGINEERING/README.md) | Supabase edge/server handlers, service boundaries, resilience |
| [`05_PEDAGOGY_ENGINE`](architecture/05_PEDAGOGY_ENGINE/README.md) | Age gates, Bloom gates, ZPD, session engine, question sets |
| [`06_AI_AND_ADAPTIVE_SYSTEMS`](architecture/06_AI_AND_ADAPTIVE_SYSTEMS/README.md) | AI governance, safety boundaries, confidence, fallbacks |
| [`07_SECURITY_PRIVACY_COMPLIANCE`](architecture/07_SECURITY_PRIVACY_COMPLIANCE/README.md) | COPPA/GDPR/FERPA, consent, audit, retention, minimization |
| [`08_DATA_AND_ANALYTICS`](architecture/08_DATA_AND_ANALYTICS/README.md) | Data models, child-safe analytics, telemetry pipeline |
| [`09_GAME_ENGINEERING`](architecture/09_GAME_ENGINEERING/README.md) | Module contracts, no-MCQ gameplay, engine purity, required tests |
| [`10_FTUE_AND_IDENTITY`](architecture/10_FTUE_AND_IDENTITY/README.md) + [`ftue/README`](ftue/README.md) | Immutable identity, view/session/permission contexts, FTUE |
| [`11_DEMO_MODE`](architecture/11_DEMO_MODE/README.md) | Demo isolation, reset, conversion, privilege safety |
| [`12_CONTENT_SYSTEM`](architecture/12_CONTENT_SYSTEM/README.md) | Content registry, question sets, localization, validation |
| [`13_SAAS_MULTI_TENANT`](architecture/13_SAAS_MULTI_TENANT/README.md) | Tenant isolation, institutional deployment, feature flags |
| [`14_TESTING_QUALITY`](architecture/14_TESTING_QUALITY/README.md) | Test pyramid, compliance tests, quality gates |
| [`15_DEVOPS_INFRASTRUCTURE`](architecture/15_DEVOPS_INFRASTRUCTURE/README.md) | Environments, CI/CD, secrets, rollback, reliability |
| [`16_ACCESSIBILITY_LOCALIZATION`](architecture/16_ACCESSIBILITY_LOCALIZATION/README.md) | WCAG, RTL, TTS-first, language registry |
| [`17_OPERATIONS_PLAYBOOKS`](architecture/17_OPERATIONS_PLAYBOOKS/README.md) | Incidents, kill switches, outages, content recall |
| [`99_APPENDIX`](architecture/99_APPENDIX/) | ADR strategy, architectural laws, anti-patterns, history |

---

## Non-Negotiable Architectural Laws

See full law set: [`doc/architecture/99_APPENDIX/ARCHITECTURAL_LAWS.md`](architecture/99_APPENDIX/ARCHITECTURAL_LAWS.md)

1. **Child safety outranks product velocity.**
2. **Pedagogy outranks presentation.**
3. **Deterministic rules outrank AI.** AI is advisory, never authoritative.
4. **Identity is immutable.** Identity, view, session, and permission contexts are separate.
5. **Compliance is infrastructure.** Consent, audit, retention, deletion, and minimization are first-class systems.
6. **Offline is a first-class operating mode.**
7. **Modules are bounded contexts.** Content, i18n, data, engine logic, and tests stay module-owned.
8. **Architecture changes require ownership and ADRs when boundaries change.**

---

## Immediate Engineering Doctrine

Every PR must prove:

- no `isCorrect: boolean`; use `qualityRank: 0 | 1 | 2 | 3`,
- no child-facing “wrong”, “incorrect”, “game over”, or shame language,
- no points/XP/badges/leaderboards shown to children,
- no direct storage/infra access from domain engines,
- no raw repeated domain strings for roles, routes, storage keys, statuses, or workflow states,
- no hard-coded skill IDs outside `@pequemente/config/skills`,
- no plain user-facing strings where `LocalizedString` or i18n registry is required,
- no AI output displayed without child-safety filtering and deterministic fallback,
- no identity/role mutation to simulate parent, teacher, child, admin, or demo views,
- no compliance, accessibility, localization, or age-gating bypass.

---

## Platform Migration Status (May 2026)

| Layer | Provider | Status |
|-------|----------|--------|
| Auth (frontend) | **Supabase** — `onAuthStateChange`, `Session`, `supabaseUser` | ✅ Completed |
| Auth (platform handlers) | **Supabase JWT** — browser tokens + server verification | ✅ Completed |
| Cloud sync / progress | **Supabase** — `user_profiles`, `session_answers` | ✅ Completed |
| Teacher/class data | **Supabase** — `class_memberships`, `classes` | ✅ Completed |
| Analytics | **Supabase** — `audit_logs` | ✅ Completed |
| `AuthContextType` shape | `supabaseUser: User | null`, `session: Session | null` | ✅ Completed |
| Firebase runtime dependencies | Removed from active architecture | ✅ Completed |
| MariaDB / Sequelize | Removed from active architecture | ✅ Completed |
| Docker-based local stack | Removed from active workflow | ✅ Completed |

For full migration work breakdown see `doc/supbasemig/MIGRATION_WORK_TRACKER.md`.

---

## ADR Policy

Use [`doc/architecture/99_APPENDIX/ADR_STRATEGY.md`](architecture/99_APPENDIX/ADR_STRATEGY.md) for decisions affecting architecture boundaries, identity, AI safety, data retention, tenant isolation, events, offline sync, infrastructure, or compliance.

Accepted ADRs are binding until superseded.

---

## Module Reference

For module-level functional and technical architecture, see `doc/modules/`.

| Module | Primary Doc |
|--------|-------------|
| Think-Feel | `doc/modules/THINK_FEEL_MODULE.md` |
| Logic Detectives | `doc/modules/LOGIC_DETECTIVES_MODULE.md` |
| LanguageBee | `doc/modules/LANGUAGEBEE_MODULE.md` |
| Clock Master + Hora Española | `doc/modules/CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` |
| Creative Lab | `doc/modules/CREATIVE_LAB_MODULE.md` |
| Focus Arena | `doc/modules/FOCUS_ARENA_MODULE.md` |
| Quest Builder | `doc/modules/QUEST_BUILDER_MODULE.md` |

---

## Final Doctrine

Build for the child in front of the screen and the institution that must trust the system. Make thinking visible without ranking children. Use AI only behind deterministic safety boundaries. Treat privacy, consent, accessibility, localization, pedagogy, and offline behavior as architecture, not polish.

**Now go build something magical — safely, measurably, and with architectural discipline.**
