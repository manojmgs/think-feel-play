# 03 — Frontend Engineering

## Purpose

Frontend architecture protects the child experience from accidental complexity. React components render state; they do not own pedagogy, identity, compliance, analytics, or storage policy.

## Ownership Boundaries

**Owns:** rendering, interaction orchestration, accessibility states, age-adaptive presentation, TTS trigger surfaces, route-level composition, module shell integration.

**Does not own:** adaptive decisions, content validation, direct persistence policy, permission decisions, AI authority, analytics interpretation.

## Thin UI Philosophy

A component may:

- render localized content,
- call hooks/services through ports,
- handle UI state,
- expose accessible interactions,
- trigger TTS according to age rules.

A component may not:

- decide learning progression,
- directly call `localStorage` for domain persistence,
- compare raw roles or personas scattered inline,
- evaluate AI output safety,
- calculate mastery or cognitive profile updates.

## Architectural Rules

1. No business logic in JSX.
2. Components should stay under 150 lines unless they are pure layout shells.
3. Complex hooks must delegate persistence and transformation to services/helpers.
4. Age-adaptive rendering must use central age-band helpers.
5. Module UI strings live in module `i18n/`; app shell strings live in app locales.
6. Direct browser APIs require adapters where domain state is involved.
7. Animation must support reduced motion and age-specific pacing.

## Accessibility-First Rendering

Every interactive child-facing element must define:

- visible focus,
- keyboard affordance where age-appropriate,
- screen-reader label,
- disabled/loading state,
- touch target size by age band,
- reduced-motion behavior,
- non-color-only feedback.

## Age-Adaptive Rendering

| Age Band | Rendering Constraint |
|----------|----------------------|
| 3-5 | Maximum 3 choices, no text input, large visuals, mandatory TTS |
| 5-7 | Maximum 4 choices, concrete visuals, TTS after visual pause |
| 8-10 | Text visible, TTS on demand, strategy choices can appear |
| 11-13 | Self-analysis permitted, no public comparison |
| 14-17 | Meta-cognition and portfolio views permitted |

## Anti-Patterns

- `lang === 'hi' ? ... : ...` in components.
- `role === 'parent'` raw comparisons in UI.
- Direct `localStorage` inside components.
- Feedback strings such as “wrong”, “incorrect”, “game over”.
- AI-generated text rendered without safety-filter metadata.

## Governance Rules

- New shared components require accessibility review.
- Child-facing screens require age-band review.
- New animation patterns require reduced-motion behavior.
- Localization changes must pass module and app-level ownership boundaries.

## Auth Context Reference (May 2026 — Supabase only)
| What you need | Get it from |
|---------------|-------------|
| App user profile | `useAuth().user` (`UserProfile`) |
| Supabase User object | `useAuth().supabaseUser` (`User | null`) |
| JWT / access token | `useAuth().session?.access_token` |
| Is logged in | `useAuth().isAuthenticated` |
| Sign out | `useAuth().logout()` |
> **`firebaseUser` is removed (May 2026).** All auth is now via Supabase. Use `supabaseUser` for the Supabase User object or `user` for the app-level `UserProfile`.
> See `doc/FRONTEND_BACKEND_COMMUNICATION.md` for the complete auth flow.
