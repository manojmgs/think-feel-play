# PequeMente Architecture Operating System

**Version:** 5.0  
**Last Updated:** May 8, 2026  
**Status:** Active — Binding Architecture System  
**Owner:** Architecture Council: Engineering + Pedagogy + Child Safety + Product + Compliance

---

## Executive Summary

PequeMente is not a quiz app, casual game suite, dopamine loop, or content library. It is a **Thinking Operating System**: a cognitive infrastructure platform that makes reasoning, emotional intelligence, creativity, executive function, and real-life decision-making visible, measurable, safe, and adaptive for children ages 3-17.

This architecture system exists to support four long-horizon outcomes:

1. **Child-safe cognitive development at global scale** — every feature must protect identity, privacy, emotional safety, and developmental readiness.
2. **Enterprise-grade platform evolution** — the codebase must support consumer, school, institutional, government, and multi-tenant SaaS deployments without architecture rewrites.
3. **AI-governed, rule-first learning** — deterministic pedagogy and safety rules always precede AI; AI is advisory, never authoritative.
4. **Modular ownership** — product philosophy, pedagogy, frontend, backend, AI, content, compliance, operations, and analytics evolve independently without drifting from the platform mission.

`doc/ARCHITECT.md` is now the binding gateway. This folder is the detailed operating system.

---

## Architecture Transformation

The legacy `ARCHITECT.md` mixed vision, engineering standards, UX rules, data models, deployment guidance, AI policy, compliance notes, and backlog into one document. That worked for early product formation; it does not scale to a global child-safe learning platform.

The new model is a **bounded-context architecture ecosystem**:

- Each domain owns its rules, anti-patterns, dependency boundaries, and future roadmap.
- Cross-domain changes require explicit review from the owning domain.
- Architecture decisions are captured as ADRs, not buried in prose.
- Compliance, AI safety, and identity are infrastructure concerns, not late-stage review items.
- Operational maturity is documented alongside product and code architecture.

---

## Repository Structure

```text
doc/architecture/
├── README.md
├── 00_PLATFORM_FOUNDATION/
│   └── README.md
├── 01_PRODUCT_PRINCIPLES/
│   └── README.md
├── 02_SYSTEM_ARCHITECTURE/
│   └── README.md
├── 03_FRONTEND_ENGINEERING/
│   └── README.md
├── 04_BACKEND_ENGINEERING/
│   └── README.md
├── 05_PEDAGOGY_ENGINE/
│   └── README.md
├── 06_AI_AND_ADAPTIVE_SYSTEMS/
│   └── README.md
├── 07_SECURITY_PRIVACY_COMPLIANCE/
│   └── README.md
├── 08_DATA_AND_ANALYTICS/
│   └── README.md
├── 09_GAME_ENGINEERING/
│   └── README.md
├── 10_FTUE_AND_IDENTITY/
│   └── README.md
├── 11_DEMO_MODE/
│   └── README.md
├── 12_CONTENT_SYSTEM/
│   └── README.md
├── 13_SAAS_MULTI_TENANT/
│   └── README.md
├── 14_TESTING_QUALITY/
│   └── README.md
├── 15_DEVOPS_INFRASTRUCTURE/
│   └── README.md
├── 16_ACCESSIBILITY_LOCALIZATION/
│   └── README.md
├── 17_OPERATIONS_PLAYBOOKS/
│   └── README.md
└── 99_APPENDIX/
    ├── ADR_STRATEGY.md
    ├── ARCHITECTURAL_LAWS.md
    ├── ANTI_PATTERNS.md
    └── DOCUMENT_HISTORY.md
```

---

## Modular Domain Architecture

