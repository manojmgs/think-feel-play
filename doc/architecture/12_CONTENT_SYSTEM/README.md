# 12 — Content System

## Purpose

The content system governs how learning material is authored, validated, localized, versioned, delivered, and retired. Content is executable pedagogy; therefore content quality is platform quality.

## Ownership Boundaries

**Owns:** canonical question definitions, question set architecture, content validation, localization ownership, content source trust levels, publication gates, content gap reporting.

**Does not own:** UI rendering, adaptive strategy implementation, tenant pricing, provider-specific AI calls.

## Content Sources

| Source | Allowed With |
|--------|--------------|
| Static authored content | schema validation + compliance tests |
| Teacher-created content | moderation + tenant policy + schema validation |
| AI-generated content | prompt governance + schema validation + human/policy review before child use |

## Golden Rule

At the set level, every eligible sub-skill/age-band combination must preserve sufficient question coverage for continuity, non-repetition, Bloom progression, and spaced exposure.

Every question declares:

- `subSkill`,
- `competencyId`,
- `bloomLevel`,
- `ageBand`,
- localized content,
- `qualityRank` choices,
- source/version metadata.

## Localization Ownership

- App shell strings: `apps/web/src/locales/` and `apps/web/src/i18n/`.
- Module content strings: `apps/web/src/components/game/<module>/i18n/`.
- Module question data: `apps/web/src/components/game/<module>/data/`.
- Language fallback lives in the central registry, not ad-hoc component conditionals.

## Question Set Architecture

Question sets provide:

- session continuity,
- non-repetition,
- scaffolded progression,
- breadth before depth,
- emotional safety through resume behavior.

Each set has exactly defined question IDs, theme, cognitive objective, age band, and sub-skill.

## Anti-Patterns

- Putting module data in `apps/web/src/data/`.
- Duplicating locale trees for region variants before adding base-language fallback.
- AI-generated content shipped directly to children.
- Questions missing Bloom/competency metadata.
- Reusing identical scenario text inside a set.

## Governance Rules

- Content schema violations block release.
- Coverage gaps block module shipment.
- New skills must come from canonical taxonomy.
- Translation completeness is tested at module level.
- Content model changes require an ADR when persisted/API shape changes.

