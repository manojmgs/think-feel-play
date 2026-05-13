# 06 — AI and Adaptive Systems

## Purpose

This domain governs AI, predictive adaptivity, prompt safety, confidence scoring, and child-safe fallback behavior. Its central rule is binding:

> **AI is advisory, never authoritative.**

AI may assist explanation, summarization, teacher/parent insight drafting, and content generation behind validation. It may not decide permission, identity, consent, age eligibility, safety, mastery authority, or final child-facing feedback without deterministic gates.

## AI Hierarchy

```text
1. Legal / Compliance Policy
2. Child Safety Policy
3. Age + Pedagogy Gates
4. Deterministic Rule Engine
5. Content Schema + Localization Validators
6. AI Advisory Layer
7. Human/Parent/Teacher Review where required
```

Lower layers cannot override higher layers.

## Ownership Boundaries

**Owns:** AI provider routing, prompt templates, prompt versioning, confidence scoring, safety filtering, AI observability, AI kill switches, generated-content validation policy.

**Does not own:** child identity, primary pedagogy rules, raw content publication authority, direct UI rendering.

## Safety Boundaries

AI must not:

- interact freely with children as an open chat agent,
- generate unvalidated child-facing content,
- infer sensitive traits beyond product-approved cognitive signals,
- make placement decisions without deterministic review,
- produce medical/clinical labels,
- process unnecessary child PII,
- bypass parental consent.

## Child-Safe Filtering Pipeline

```text
Input Minimization
  -> Prompt Template Selection
  -> Prompt Injection Sanitization
  -> Provider Call
  -> Toxicity / Safety Filter
  -> Pedagogy Language Filter
  -> Localization Readiness Check
  -> Confidence Threshold
  -> Deterministic Fallback if Needed
  -> Audit Log with Retention Policy
```

## Confidence and Fallback Strategy

| Condition | Behavior |
|-----------|----------|
| confidence < configured threshold | discard AI output; use rule-engine text |
| safety filter fails | discard, log safety outcome, alert internal telemetry |
| provider timeout | silent deterministic fallback |
| prompt version unknown | block call |
| missing consent | no AI call |

## AI Observability

AI events must track:

- prompt type and version,
- provider and model family,
- confidence score,
- safety filter result,
- fallback reason,
- tenant/profile category without raw PII,
- whether output was displayed,
- retention expiry.

## Prompt Governance

- Prompts are versioned artifacts.
- Prompts cannot include raw child free-text unless explicitly approved and minimized.
- Prompt changes affecting child-facing output require safety and pedagogy review.
- Generated questions must pass content schema, Bloom, age, localization, and banned-language compliance before publication.

## Anti-Patterns

- “Let AI decide the next question.”
- Client-side AI SDKs exposing keys.
- Prompt strings embedded inside React components.
- AI-generated parent insight without confidence and fallback metadata.
- Keeping raw AI logs indefinitely.

## Governance Rules

- New AI use cases require an AI Safety ADR.
- AI features must have kill switches.
- AI outputs must be explainable to parents/institutions.
- Premium AI functionality must not degrade core deterministic learning for free users.

