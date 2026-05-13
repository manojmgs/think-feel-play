# 16 — Accessibility and Localization

## Purpose

Accessibility and localization are platform architecture, not polish. PequeMente serves children across languages, abilities, devices, reading levels, and cultural contexts. The system must adapt safely without duplicating content irresponsibly.

## Ownership Boundaries

**Owns:** WCAG rules, TTS behavior, language registry, RTL strategy, locale fallback, accessible interaction standards, translation completeness, reduced-motion policy.

**Does not own:** pedagogy sequencing, backend storage, AI provider selection.

## Language Registry Rules

Supported base languages are centrally registered. Future country variants resolve through fallback chains:

```text
fr-CA -> fr -> en
es-MX -> es -> en
ar-AE -> ar -> en
```

Do not create ad-hoc locale arrays in components or services.

## TTS-First Requirements

| Age Band | TTS Behavior |
|----------|--------------|
| 3-5 | Auto-play on screen load; gameplay waits for audio |
| 5-7 | Auto-play after visual pause; gameplay waits for audio |
| 8+ | Text-first; tap-to-hear optional |

TTS reads localized, approved strings only. It does not read raw child input or unfiltered AI output.

## Accessibility Rules

- WCAG 2.1 AA minimum.
- Touch targets meet age-band requirements.
- Reduced motion is supported.
- Color is never the only signal.
- Focus states are visible.
- RTL layouts are supported for Arabic.
- Screen-reader labels are localized.

## Anti-Patterns

- `lang === 'hi' ? ...` in component code.
- Full duplicate regional locale trees before base fallback.
- Missing TTS for ages 3-7.
- Text-heavy UI for pre-readers.
- Animations without reduced-motion alternatives.

## Governance Rules

- New languages update registry first.
- Module translations stay with module content.
- App shell translations stay app-level.
- Accessibility regressions block release.
- New child-facing text requires localization and TTS review.