| Domain | Purpose | Primary Owner | Must Read When |
|--------|---------|---------------|----------------|
| `00_PLATFORM_FOUNDATION` | Platform doctrine, monorepo, dependency boundaries | CTO / Platform | Any structural change |
| `01_PRODUCT_PRINCIPLES` | Mission, ethical product principles, child identity | Product + Pedagogy | Any user-facing feature |
| `02_SYSTEM_ARCHITECTURE` | Hexagonal architecture, events, offline-first, service topology | Principal Architect | Any cross-system change |
| `03_FRONTEND_ENGINEERING` | React architecture, thin UI, age-adaptive rendering | Frontend Lead | Any web UI change |
| `04_BACKEND_ENGINEERING` | API, services, repositories, workers, resilience | Backend Lead | Any API/data change |
| `05_PEDAGOGY_ENGINE` | ZPD, Bloom, age gates, session engine, question sets | Pedagogy Lead | Any learning logic/content flow |
| `06_AI_AND_ADAPTIVE_SYSTEMS` | AI governance, safety, adaptive systems, confidence | AI Safety Lead | Any AI/adaptive feature |
| `07_SECURITY_PRIVACY_COMPLIANCE` | COPPA/GDPR/FERPA, consent, audit, retention | Compliance + Security | Any data or identity change |
| `08_DATA_AND_ANALYTICS` | Data models, child-safe analytics, telemetry | Data Lead | Any metrics/reporting change |
| `09_GAME_ENGINEERING` | Game module contracts, no-MCQ, engine isolation | Game Platform Lead | Any module work |
| `10_FTUE_AND_IDENTITY` | Immutable identity, roles, view/session/permission contexts | Identity Lead | Auth, onboarding, role flows |
| `11_DEMO_MODE` | Demo isolation, reset, conversion, privilege safety | Growth + Security | Any demo/anonymous flow |
| `12_CONTENT_SYSTEM` | Content registry, localization ownership, question sets | Content Platform Lead | Any content pipeline change |
| `13_SAAS_MULTI_TENANT` | Tenant isolation, institutional deployment readiness | SaaS Platform Lead | School/government/B2B work |
| `14_TESTING_QUALITY` | Test pyramid, compliance tests, quality gates | QA Lead | Any PR/test strategy |
| `15_DEVOPS_INFRASTRUCTURE` | CI/CD, hosting, environments, reliability | DevOps Lead | Deployment/infrastructure work |
| `16_ACCESSIBILITY_LOCALIZATION` | WCAG, RTL, language registry, TTS-first UX | Accessibility + i18n Lead | UI/content localization work |
| `17_OPERATIONS_PLAYBOOKS` | Incidents, kill switches, outages, support operations | SRE + Support | Operational readiness |
| `99_APPENDIX` | ADRs, laws, anti-patterns, history | Architecture Council | Architecture governance |

---

## Architectural Laws

1. **Child safety outranks product velocity.** If the safe behavior conflicts with growth, monetization, or engagement, safety wins.
2. **Pedagogy outranks presentation.** UI exists to express cognitive development rules, not bypass them.
3. **Deterministic rules outrank AI.** AI may summarize, suggest, or narrate; it may not decide authority, permission, safety, progression, or eligibility.
4. **Identity is immutable.** Roles, permissions, view mode, and session mode are separate contexts. Never mutate identity to simulate another role.
5. **Data minimization is default.** Collect the least data needed to improve learning and comply with accountability.
6. **Offline is a first-class state.** Local-first queues, sync, and degraded modes are architectural requirements, not convenience features.
7. **Every module is a bounded context.** Module content, translations, engine logic, and tests remain co-located.
8. **Every architecture change requires an owner and an ADR when it changes a boundary.**

---

## Binding Reading Order

1. `doc/ARCHITECT.md` — binding gateway and review obligations.
2. `.github/MODULE_BIBLE.md` — module law and pedagogical pre-ship checklist.
3. `.github/TEST_BIBLE.md` — required test contracts.
4. `doc/PEDAGOGY_REFERENCE.md` + `doc/AGE_COGNITIVE_PROFILES.md` — child development constraints.
5. Relevant domain document in this folder.
6. Relevant module document in `doc/modules/`.

---

## ADR Strategy

Architecture changes are governed through ADRs when they affect:

- bounded contexts or dependency direction,
- identity, consent, permissions, demo mode, or tenant boundaries,
- AI safety, prompt governance, or adaptive decision precedence,
- data storage, retention, analytics, or audit policy,
- offline sync, event contracts, or operational playbooks.

See `99_APPENDIX/ADR_STRATEGY.md`.

---

## Final Engineering Doctrine

Build for the child in front of the screen and the institution that must trust the system. Every component must be emotionally safe, cognitively appropriate, observable, testable, localizable, accessible, resilient, and governed. PequeMente earns trust by making thinking visible without exploiting attention, measuring growth without ranking children, and using AI only where deterministic safety boundaries already exist.

