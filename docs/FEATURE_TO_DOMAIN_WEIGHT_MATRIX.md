# Feature-to-Domain Weight Matrix

Saved: 2026-01-20

This file stores the agreed Feature-to-Domain weight matrix for different age groups. Use this as the authoritative reference when designing rule-engine weight presets or feature prioritization.

| Feature | Ages 3–5 (EQ 50 / Cog 25 / Beh 25) | Ages 6–10 (Cog 40 / EQ 35 / Beh 25) | Ages 11–14 (Cog 45 / EQ 30 / Beh 25) | Ages 15–17 (Cog 50 / EQ 25 / Beh 25) |
|---|---:|---:|---:|---:|
| Life Stories | Cog 20%, EQ 5% | Cog 30%, EQ 10% | Cog 35%, EQ 10% | Cog 40%, EQ 10% |
| Thinking Games | Cog 5%, Beh 5% | Cog 20%, Beh 10% | Cog 25%, Beh 10% | Cog 30%, Beh 10% |
| Expression Engine | EQ 25%, Beh 10% | EQ 20%, Beh 10% | EQ 15%, Beh 10% | EQ 10%, Beh 10% |
| Patience Module | EQ 10%, Beh 10% | EQ 10%, Beh 15% | EQ 10%, Beh 15% | EQ 5%, Beh 20% |
| Time Mastery | Cog 5%, Beh 5% | Cog 10%, Beh 10% | Cog 15%, Beh 10% | Cog 20%, Beh 10% |
| Multilingual & Voice | EQ 10%, Cog 5% | EQ 10%, Cog 10% | EQ 10%, Cog 15% | EQ 10%, Cog 20% |
| Teacher Content Co-Creation | EQ 5%, Cog 5% | EQ 5%, Cog 10% | EQ 5%, Cog 10% | EQ 5%, Cog 10% |
| Parent/Teacher Dashboard | Beh 5% | Beh 5% | Beh 5% | Beh 5% |
| Creative Lab (added) | EQ 5%, Cog 5% | EQ 10%, Cog 10% | EQ 10%, Cog 15% | EQ 10%, Cog 20% |
| Financial Literacy (added) | – | Cog 5%, Beh 5% | Cog 10%, Beh 10% | Cog 15%, Beh 10% |
| Digital Mastery (added) | – | Cog 5%, Beh 5% | Cog 10%, Beh 10% | Cog 15%, Beh 10% |
| Wellness Module (added) | Beh 10%, EQ 10% | Beh 10%, EQ 10% | Beh 10%, EQ 10% | Beh 10%, EQ 10% |
| Resilience Module (added) | EQ 10%, Beh 10% | EQ 10%, Beh 10% | EQ 15%, Beh 10% | EQ 15%, Beh 10% |
| Community & Values (added) | EQ 10%, Beh 5% | EQ 10%, Beh 10% | EQ 15%, Beh 10% | EQ 15%, Beh 10% |

---

Notes:
- Use this matrix when creating per-age weighting presets for the Rule Engine.
- Entries marked `–` indicate the feature is not applicable to that age group by default (can be enabled later).
- Percentages here are feature-level contributions to domain scoring; they should be normalized into the rule-engine weight configuration as needed.

Reference: saved as both human-readable markdown and machine-readable JSON at `src/data/featureDomainWeights.json`.
