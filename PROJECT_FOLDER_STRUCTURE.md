# Project Folder Structure

Top-level map of the PequeMente monorepo. For documentation navigation see `doc/INDEX.md`.

```
think-feel-play/
├─ README.md                       # Project entry point
├─ PROJECT_FOLDER_STRUCTURE.md     # This file
├─ MODEL_ROUTING_AND_CHAT_POLICY.md# AI model routing & chat policy
├─ CHILD_PROFILE_JOURNEY_TODO.md   # Child-profile journey backlog
├─ package.json · pnpm-workspace.yaml · pnpm-lock.yaml
├─ tsconfig.json · vitest.config.ts · playwright.config.ts · vercel.json
│
├─ .github/
│  └─ copilot-instructions.md      # Single source of truth for agent rules
│
├─ api/                            # Vercel serverless functions (admin, ftue, demo,
│                                  #   consent, mastery, languagebee, questions, …)
│
├─ apps/
│  └─ web/                         # Vite + React + TypeScript app (src/, components, …)
│
├─ packages/                       # Shared workspace packages
│  ├─ shared/                      # Shared types/utils
│  ├─ pedagogy/                    # Session engine, adaptive engine, pedagogy core
│  ├─ content/ · analytics/        # Content & analytics packages
│  └─ compliance/ · config/        # Compliance & config packages
│
├─ src/                            # Root-level source (shared entry/config)
│
├─ doc/                            # Living documentation (see doc/INDEX.md)
│  ├─ INDEX.md                     # Documentation navigation map
│  ├─ PLATFORM_OVERVIEW.md · ARCHITECT.md · PEDAGOGY_REFERENCE.md
│  ├─ AGE_COGNITIVE_PROFILES.md · BLOOM_TAXONOMY_LAYER.md · STORAGE_POLICY.md
│  ├─ architecture/               # Architecture Operating System (00–17 + 99_APPENDIX)
│  ├─ modules/                    # Per-module specs (Think-Feel, Logic Detectives, …)
│  ├─ languagebee/                # LanguageBee package docs
│  ├─ activity/                   # Activity authoring
│  ├─ ftue/                       # FTUE / identity
│  ├─ compliance/                 # GDPR / COPPA
│  ├─ ai/                         # AI operations (routing, cache, agent usage)
│  ├─ supbasemig/                 # Supabase migration package
│  └─ archive/                    # Frozen historical snapshots (reports, audits, postmortems)
│
├─ e2e/ · scripts/ · supabase/    # E2E tests, tooling scripts, Supabase project
├─ i18n/                           # Locale files
└─ test-results/ · screenshots/    # Generated test artifacts
```

> Note: This is a top-level overview, not an exhaustive file listing. Deep trees rot quickly;
> use the file explorer or `doc/INDEX.md` for current detail.
