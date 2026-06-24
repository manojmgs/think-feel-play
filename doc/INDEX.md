# PequeMente Documentation Index
**Single navigation map for all active docs.**
**Updated:** June 2026 | **Rule:** `doc/` = living docs. `doc/archive/` = historical snapshots (frozen).

---

## 🚀 START HERE

| Task | Go to |
|------|-------|
| New dev onboarding | `doc/PLATFORM_OVERVIEW.md` → `doc/ARCHITECT.md` → `doc/architecture/README.md` |
| Building a module | `.github/copilot-instructions.md` (§21 Module Architecture) |
| Pedagogy rules | `doc/PEDAGOGY_REFERENCE.md` |
| Age / cognitive limits | `doc/AGE_COGNITIVE_PROFILES.md` |
| Bloom gates | `doc/BLOOM_TAXONOMY_LAYER.md` |
| Adding content | Module doc in `doc/modules/` + `doc/UNIVERSAL_QUESTION_SET_STRUCTURE.md` |
| Deploying | `doc/DEPLOY-VERCEL.md` |
| Storage rules | `doc/STORAGE_POLICY.md` |

---

## 📐 Core (binding)

| Doc | Governs |
|-----|---------|
| `ARCHITECT.md` | Binding architecture gateway — points to the modular Architecture Operating System |
| `architecture/README.md` | Enterprise architecture index — bounded contexts, governance, domain ownership |
| `PLATFORM_OVERVIEW.md` | Product vision |
| `PEDAGOGY_REFERENCE.md` | Pedagogy law |
| `AGE_COGNITIVE_PROFILES.md` | Cognitive limits, attention, TTS |
| `BLOOM_TAXONOMY_LAYER.md` | Bloom levels, competencies, age-Bloom gates, adaptive progression (P0) |
| `STORAGE_POLICY.md` | Source-of-truth & storage tiering rules |
| `FRONTEND_BACKEND_COMMUNICATION.md` | Read/write boundary, anon vs service_role |
| `DOMAIN_CONSTANTS_ARCHITECTURE.md` | Canonical constants/enums ownership |

## 🧠 Thinking OS

| Doc | Contents |
|-----|----------|
| `THINKING_OS_BLUEPRINT_V1.md` | Pillar blueprint, scoring, mode integration |
| `THINKING_OS_CONTENT_ROADMAP.md` | Content tracker across pillars |
| `skill-taxonomy.master.json` | Canonical taxonomy — pillars, sub-skills, competencies + Bloom |
| `skill-taxonomy.schema.json` | Schema for the taxonomy file |

## ⚙️ Architecture (`doc/architecture/`)

The Architecture Operating System lives under `doc/architecture/` as numbered bounded contexts:

`00_PLATFORM_FOUNDATION` · `01_PRODUCT_PRINCIPLES` · `02_SYSTEM_ARCHITECTURE` · `03_FRONTEND_ENGINEERING` · `04_BACKEND_ENGINEERING` · `05_PEDAGOGY_ENGINE` · `06_AI_AND_ADAPTIVE_SYSTEMS` · `07_SECURITY_PRIVACY_COMPLIANCE` · `08_DATA_AND_ANALYTICS` · `09_GAME_ENGINEERING` · `10_FTUE_AND_IDENTITY` · `11_DEMO_MODE` · `12_CONTENT_SYSTEM` · `13_SAAS_MULTI_TENANT` · `14_TESTING_QUALITY` · `15_DEVOPS_INFRASTRUCTURE` · `16_ACCESSIBILITY_LOCALIZATION` · `17_OPERATIONS_PLAYBOOKS`

| Doc | Purpose |
|-----|---------|
| `architecture/README.md` | Architecture index & navigation |
| `architecture/PLATFORM_RUNTIME_ARCHITECTURE.md` | Active runtime ADR (offline-first / sync / storage tiers) |
| `architecture/99_APPENDIX/ARCHITECTURAL_LAWS.md` | Binding architectural laws |
| `architecture/99_APPENDIX/ANTI_PATTERNS.md` | Forbidden patterns |
| `architecture/99_APPENDIX/ADR_STRATEGY.md` | ADR process |
| `architecture/99_APPENDIX/DOCUMENT_HISTORY.md` | Architecture doc change log |

## 🎮 Module Docs (`doc/modules/`)

| Module | Docs |
|--------|------|
| Think-Feel (EQ) | `THINK_FEEL_MODULE.md` · `THINK_FEEL_TECHNICAL_REFERENCE.md` · `THINK_FEEL_SKILL_DATA_MAP.md` · `THINK_FEEL_OVERRIDE_SYSTEM.md` · `THINK_FEEL_AI_VERIFICATION_PROMPT.md` |
| Logic Detectives | `LOGIC_DETECTIVES_MODULE.md` · `LOGIC_DETECTIVES_TECHNICAL_REFERENCE.md` · `LOGIC_DETECTIVES_SKILL_DATA_MAP.md` · `LOGIC_DETECTIVES_AI_VERIFICATION_PROMPT.md` |
| LanguageBee | `LANGUAGEBEE_MODULE.md` (+ `doc/languagebee/` package) |
| Clock Master + Hora Española | `CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` |
| Creative Lab | `CREATIVE_LAB_MODULE.md` |
| Focus Arena | `FOCUS_ARENA_MODULE.md` |
| Quest Builder | `QUEST_BUILDER_MODULE.md` |
| Kid Themes | `KidTheme_MODULE.md` |
| Cross-cutting | `SET_ARCHITECTURE_AND_PEDAGOGY_AUDIT.md` · `SANTA_DELIVERY_GAPS.md` |

## 🐝 LanguageBee Package (`doc/languagebee/`)

