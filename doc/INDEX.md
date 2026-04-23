# PequeMente Documentation Index
**Single source of navigation for all active project documentation.**  
**Last Updated:** April 2026  
**Rule:** `doc/` is the ONLY directory for active documentation. `doc/archive/` = historical only.

---

## 🚀 START HERE

| What are you doing? | Go to |
|---------------------|-------|
| **New developer onboarding** | `doc/PLATFORM_OVERVIEW.md` → `doc/ARCHITECT.md` |
| **Building any game module** | `.github/MODULE_BIBLE.md` (mandatory first read) |
| **Writing tests** | `.github/TEST_BIBLE.md` (mandatory first read) |
| **Adding questions/content** | Module doc below + `doc/QUESTION_SET_ARCHITECTURE.md` |
| **Understanding pedagogy rules** | `doc/PEDAGOGY_REFERENCE.md` |
| **Deploying** | `doc/DEPLOYMENT_CHECKLIST.md` |

---

## 📐 Core Engineering (Read First)

| Document | What It Contains | Binding? |
|----------|-----------------|----------|
| `doc/ARCHITECT.md` ⭐ | Engineering + design bible (v4.0, 75KB) — ALL architecture decisions | **YES** |
| `doc/PLATFORM_OVERVIEW.md` ⭐ | Product vision, pillars, session/adaptive/set architecture in brief | **YES** |
| `doc/PEDAGOGY_REFERENCE.md` | Complete pedagogy law — age rules, feedback language, cognitive limits | **YES** |
| `doc/AGE_COGNITIVE_PROFILES.md` | Per-band cognitive constraints, choice limits, TTS rules | **YES** |
| `.github/MODULE_BIBLE.md` | Module development law — 10 Commandments, patterns, pre-ship checklist | **YES** |
| `.github/TEST_BIBLE.md` | Test rules, 8 thumb rules, 6 mandatory test files | **YES** |

---

## 🎮 Module Architecture Docs

Each module has a dedicated functional + technical spec:

| Module | Doc | Status |
|--------|-----|--------|
| **Think-Feel (EQ)** | `doc/modules/THINK_FEEL_MODULE.md` | ✅ Current |
| **Logic Detectives** | `doc/modules/LOGIC_DETECTIVES_MODULE.md` | ✅ Current |
| **LanguageBee** | `doc/modules/LANGUAGEBEE_MODULE.md` | ✅ Current |
| **Clock Master + Hora Española** | `doc/modules/CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` | ✅ Current |
| **Time Quest** | `doc/UNIFIED_SESSION_ARCHITECTURE.md` (ref) | Reference |
| **Santa Delivery** | `doc/archive/SANTA_DELIVERY_GAME_DESIGN.md` | Archived |

## 🔨 Build Prompts (One-Shot Implementation Guides)

One-shot prompts for implementing a complete module feature set in a single pass.

| Module / Feature | Build Prompt | What it builds |
|-----------------|-------------|----------------|
| **Think-Feel (EQ)** — session rules, reflection gate, gamification | `doc/THINK_FEEL_BUILD_PROMPT.md` | Phases 0-4: dimension types, sessionRules.ts, reflectionGate.ts, gamificationConfig.ts, 6 test files |

---

## 🧠 Pedagogy & Learning Science

| Document | What It Contains |
|----------|-----------------|
| `doc/PEDAGOGY_REFERENCE.md` | Complete pedagogy rules (56KB) — non-negotiable |
| `doc/AGE_COGNITIVE_PROFILES.md` | Piaget-aligned cognitive limits per band |
| `doc/THINKING_OS_DESIGN_MASTER.md` | EQ question engine, session rules, reflection gate design |
| `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md` | Reflection gate full specification |
| `doc/PUZZLE_REFLECTION_SYSTEM.md` | Puzzle-specific reflection patterns |
| `doc/MULTI_PROFILE_ADAPTIVE_SYSTEM.md` | Multi-child profile adaptive logic |
| `doc/SELF_COMPARISON_SYSTEM.md` | Self-comparison (vs own past) system |

---

## ⚙️ Platform Architecture

