# Demo Experience Design
**Status:** Active Design | **Sprint:** 2

---

## Golden Rule

> The demo must be so magical that NOT signing up feels like a loss.
> Every demo session stores data locally first. Cloud sync happens only on explicit user action.

---

## Three Separate Demo Sessions

Each demo persona has its own localStorage namespace, its own expiry, and its own conversion path. They are **not merged**. This separation was a deliberate fix after the P0 routing bug (see `01_ftue/01_bug_root_cause.md`).

| Demo Type | localStorage Key | Data Stored | Expiry | Converts To |
|---|---|---|---|---|
| `DemoKid` | `demo:kid` | name, ageGroup, sessions[], bloomLevels, insightGenerated | 7 days | Child under Parent account |
| `DemoParent` | `demo:parent` | syntheticChildData, viewedFeatures, demoKidSessionLink | 7 days | Parent account (demo data migrated) |
| `DemoTeacher` | `demo:teacher` | syntheticClassData, heatmapViewed, iepHighlightSeen | 7 days | Teacher account |

---

## DemoKid — 7-Step Flow

### Step 1 — Personalise (zero auth, zero friction)
- Ask: first name + age band slider (visual: "I'm about this tall")
- Data written to `demo:kid` in localStorage **immediately** on input
- No email. No password. No account.
- If browser closes after this step → name and age band survive refresh

### Step 2 — Character Introduction
- Bear appears for ages 3–10. Human avatar for ages 11+.
- TTS fires automatically for ages 3–10 (mandatory per `ARCHITECT.md §20`)
- Character says: `"Hi [Name]! I'm Bear. Let's think together."`
- Child must tap to proceed

### Step 3 — Regulation Anchor *(mandatory — cannot be skipped)*
- Age-appropriate mindfulness moment (see `THINKING_OS_DESIGN_MASTER.md §4`)
- Ages 3–5: belly breathing animation — child taps along
- Ages 5–7: counting breath — child taps a number
- Ages 8+: box breathing — child follows a visual timer
- **No EQ question served until this step completes**
- Cite: `THINKING_OS_DESIGN_MASTER.md §5 — REGULATE BEFORE YOU RELATE`

### Step 4 — 3-Question Demo Session
- `SessionEngine.startSession()` called — the **real engine**, not a bypass
- Q1: mindfulness question (always first)
- Q2: EQ question at `emotionalProximity: 'stranger'`, lowest eligible Bloom level
- Q3: reflection moment (age-appropriate)
- Every answer written to `demo:kid` localStorage **immediately on selection**
- Reflection Gate fires if low-helpfulness answer given (child sees the full real experience)
- Bloom levels gated by age (cite: `BLOOM_TAXONOMY_LAYER.md §4`)

### Step 5 — Personalised Insight (rule-based, offline)
- Insight generated from actual choices — never generic
- Named thinking pattern (e.g., "You are a Connector 🔗")
- Insight mapping rules: see `ai-context/glossary.md#insight-patterns`
- Must be **specific to actual choices**: "You helped the stranger first — that's unusual at your age"
- Never: "Great job!" or "Well done!"

### Step 6 — The Conversion Moment
- Beautiful profile card renders (shareable, identity-building)
- CTA language: **"Save [Name]'s thinking history"** — NOT "Sign up"
- Two choices:
  - **A)** "Save [Name]'s progress forever →" → create real account
  - **B)** "Continue exploring (saved on this device)" → extends local demo
- Post-conversion: parent dashboard shows **pre-populated data** from demo sessions. Never empty.

### Step 7 — Progressive Re-engagement (if they choose local-only)
| Trigger | Prompt |
|---|---|
| After session 3 | "Did you know [Name] has discovered 3 thinking patterns?" |
| Day 6 | "[Name]'s thinking history expires in 24 hours. Save it now?" |
| Day 7 | "[Name]'s thinking history has expired. Start fresh or create an account." |

> **Anti-dark-pattern rule:** All prompts use honest storage language. No countdown timers. No "your data will be DELETED" fear language.

---

## DemoParent Dashboard — Three Layers

| Layer | Source | What Is Shown | Label Shown to User |
|---|---|---|---|
| **1 — Real** | DemoKid session (if run first) | Actual 3 answers from the demo session | "Alex just showed us this…" |
| **2 — Synthetic** | Pre-built fixture data | "After 2 weeks" complete dashboard: thinking pattern, 3 skill trends, 2 conversation starters, session history | "This is what you'll see after 2 weeks ✨" — clearly labelled |
| **3 — Locked** | Blurred premium preview | AI insights (blurred), PDF export (disabled), full history (faded past 7 days) | "Unlock with Premium" |

> **GDPR rule:** Synthetic data must be clearly labelled as a preview. Never present synthetic data as if it were real user data.

If DemoKid was not run before DemoParent:
- Layer 1 is absent
- A CTA appears: "Try the child experience first to see real data here →"

---

## DemoTeacher Dashboard
- Simulated class of 6–8 synthetic children mid-session
- Heatmap animates as if children are responding in real time
- One data point explicitly labelled "IEP evidence"
- "This is a preview" label always visible
- Time from demo start to heatmap visible: **target < 3 minutes**

---

## Demo Entry Points

| Entry Point | Triggered By | Route | Auth Required |
|---|---|---|---|
| DemoKid | "Try it first" on landing → age selector | `/ftue/demo/kid` | ❌ None |
| DemoParent | "See parent view" CTA on landing or end of DemoKid | `/ftue/demo/parent` | ❌ None |
| DemoTeacher | "I'm a teacher" on landing → "Try demo first" | `/ftue/demo/teacher` | ❌ None |

---

## Demo → Real Migration

When any demo user creates a real account:

1. `DemoMigrationService.migrate()` carries all demo session records to the real profile
2. `SyncQueue` enqueues session history migration (high priority)
3. Demo localStorage key marked as `syncedToCloud: true` (not deleted — shows "migration complete" screen)
4. Parent dashboard on first real login shows **demo data already present**
5. No empty state. No "no data yet."

```typescript
interface DemoMigrationService {
  hasMigratableDemo(): boolean;
  migrate(demoProfile: DemoProfile, realUserId: string): Promise<MigrationResult>;
  getPostMigrationDashboardState(result: MigrationResult): DashboardSeedData;
}
```
