# 09 — Game Engineering

## Purpose

Game engineering turns cognitive objectives into safe, age-appropriate interactive systems. Games are delivery vehicles for thinking patterns, not isolated entertainment surfaces.

## Ownership Boundaries

**Owns:** game module contracts, engine/UI separation, feedback patterns, module state machines, non-repetition integration, TTS trigger compliance, module test contracts.

**Does not own:** global identity policy, database implementation, AI provider configuration, tenant billing.

## Module Contract

Every game module must provide:

- module metadata,
- supported age bands,
- skill/sub-skill mappings from canonical taxonomy,
- data under the module `data/` folder,
- i18n under the module `i18n/` folder,
- pure engine functions,
- session/set continuity tests,
- content compliance tests,
- pedagogy rules tests.

## Engine Rules

- Engines are pure functions: no React, no DOM, no storage, no network.
- UI calls engines through typed state transitions.
- Quality uses `qualityRank`, not `isCorrect`.
- Failure is consequence feedback, not judgment.
- Question choice limits obey age-band rules.

## Game Feedback Rules

Child-facing feedback must:

- explain what happened,
- avoid shame/evaluation labels,
- use identity-supporting language,
- trigger TTS where age requires,
- avoid points/XP/badges/leaderboards.

## Required Test Files per Module

- `engine.test.ts`
- `ageBand.test.ts`
- `stateTransitions.integration.test.ts`
- `content.compliance.test.ts`
- `pedagogyRules.compliance.test.ts`
- `questionSetContinuity.integration.test.ts`

## Anti-Patterns

- Multiple-choice quiz disguised as a game.
- Game-specific hardcoded skill IDs.
- Shared global data folder for module questions.
- React component owning game rules.
- Win/loss screens that shame or rank the child.

## Governance Rules

- New game modules require module docs in `doc/modules/`.
- Module launch requires all six required test files.
- Content gaps are release blockers.
- Reference implementation patterns should follow Clock Master unless a new ADR supersedes it.