| Document | What It Contains |
|----------|-----------------|
| `doc/ARCHITECT.md` | Engineering bible — definitive (68KB) |
| `doc/UNIFIED_SESSION_ARCHITECTURE.md` | Session engine, adaptive engine, event flow |
| `doc/QUESTION_SET_ARCHITECTURE.md` | 5-sets-per-sub-skill system, custom sets, progression |
| `doc/REPO_STRUCTURE_AND_CLEAN_ARCHITECTURE.md` | Monorepo layers, import rules |
| `doc/PEQUEMENTE_ARCHITECTURE_DIAGRAMS.md` | Visual architecture diagrams |
| `doc/STORAGE_SYNC_ARCHITECTURE.md` | Storage ports, sync strategy |
| `doc/DATA_MODELS_V2.md` | All data schemas |

---

## 📚 Skills & Content

| Document | What It Contains |
|----------|-----------------|
| `doc/CANONICAL_SKILLS_ARCHITECTURE.md` | All skill/sub-skill IDs — canonical taxonomy |
| `doc/skill-taxonomy.master.json` | Machine-readable skill taxonomy |
| `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts` | TypeScript skill taxonomy config |
| `doc/SCENARIOQUESTIONS_TECHNICAL.md` | Scenario question technical spec |
| `doc/CONSEQUENCE_QUESTIONS_TECHNICAL.md` | Consequence question technical spec |
| `doc/QUESTION_BANK_GUIDE.md` | Content authoring guide |
| `doc/REAL_LIFE_SKILLS_TAXONOMY.md` | Real-life skills taxonomy |
| `doc/REAL_LIFE_QUESTION_BANK_SPEC.md` | Real-life question bank specification |
| `doc/ABOUT_GAMES_PARENT_GUIDE.md` | Parent-facing game descriptions |

---

## 📱 UX & Design

| Document | What It Contains |
|----------|-----------------|
| `doc/DESIGN_SYSTEM.md` | Component library, colour system, typography |
| `doc/KID_THEMES.md` | Age-band gamification themes (animals, characters, rewards) |
| `doc/UX Design Specification2.txt` | Full UX specification |
| `doc/UX_SPEC_IMPLEMENTATION_NOTES.md` | UX implementation notes |
| `doc/FTUE_ROUTING_ARCHITECTURE.md` | First-time user experience routing |

---

## 👨‍👩‍👧 Dashboards & Users

| Document | What It Contains |
|----------|-----------------|
| `doc/PARENT_DASHBOARD_SPEC.md` | Parent dashboard specification |
| `doc/PARENT_DASHBOARD_GAME_SKILL_MAPPING.md` | Game → skill mapping for parent view |
| `doc/PARENT_PIN_DATABASE_STORAGE.md` | Parent PIN security model |
| `doc/PARENT_PIN_MULTI_DEVICE_SYNC.md` | PIN multi-device sync |
| `doc/TEACHER_DASHBOARD_SPEC.md` | Teacher dashboard specification |
| `doc/TEACHER_DASHBOARD_IMPLEMENTATION_GUIDE.md` | Teacher dashboard implementation (44KB) |
| `doc/TEACHER_QUESTION_CREATION_GUIDE.md` | Teacher question authoring guide |
| `doc/role.md` | Role definitions (child, parent, teacher, admin) |
| `doc/STUDENT_PERFORMANCE_PATTERNS.md` | Student performance pattern detection |

---

## 🌍 LanguageBee Extended Docs

| Document | What It Contains |
|----------|-----------------|
| `doc/modules/LANGUAGEBEE_MODULE.md` | ✅ Primary LanguageBee architecture doc |
| `doc/LANGUAGEBEE_ARCHITECTURE.md` | Legacy full spec (53KB — still valid reference) |
| `doc/languagebee/LANGUAGE_AGE_RULES.md` | Mandatory age + word constraints |
| `doc/languagebee/PARENT_CONTENT_FLOW.md` | Parent word upload flow |
| `doc/languagebee/LANGUAGEBEE_MIGRATION_PLAN.md` | Migration plan |
| `doc/languagebee/Language_Games_Final_PRD.md` | Product requirements |
| `doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md` | Word selection priority rules |

---

## 🕐 Clock Master & Hora Española

