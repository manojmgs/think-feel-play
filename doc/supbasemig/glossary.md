# Glossary
**Thinking OS — PequeMente**
Reference for all terms used across docs and AI prompts.

---

## Core Concepts

| Term | Definition |
|---|---|
| **Age Band** | One of five developmental groups: `3-5`, `5-7`, `8-10`, `11-13`, `14-17`. Determines Bloom gating, TTS behaviour, session length, UI complexity. |
| **Bloom Level** | Cognitive depth of a question. In order: `REMEMBER → UNDERSTAND → APPLY → ANALYZE → EVALUATE → CREATE`. Gated by age band. |
| **Competency** | A specific muscle within a sub-skill. e.g. `EQ_EMPATHY.EMOTION_RECOGNITION`. Declared in `skill-taxonomy.master.json`. |
| **Context** | Where an answer was given: `free_play`, `class`, `assigned_homework`. Written to every `session_answer` row. |
| **Demo Session** | A pre-auth local session stored in localStorage. No Supabase writes. 7-day TTL. Three types: `DemoKid`, `DemoParent`, `DemoTeacher`. |
| **Emotional Proximity** | How close the scenario is to the child: `stranger → friend → family → self`. Advances with mastery. |
| **Helpfulness Score** | 1–5 rating of how helpful a child's answer choice was. 1–2 triggers Reflection Gate. 4–5 counts toward mastery. Never shown to child. |
| **Mastery** | State of a child's skill competency: `struggling → learning → proficient → mastered`. Derived from `session_answers`, all contexts. |
| **Regulation Score** | 1–5 current regulation state of the child. Below 3 = serve stranger proximity only. Checked before every EQ question. |
| **Session Arc** | The mandatory structure: `ARRIVE → REGULATE → CONNECT → CHALLENGE → REFLECT`. Q1 always mindfulness. |
| **Sub-skill** | A specific EQ or Logic topic. e.g. `EQ_EMPATHY`, `LOGIC_DEDUCTIVE`. Declared in `packages/config/src/skills/ids.ts`. |
| **ZPD** | Zone of Proximal Development. Target accuracy: 70%. Above 85% = increase challenge. Below 55% = decrease. |

---

## Role Terms

| Term | Definition |
|---|---|
| **Child** | A sub-profile. Never has standalone Firebase/Supabase auth. Always owned by a Parent or Teacher workspace. |
| **DemoKid** | Local-only demo role. Plays 3 real questions. No auth. Converts to Child under a Parent account. |
| **DemoParent** | Local-only demo role. Sees synthetic dashboard + real DemoKid data if run. Converts to Parent. |
| **DemoTeacher** | Local-only demo role. Sees synthetic class heatmap. Converts to Teacher. |
| **Educator+** | Bundle plan for teachers who also have own children. €70/year. `roles: ['teacher', 'parent']`. |
| **OrgAdmin** | Manages multiple schools under one organisation. Cannot see other orgs. Cannot impersonate. |
| **SchoolAdmin** | Manages teachers and classes within one school. Can enable staff parent benefit. |
| **SystemAdmin** | Co-founders and trusted team only. MFA required. Every action audit-logged. Can impersonate. |
| **Workspace** | The container for an independent teacher's classes. Created automatically during teacher FTUE. Labelled "Your workspace" in UI — never "school". |

---

## Pricing Terms

| Term | Definition |
|---|---|
| **Parent add-on** | +€10/year for a teacher to add parent features for up to 3 own children. |
| **Pilot programme** | Free school access for 12 weeks for schools with 5+ teachers. No credit card. Converts to School Plan after. |
| **School plan** | €5/student/year (minimum €250). Covers all teachers in school at Premium Teacher level. |
| **Staff parent benefit** | Optional school add-on: +€10/teacher/year. School covers parent features for teachers' own children. |

---

## Technical Terms

| Term | Definition |
|---|---|
| **originalRole** | Immutable field on `DemoSessionMetadata`. Set once at demo creation. Never overwritten. Used for routing decisions. Fixes the P0 bug. |
| **currentView** | Mutable field on `DemoSessionMetadata`. Tracks which dashboard the demo user is viewing. Safe to overwrite. Never used for routing. |
| **RLS** | Row Level Security. Supabase/PostgreSQL feature. Enforces data scoping at DB level. Cannot be bypassed by developer forgetting a WHERE clause. |
| **service_role** | Supabase key that bypasses RLS. SERVER-SIDE ONLY. Never in browser code. Used by adaptive engine and admin functions. |
| **SyncQueue** | Offline write queue. Holds Supabase writes when offline. Flushes on reconnect (`window.addEventListener('online', ...)`). |
| **share_full_history** | Boolean on `class_memberships`. Default FALSE. When TRUE, teacher sees child's free_play sessions. Set by parent at class join time. |

---

## Insight Patterns (Demo Step 5 — Rule-Based)

Named thinking patterns generated from 3 demo answers.
Used in DemoKid Step 5 conversion moment.

| Answer Pattern | Pattern Name | Insight Sentence |
|---|---|---|
| High helpfulness on sharing + kindness + fairness | The Connector 🔗 | "You thought about others before yourself — that's a rare kind of generosity." |
| High helpfulness on listening + perspective-taking | The Observer 👁 | "You paid close attention to how others were feeling before deciding." |
| High helpfulness on boundaries + self-talk | The Steady One 🏔 | "You knew what felt right for you and stayed with it." |
| High helpfulness on repair + apology | The Fixer 🔧 | "When things went wrong, you looked for ways to make them better." |
| Mixed high/low across topics | The Explorer 🧭 | "You're still discovering your thinking style — that's exactly where good thinkers start." |

---

## Dashboard Language Rules

| Situation | What Parent Sees | What Teacher Sees |
|---|---|---|
| Age band promotion | "Alex has grown into a new thinking level 🎉" | "Alex is ready for more complex challenges" |
| Age band demotion | "Alex is exploring a new angle on [skill]" | "Alex may benefit from support with [skill]" |
| High helpfulness (4-5) | "[Skill] is growing" | "[Skill] — proficiency increasing" |
| Low helpfulness (1-2) | "Alex tried a new approach" | "Alex may need support here" |
| Reflection Gate fired | Not shown directly | "Alex revisited this question" |
| No sessions in 7 days | Gentle nudge CTA shown | Flagged as inactive |
