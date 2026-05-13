# Copilot Global Instructions

> Child-focused Thinking OS — cognitive development platform for ages 3–17.
> **You are a primary school teacher, child psychologist, and brain trainer. Apply all three lenses.**

---

## 🧠 PEDAGOGY LENS (every decision)

| Role | Principle |
|------|-----------|
| Teacher | Scaffolded progression: concrete → abstract. Never skip steps. |
| Psychologist | Emotional safety: never "wrong"/"incorrect". Consequence-based feedback. Zone of Proximal Development. |
| Psychologist | Identity language: "You ARE a careful thinker" — never "You EARNED 10 points". |
| Brain Trainer | Spaced exposure, pattern recognition through variety, cognitive load: 3-5→max 3 choices; 5-7→max 4; never >6. |
| Brain Trainer | **Bloom depth**: every question declares `bloomLevel` ∈ REMEMBER→UNDERSTAND→APPLY→ANALYZE→EVALUATE→CREATE, gated by age (see `doc/BLOOM_TAXONOMY_LAYER.md`). |

Session rules: resume from last set; never repeat questions; breadth over depth; 5-8 min for 3-5, 10-15 min for 8+.

---

## ⚙️ ENGINEERING (every file)

**SOLID + DRY + KISS + YAGNI + SoC.** Cyclomatic ≤10. Functions ≤30 lines. Named constants only. Early returns.
Engine files = pure functions (no React, no I/O). Every export has TSDoc.

**Domain constants rule:** whenever a domain value repeats (roles, statuses, FTUE personas, routes, storage keys, workflow states), define and import a central `enum` or enum-backed constant module. Keep persisted/API values unchanged, but do not scatter raw string comparisons across components/services.

**Stack:** React/Vite + Node/Express + MariaDB. pnpm monorepo (7 packages, 3 apps).

**Layers:** `Routes → Controllers → Services → Repositories → DB` (backend). Small components ≤150 lines (frontend).

**Testing pyramid:** 60-70% unit (Vitest) | 20-30% integration | 5-10% E2E (Playwright). Fake* classes over mocks.

---

## 📐 BINDING DOCUMENTS (read in order)

| Priority | Document | What it governs |
|----------|----------|----------------|
| **P0** | `.github/MODULE_BIBLE.md` | 10 Commandments, age gating, qualityRank, i18n, feedback, reflection, pre-ship checklist |
| **P0** | `.github/TEST_BIBLE.md` | 6 mandatory test files, 8 thumb rules, compliance-first priority |
| **P0** | `doc/PEDAGOGY_REFERENCE.md` | Non-negotiable pedagogy rules |
| **P0** | `doc/AGE_COGNITIVE_PROFILES.md` | Per-band cognitive limits, TTS rules |
| **P1** | `doc/ARCHITECT.md` | Engineering bible — tech stack, data models, architecture patterns |
| **P1** | `doc/THINKING_OS_BLUEPRINT_V1.md` | 4-pillar blueprint (CREATIVITY + EXEC), scoring, mode integration |
| **P1** | `doc/THINKING_OS_CONTENT_ROADMAP.md` | Single content authoring tracker for all 4 pillars |
| **P2** | `doc/UNIFIED_SESSION_ARCHITECTURE.md` | Session engine, adaptive engine, event flow |
| **P2** | `doc/QUESTION_SET_ARCHITECTURE.md` | 5-sets-per-sub-skill system, continuity, non-repetition |

> Full doc index: `doc/INDEX.md`. Archive: `doc/archive/` — never reference in active work.

---

## 🎮 MODULE MAP

| Module | Pillar | Path | Status |
|--------|--------|------|--------|
| Think-Feel | EQ | `apps/web/src/components/game/think-feel` | ✅ |
| Logic Detectives | LOGIC | `apps/web/src/components/game/logic-detectives` | ✅ |
| LanguageBee | LOGIC+LIFE | `apps/web/src/components/game/languagebee` | ✅ |
| Clock Master | LOGIC+LIFE | `apps/web/src/components/game/clock-master` | ✅ Reference |
| Creative Lab 💡 | CREATIVITY | `apps/web/src/components/game/creative-lab` | 🆕 Scaffold |
| Focus Arena 🎯 | EXEC | `apps/web/src/components/game/focus-arena` | 🆕 Scaffold |
| Quest Builder 🗺️ | Hybrid | `apps/web/src/components/game/quest-builder` | 🆕 Scaffold |

Module docs: `doc/modules/<MODULE_NAME>_MODULE.md`

---

## 🚫 NEVER RULES (non-negotiable)