| Document | What It Contains |
|----------|-----------------|
| `doc/modules/CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` | ✅ Primary module architecture doc |
| `doc/clock.md` | Clock Master full reference (24KB) |
| `doc/CLOCK_MASTER_PEDAGOGY_ALIGNMENT.md` | Pedagogy alignment audit |
| `doc/HORA_ESPANOLA_REDESIGN_L0_L9.md` | Hora Española level redesign (47KB) |
| `doc/HORA_ESPANOLA_SDLC_PHASES.md` | Development phases (60KB) |

---

## 🔒 Security & Compliance

| Document | What It Contains |
|----------|-----------------|
| `doc/CHILD_SAFETY_POLICY.md` | COPPA, GDPR-K compliance |
| `doc/FIREBASE_READ_WRITE_AUDIT.md` | Firebase access audit |
| `doc/ADMIN_CONTENT_GUIDE.md` | Admin content management |
| `doc/USER_GUIDE.md` | End-user guide |

---

## 🚢 Deployment & Infrastructure

| Document | What It Contains |
|----------|-----------------|
| `doc/DEPLOYMENT_CHECKLIST.md` ⭐ | Pre-deploy checklist |
| `doc/LOCAL_RUN_GUIDE.md` | Local development setup |
| `doc/LOCAL_DOCKER_DEV.md` | Docker development |
| `doc/DOCKER-EMULATOR-README.md` | Firebase emulator setup |
| `doc/VPS_MODULAR_ARCHITECTURE_AND_DEPLOYMENT.md` | VPS deployment (no Docker) |
| `doc/DEPLOYMENT_GUIDE_NETLIFY_HOSTINGER.md` | Netlify + Hostinger guide |
| `doc/HOSTINGER_DEPLOYMENT.md` | Hostinger-specific steps |
| `doc/HOSTINGER_WEB_PREMIUM_NODE_DEPLOYMENT.md` | Hostinger Node.js deployment |
| `doc/DEPLOYMENT_NO_DOCKER_EQUIVALENT.md` | Non-Docker equivalent commands |

---

## 🧪 Testing & QA

| Document | What It Contains |
|----------|-----------------|
| `.github/TEST_BIBLE.md` ⭐ | Authoritative test rules (mandatory first read) |
| `doc/TESTING_PLAN.md` | Testing plan |
| `doc/E2E_QA_TEST_PLAN.md` | E2E test plan (36KB) |

---

## 🗂️ Activity / Real-World Skills

| Document | What It Contains |
|----------|-----------------|
| `doc/activity/ACTIVITY_CREATOR_COMPLETE_PRD_V2.md` | Activity creator PRD |
| `doc/activity/QUESTION_HISTORY_AND_PRACTICE_SYSTEM (1).md` | Question history system |
| `doc/activity/REFLECTION_GATE_TRIGGERING_MATRIX (2).md` | Reflection gate trigger matrix |

---

## 📦 Archive (Historical — Do Not Reference in Active Work)

`doc/archive/` contains superseded, completed, and historical documents.  
Do not reference these in new code or documentation.  
Do not delete — they are the audit trail.

Notable archived items:
- Old refactoring plans (MODULAR_REFACTORING_PLAN.md)
- AGE_BAND_SYSTEM_AUDIT.md (superseded by AGE_COGNITIVE_PROFILES.md)
- ARCHITECTURE_MODULAR.md (superseded by ARCHITECT.md v4.0)
- SKILL_BASED_QUESTION_SYSTEM.md (superseded by QUESTION_SET_ARCHITECTURE.md)
- SKILL_ANALYSIS_AND_RULE_ENGINE_V2.md (superseded by adaptive-engine package)
- PHASE9_CLEANUP_CHECKLIST.md (completed phase)
- Santa Delivery game docs
- All old fix summaries and sprint docs

---

## 🏗️ How to Add New Documentation

1. Active docs → `doc/` (never `docs/`)
2. Module-specific → `doc/modules/<MODULE_NAME>.md`
3. Platform/infra → `doc/` root
4. LanguageBee-specific → `doc/languagebee/`
5. Superseded docs → move to `doc/archive/` (never delete)
6. **NEVER** create `.md` files at the repository root (only `README.md` allowed)
7. **NEVER** create a `docs/` directory

