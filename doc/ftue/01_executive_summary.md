# Executive Summary
**Thinking OS — PequeMente**
**Version:** 1.0 | **Date:** May 2026 | **Status:** Active — Binding for All Development

---

## What We Are Building

The world's first **Thinking Operating System** — a platform that makes cognitive development **visible, measurable, and magical** for children ages 3–17.

Not a quiz app. Not a grading system. A **safe exploratory space** where children develop genuine emotional intelligence through structured variety, adaptive sequencing, and shame-free reflection.

---

## The Golden Rule

> A child should never feel assessed. They should feel like they are playing with ideas.

---

## Who We Serve

| Stakeholder | Primary Value | Success Looks Like |
|---|---|---|
| **Children (3–17)** | Fun thinking game that knows them personally | "This game knows ME" |
| **Parents** | Visibility into how their child thinks | "I can finally SEE how my child thinks" |
| **Teachers** | Class-level cognitive insights, IEP evidence | "I could show this to a headteacher" |
| **Schools** | 21st-century skills measurement, compliance | Renewal after year 1 |
| **Organisations** | Cross-school analytics, ROI for leadership | Enterprise contract renewal |

---

## Key Decisions Locked

| Decision | Outcome |
|---|---|
| Child Firebase Auth | Sub-profile only. Always owned by Parent or Teacher. No standalone login under 13. |
| Teacher + Parent same account | Role array — one account, two modes (Teacher mode / Parent mode). |
| Free vs Premium | `subscriptionStatus` flag only — not a role. Roles stay behavioural. |
| Admin = SystemAdmin | Merged. One internal role for co-founders and trusted team. MFA required. |
| CollegeAdmin renamed | `OrgAdmin` — generic, future-proof for districts, tutoring chains, universities. |
| Independent teacher pricing | €60/year. Parent add-on (own children): +€10/year. Max 3 children. |
| School teacher — parent access | School can opt in at +€10/teacher/year on school invoice. Otherwise €20/year personal. |
| School → Org threshold | 5+ teachers OR 100+ students triggers Org conversation (sales-led). |
| DemoParent data | Layer 1: real DemoKid answers. Layer 2: synthetic 2-week scaffold. Layer 3: locked premium preview. |
| Anonymous role | **Removed.** Replaced by `DemoKid` / `DemoParent` / `DemoTeacher` — each a separate localStorage session. |

---

## Product Principles (Non-Negotiable)

1. **Regulate before you relate** — every session starts with a mindfulness anchor
2. **No shame, enable failure** — failure is information, not judgment
3. **Offline-first** — every feature works without internet
4. **Privacy by design** — minimal data, layered consent, GDPR from day one
5. **One truth per fact** — role is one source of truth; subscriptionStatus is another. Never duplicate.

---

## Success Metrics (Tracked from Day 1)

| Metric | Target |
|---|---|
| Demo → Real conversion (within 7 days) | > 15% |
| Time-to-first-session (Parent FTUE) | < 10 minutes |
| Time-to-heatmap (Teacher FTUE) | < 3 minutes |
| Free → Premium upgrade (within 30 days) | > 8% |
| School year-1 renewal rate | > 70% |
| Demo 7-day conversion before expiry | Baseline in Sprint 9 |
