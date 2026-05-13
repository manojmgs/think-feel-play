# Subscription & Pricing Model
**Status:** Locked v1.0

---

## Consumer Tiers (B2C)

| Feature | Free Parent | Premium Parent €25/yr | Family+ €40/yr | Free Teacher | Premium Teacher €60/yr |
|---|:---:|:---:|:---:|:---:|:---:|
| Child / student profiles | 1 child | Up to 3 | Up to 6 | 1 class / 10 students | Unlimited |
| Daily session time | 30 min/child | Unlimited | Unlimited | 30 min/student | Unlimited |
| History retained | 7 days | Unlimited | Unlimited | 7 days | Unlimited |
| Cloud sync | Read-only | ✅ Full | ✅ Full | Read-only | ✅ Full |
| Conversation starters | ❌ | ✅ | ✅ | — | — |
| AI insights | ❌ | ✅ opt-in | ✅ opt-in | ❌ | ✅ |
| Class heatmap | — | — | — | ❌ | ✅ |
| IEP evidence export | — | — | — | ❌ | ✅ |
| Parent add-on (own children) | — | — | — | — | +€10/yr |
| PDF progress reports | ❌ | ✅ | ✅ | ❌ | ✅ |
| Weekly family/class report email | ❌ | ❌ | ✅ | ❌ | ❌ |
| Priority support | ❌ | ❌ | ✅ | ❌ | ✅ |

> **Free tier cloud sync note:** Free accounts get read-only cloud backup — data is saved so it cannot be lost, but AI processing and sync-to-device are Premium only. This prevents rage churn while preserving the upgrade incentive.

---

## Educator+ Bundle

| Plan | Price | Includes |
|---|---|---|
| Teacher Premium | €60/year | All teacher features. No parent features. |
| Teacher Premium + Parent Add-on | **€70/year** | All teacher features + parent features for up to 3 own children. |

The €70 Educator+ bundle is the recommended plan for any independent teacher who has their own children. One account. One login. Two modes.

---

## Education Tiers (B2B)

| Plan | Who Pays | Price | Includes |
|---|---|---|---|
| School Plan | School (via invoice) | €5/student/year (minimum €250/year = 50 students) | All teachers get Premium Teacher access + SchoolAdmin dashboard + GDPR Data Processing Agreement |
| School — Staff Parent Benefit | School (optional add-on) | +€10/teacher/year on school invoice | Parent features for teachers' own children (up to 3 per teacher) |
| Org Plan | Organisation (negotiated) | Floor: €2,000/year | Multiple schools + Org dashboard + SSO integration + dedicated account manager + SLA + custom data residency |

---

## Teacher + Parent Pricing — All Scenarios

| Teacher Type | Has Own Children? | Parent Cost | Notes |
|---|---|---|---|
| Independent Premium (€60/yr) | No | Not offered | No parent features in plan |
| Independent Premium (€60/yr) | Yes | +€10/year | Educator+ bundle. Up to 3 own children. |
| School-employed (school pays) | No | Not offered proactively | Surface only if teacher explicitly requests |
| School-employed (school pays) | Yes — school opts in | €0 (school covers) | +€10/teacher added to school invoice |
| School-employed (school pays) | Yes — school opts out | €20/year personal | Teacher loyalty rate vs €25 standalone |

---

## School → Org Threshold

> **Rule:** 5+ teachers **OR** 100+ students = Org conversation triggered.

- **Below threshold:** Self-serve School Plan. No sales call needed.
- **Above threshold:** Sales-led call. Custom pricing. Minimum €2,000/year floor.
- This is a **manual handoff** — not automated. Internal alert fires to sales team when threshold is crossed.

---

## Free Tier Limits — Implementation Rules

```typescript
// Feature gates check subscriptionStatus, NEVER role
const SESSION_LIMIT_MINUTES = {
  free: 30,      // per child per day
  trial: 9999,   // unlimited during trial
  active: 9999,  // unlimited
  expired: 0,    // blocked until renewal
};

const CHILD_PROFILE_LIMIT = {
  free:       1,
  parent:     3,
  familyPlus: 6,
  teacher:    0,   // teachers use student slots, not child profiles
  educatorPlus: 3, // 3 own children via parent add-on
};
```

---

## Pricing Review Triggers

Review these prices after reaching the following milestones:

| Item | Review After |
|---|---|
| Teacher Premium (€60/yr) | 100 independent teacher sign-ups |
| School per-student (€5/yr) | First 5 school contracts signed |
| Org floor (€2,000/yr) | First 3 Org sales closed |
| Educator+ bundle (€70/yr) | 6 months — measure bundle take-rate vs separate purchase |