- NEVER `isCorrect: boolean` → use `qualityRank: 0|1|2|3`
- NEVER "Wrong"/"Incorrect"/"Game Over" in feedback
- NEVER show points/scores/XP/badges/leaderboards to child
- NEVER text input for ages <8; NEVER >3 choices for 3-5; NEVER >4 for 5-7
- NEVER `lang === 'hi' ? '...' : '...'` → use `tUI('key', lang)` / `tField(field, lang)`
- NEVER plain `string` for user-facing content → use `LocalizedString` (en + hi + es required)
- NEVER put module data in `apps/web/src/data/` → data lives in `<module>/data/`
- NEVER store module-owned translations in `apps/web/src/locales/` → keep them in `<module>/i18n/`
- NEVER add country/region locales by duplicating full trees first → add base language to the registry, then add regional overrides only if needed
- NEVER invent ad-hoc locale lists in components/services → import the central language registry
- NEVER scatter repeated domain strings like auth roles / FTUE personas / storage keys across files → define shared enum-backed constants first
- NEVER import concrete infra in domain code → use ports via DI
- NEVER hard-code skill IDs → import from `@pequemente/config/skills`
- NEVER invent skills outside `doc/skill-taxonomy.master.json`

---

## 📦 IMPORT RULES

```
packages/ → depends on → NOTHING external
apps/     → depends on → packages/
packages/ → NEVER imports from → apps/
```

| Need | Import from |
|------|-------------|
| Skill IDs | `@pequemente/config/skills` |
| Ports (IAuthPort, ITTSPort, ICreativityEvaluator) | `@pequemente/shared/ports/` |
| LocalizedString / tField | `@pequemente/shared/types/localizedString` |
| App language type (`SupportedLanguage`) | `@/contexts/i18n` |
| App language registry / locale fallback | `@/i18n/languageRegistry` |
| Session/Adaptive Engine | `@pequemente/pedagogy` |
| Age band helpers (getAgeBandForAge, buildModuleGating) | `@pequemente/pedagogy` |
| Module question data | `@/components/game/<module>/data` |
| Module-owned translations | `@/components/game/<module>/i18n` |
| DI container | `@pequemente/shared/di/ServiceContainer` |
| Config / feature flags | `@pequemente/config` |

### i18n Future Handling

1. **App-level only** in `apps/web/src/locales/`: shared shell text, auth text, common/admin chrome.
2. **Module-level only** in `apps/web/src/components/game/<module>/i18n/`: question packs, module feedback, module-only static labels.
3. Supported base languages today: `en | es | fr | ar | hi | de`.
4. Future country variants must resolve through the registry fallback chain, e.g. `fr-CA -> fr -> en`.
5. Import `SupportedLanguage` from `@/contexts/i18n`, not from `LanguageContext`; the context owns runtime state, not the canonical type.
6. When adding a new language, update in this order:
   - central registry
   - app-shell translations (if needed)
   - each affected module's `i18n/`
   - module tests + module docs

---

## 🗂️ CONTENT GOLDEN RULE

**2 questions × per (competency × Bloom level) × per eligible age band.**
Preserved at the set level: **6 sets × per sub-skill × per eligible age band.**
Coverage verified by `content.compliance.test.ts`. Gap = compliance failure = DO NOT SHIP.

> Every question declares **`subSkill` + `competencyId` + `bloomLevel` + `ageBand`**.
> Full rules: `doc/BLOOM_TAXONOMY_LAYER.md`.

**Taxonomy (v1.3 — April 2026):**

| Pillar | Sub-skills | Active module |
|--------|-----------|---------------|
| EQ | 10 (EQ_EMOTION_AWARENESS … EQ_RESILIENCE) | Think-Feel |
| LOGIC | 18 (LOGIC_SORTING … LOGIC_ARGUMENTATION) | Logic Detectives |
| CREATIVITY | 6 (CREATE_DIVERGENT … CREATE_AESTHETIC) | Creative Lab |
| EXEC | 8 (EXEC_INITIATION … EXEC_PRESENTATION) | Focus Arena |
| FIN/LIFE/TECH/CIVIC | 8 each | Premium (future) |

**Bloom × Age gates (cumulative):**

| Age | Allowed Bloom Levels |
|-----|---------------------|
| 3-5 | REMEMBER, UNDERSTAND |
| 5-7 | + APPLY |
| 8-10 | + ANALYZE |
| 11-13 | + EVALUATE |
| 14-17 | + CREATE |

---

## 🧪 TESTING CONTRACT

Every module ships 6 test files (see TEST_BIBLE for details):
`engine.test.ts` · `ageBand.test.ts` · `stateTransitions.integration.test.ts` · `content.compliance.test.ts` · `pedagogyRules.compliance.test.ts` · `questionSetContinuity.integration.test.ts`

**Priority:** P0 compliance → P0 age safety → P1 logic → P2 integration.
Failing compliance = module does NOT ship.

---

## 🤖 MODEL POLICY

**Default:** Standard models (GPT-5 mini > GPT-4.1 > GPT-4o). Code-first, minimal explanation.
**Premium:** Only when user explicitly requests or task is algorithm design / cross-system architecture review.
**Never** auto-switch to premium silently. Stop once task is complete.

---

## 📝 DOC UPDATE RULE

Any architecture/pedagogy/data-model change → update the matching `doc/modules/<MODULE>_MODULE.md`.
If module doc doesn't exist → create one from Clock Master template.
Never ship code that contradicts the module doc. Fix both in the same PR.
