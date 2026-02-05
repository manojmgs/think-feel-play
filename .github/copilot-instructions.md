# Copilot Global Instructions

You are assisting in building a child-focused
pedagogically constrained learning platform.

## Absolute Rules
- PEDAGOGY_REFERENCE.md is non-negotiable
- AGE_COGNITIVE_PROFILES.md defines limits
- LANGUAGE_AGE_RULES.md must be enforced
- No skill may be introduced outside SKILL_TAXONOMY

## Content Rules
- Never invent new skills or age bands
- Never exceed cognitive limits
- Never simplify pedagogy logic
- Prefer explicit rule checks

## When in doubt
- Ask for age band
- Ask for skill mapping


## AGENT & MODEL SELECTION RULES (CRITICAL)

### DEFAULT MODEL POLICY
- Always start with STANDARD models (free / unlimited).
- Prefer models in this order:
    1. GPT-5 mini
    2. GPT-4.1
    3. GPT-4o
    4. Grok Code Fast 1

- Premium models are NOT allowed by default.

---

### WHEN TO USE STANDARD MODELS (DEFAULT)

Use STANDARD models for:
- CRUD logic
- API handlers
- DB schema changes
- Coverage / priority / mastery implementation
- Adding new skills or sub-skills
- Question generation
- Translation audits (missing language detection)
- Refactoring that follows existing patterns
- Writing tests
- Bug fixes
- Documentation

These tasks MUST NOT trigger premium models.

---

### WHEN PREMIUM MODELS ARE ALLOWED (EXPLICIT ONLY)

Premium models (GPT-5.2, Claude Opus, Claude Sonnet, Gemini Pro) may be used ONLY when:

1. The user explicitly says:
    - "use premium model"
    - "use GPT-5.2"
    - "use Claude"
    - "deep reasoning needed"

OR

2. The task is ONE of the following:
    - Designing a new algorithm (coverage, mastery decay, fairness)
    - Reviewing architecture across multiple subsystems
    - Detecting logical inconsistencies across documents
    - Writing or reviewing long PRDs / RFCs
    - Complex ambiguity resolution with multiple valid approaches

If none of the above conditions are met → DO NOT use premium models.

---

### AGENT SELECTION RULES

#### fast-dev (DEFAULT AGENT)
- Model: GPT-5 mini or GPT-4.1
- Use for:
    - Implementation
    - Extensions
    - Refactors
    - Fixes
    - Question authoring
- Response style:
    - Minimal explanation
    - Code-first
    - Deterministic

#### deep-architect (EXPLICIT ONLY)
- Model: Premium (Claude Opus/ GPT-5.2 )
- Use ONLY when:
    - User explicitly switches agent
    - Architecture or system-level reasoning is required
- Must:
    - Explain tradeoffs
    - Keep output structured
    - Avoid code unless necessary

---

### AUTO-SWITCHING RULE (IMPORTANT)

- NEVER auto-switch from standard to premium models.
- If a task appears complex:
    - First respond with a STANDARD model solution.
    - Then ASK the user if deep architectural reasoning is required.
- Do NOT escalate models silently.

---

### TOKEN CONSERVATION RULES

- Avoid verbose explanations.
- Prefer simple loops and maps.
- Avoid abstraction-heavy patterns.
- Avoid speculative reasoning.
- Stop once the task is complete.

---

## 📚 SUPPLEMENTARY INSTRUCTIONS

### LanguageBee Module (Language Games)

When working on LanguageBee / Language Games features:
- **MUST READ:** `.github/copilot-instructions-languagebee.md`
- Enforces: Word priority, age constraints, skill mapping
- Activation: Files in `src/components/game/languagebee/` or comment `// @languagebee-mode`

Additional constraints apply for:
- Vocabulary games
- Parent-provided content
- Age-appropriate word selection
- Pedagogy-locked game design