`README.md` · `LANGUAGE_BEE_GAME_CORE_PRD.md` · `Language_Games_Final_PRD.md` · `LANGUAGE_BEE_IMPLEMENTATION_PLAN.md` · `LANGUAGEBEE_MIGRATION_PLAN.md` · `IMPLEMENTATION_SUMMARY.md` · `DEVELOPMENT_CHECKLIST.md` · `LANGUAGE_AGE_RULES.md` · `LANGUAGE_SKILL_MAP.md` · `LANGUAGE_GAME_TEMPLATE.md` · `PARENT_CONTENT_FLOW.md` · `WORD_PRIORITY_INSTRUCTIONS.md`

## 📦 Content Authoring

| Doc | Purpose |
|-----|---------|
| `UNIVERSAL_QUESTION_SET_STRUCTURE.md` | Canonical file structure, set rules, randomness engine — ALL modules |
| `QUESTION_SET_ARCHITECTURE.md` | Set progression, advance/fallback, non-repetition |
| `EQ_CONTENT_GENERATION_GUIDE.md` | EQ question authoring guide |
| `EQ_QUESTION_UPLOAD_ARCHITECTURE.md` | EQ upload architecture, moderation lifecycle, safety boundaries |
| `THINKING_OS_CONTENT_ROADMAP.md` | Content authoring tracker |

## 🎬 Activity Authoring (`doc/activity/`)

`ACTIVITY_CREATOR_COMPLETE_PRD_V2.md` · `QUESTION_HISTORY_AND_PRACTICE_SYSTEM.md` · `REFLECTION_GATE_TRIGGERING_MATRIX.md`

## 🔐 FTUE & Identity (`doc/ftue/`)

`README.md` (canonical FTUE/onboarding/identity reference) · `TODO.md` (backlog) · `AUTH_SESSION.md` · `AUTH_CALLBACK_FIX.md`

## ✅ Compliance (`doc/compliance/`)

`README.md` (GDPR/COPPA compliance report) · `TODO.md` (compliance backlog)

## 👪 Dashboards & Personas

`PARENT_DASHBOARD_SPEC.md` · `PERSONA_PARENT_DASHBOARD.md` · `TEACHER_DASHBOARD_SPEC.md` · `TEACHER_DASHBOARD_IMPLEMENTATION_GUIDE.md` · `PERSONA_TEACHER_DASHBOARD.md`

## 🤖 AI Operations (`doc/ai/`)

`AI_MODEL_ROUTING.md` · `AI_CONTEXT_AND_CACHE_STRATEGY.md` · `AI_AGENT_USAGE_GUIDE.md`

## 🎨 Design & Reflection

`REFLECTION_GATE_SPECIFICATION_V1.1.md`

## 🚀 Deployment & Infra

| Doc | Purpose |
|-----|---------|
| `DEPLOY-VERCEL.md` | Supabase + Vercel deployment |
| `SUPABASE_CLIENT_AND_MIGRATIONS.md` | Supabase client entry points, FTUE migration verification, remote apply steps |
| `architecture/15_DEVOPS_INFRASTRUCTURE/README.md` | Infrastructure architecture & outage strategy |

## 🗄️ Supabase Migration Package (`doc/supbasemig/`)

`02_supabase_migration_prd.md` · `MIGRATION_WORK_TRACKER.md` · `copilot-prompt.md` · `forbidden-patterns.md` · `glossary.md`

## 🌐 Localization

`logic-detectives-locale-tickets.md`

## 🗃️ Archive (`doc/archive/`) — historical only, do not treat as current

Frozen point-in-time snapshots kept for reference:

- **Intelligence reports (May 27, 2026 snapshot):** `INTELLIGENCE_REPORT_EXECUTIVE_SUMMARY.md` (index of the set) · `INTELLIGENCE_REPORT_ECOSYSTEM.md` · `INTELLIGENCE_REPORT_STRATEGY.md` · `INTELLIGENCE_REPORT_AI_READINESS.md` · `INTELLIGENCE_REPORT_AI_CONTENT_GENERATION.md` · `INTELLIGENCE_REPORT_AGE_BANDS.md` · `INTELLIGENCE_REPORT_MODULES.md` · `INTELLIGENCE_REPORT_REFLECTION.md` · `INTELLIGENCE_REPORT_LANGUAGEBEE.md` · `INTELLIGENCE_REPORT_TOWER_HANOI.md` · `INTELLIGENCE_REPORT_YOGA_REGULATION.md` · `INTELLIGENCE_REPORT_SANTA_DELIVERY.md` · `INTELLIGENCE_REPORT_MOBILE.md` · `INTELLIGENCE_REPORT_TESTING.md`
- **Audits:** `STEP_0_AUDIT_REPORT.md` · `STEP_0_AUDIT_FINAL_REPORT.md`
- **Milestone handoff:** `CONTENT_PLATFORM_HANDOFF.md`
- **Postmortem:** `POSTMORTEM_AUTH_LOCK_AND_PARENT_PIN.md`
- **QA snapshot:** `local-dev-qa-report.md`

---

## 📁 Subdirectory map

`doc/architecture/` (Architecture Operating System) · `doc/modules/` (per-module specs) · `doc/languagebee/` (LanguageBee package) · `doc/activity/` (activity authoring) · `doc/ftue/` (FTUE/identity) · `doc/compliance/` (GDPR/COPPA) · `doc/ai/` (AI ops) · `doc/supbasemig/` (Supabase migration) · `doc/archive/` (historical only)

> **Root-level living docs** (outside `doc/`): `README.md` · `PROJECT_FOLDER_STRUCTURE.md` · `MODEL_ROUTING_AND_CHAT_POLICY.md` · `CHILD_PROFILE_JOURNEY_TODO.md` · `.github/copilot-instructions.md` (single source of truth for agent rules).
