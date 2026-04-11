# 🔧 Modular Codebase Refactoring Plan

**Version:** 1.0  
**Date:** April 9, 2026  
**Status:** ✅ Complete — All 10 phases done. Cleanup tasks tracked in `doc/PHASE9_CLEANUP_CHECKLIST.md`.  
**Reference:** `doc/ARCHITECT.md` v3.0  

---

## TL;DR

Reorganize every game/module to follow the **Hora Española** self-contained pattern.
Extract a shared **Platform Kernel** (`_platform/`) governed by interfaces only.
Introduce a typed **Module Registry** for plug-and-play capability.

### Design Principles Enforced

| Principle | How Applied |
|-----------|-------------|
| **SRP** | Each subfolder (`engine/`, `state/`, `ui/`) does one job |
| **OCP** | Platform Kernel exposes interfaces; modules extend without modifying kernel |
| **LSP** | All ports are interface-only; any adapter is substitutable |
| **ISP** | Small, focused port interfaces (4–6 lines each) |
| **DIP** | Modules depend on port interfaces, never on concrete infra |
| **Strategy** | `IQuestionEngine`, `IEvaluator`, `IReflectionGate` — each module plugs its own |
| **Template Method** | Module lifecycle defined by `IGameModule`; modules override hooks |
| **Factory** | `ModuleRegistry.create(moduleId)` returns lazy-loaded component |
| **Observer** | Analytics/session events via `IEventBus` port |
| **State** | Reflection gate + learning cycle are explicit state machines |
| **Adapter** | `BrowserLocalStorageAdapter` etc. behind `IStoragePort` |
| **DRY** | Shared interfaces prevent signature duplication |
| **Cyclomatic ≤ 10** | ESLint `complexity` rule |
| **Cognitive ≤ 15** | `sonarjs/cognitive-complexity` rule |

---

## Migration Order

| Phase | Module | Est. | Risk | Status |
|-------|--------|------|------|--------|
| 0 | `_platform/` kernel | 2–3d | Med | ✅ Done |
| 1 | `tower-hanoi` (pilot) | 1–2d | Low–Med | ✅ Done |
| 2 | `santa-delivery` | 0.5d | Low | ✅ Done |
| 3 | `clock-quest` | 0.5d | Low | ✅ Done |
| 4 | `lego` | 0.5d | Low | ✅ Done |
| 5 | `languagebee` | 1–2d | Med | ✅ Done |
| 6 | `think-feel` | 2–3d | High | ✅ Done |
| 7 | `sudoku` + `yoga` | 0.5d | Low | ✅ Done |
| 8 | `hora-espanola` alignment | 0.5d | Low | ✅ Done (already modular) |
| 9 | Cleanup + final wiring | 1d | Med | ✅ Wiring done (cleanup in separate PRs) |

---

## Execution Rules

1. **One module per PR.** Never refactor two modules in the same PR.
2. **Shim-then-delete.** Leave re-export shim at old path; delete after all consumers updated (max 1 sprint).
3. **Tests must pass at every commit.**
4. **No new features during refactoring PR.** Pure structural moves only.
5. **Backend stays flat.** `apps/api/` untouched.
6. **Complexity gates.** No PR merges if cyclomatic > 10 or cognitive > 15.

---

## Checklist Template (Copy Per Phase)

```markdown
### Phase N — [Module Name]

- [ ] Create `types/core.ts`
- [ ] Create `engine/` — move all pure logic
- [ ] Create `state/` — store hook + persistence
- [ ] Create `ui/` — screens/ + components/
- [ ] Create `i18n/` (if applicable)
- [ ] Create `__tests__/`
- [ ] Create `manifest.ts` — register with ModuleRegistry
- [ ] Create `index.ts` — barrel export
- [ ] Create `README.md`
- [ ] Leave shim re-exports at old paths
- [ ] Update all consumers
- [ ] `npm run build` passes
- [ ] `npm run test` passes
- [ ] No cyclomatic > 10, no cognitive > 15
- [ ] PR review + merge
```

---

## `packages/shared` Policy

Only **interfaces and type aliases**. Zero concrete implementations. Zero runtime code.

| File | Decision |
|------|----------|
| `hanoi.ts` | Keep interface. Module adds engine. |
| `languagebee.ts` | Keep interfaces. |
| `consequence.ts` | Keep. Cross-module contract. |
| `scenarioQuestions.ts` | Keep. Cross-module contract. |
| `skills.ts` — runtime functions | **Move to `_platform/types/`**. Only interfaces stay. |
| `skillType.ts` | Keep. Pure types. |

