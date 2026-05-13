# Permission Matrix
**Status:** Locked v1.0

> `✅` = full access | `❌` = blocked | `👁 syn` = read-only, synthetic data only | `—` = not applicable

---

## Full Matrix

| Capability | DemoKid | DemoParent | DemoTeacher | Child | Parent | Teacher | SchoolAdmin | OrgAdmin | SystemAdmin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Play game (demo — 3 questions) | ✅ | ❌ | ❌ | — | — | — | — | — | — |
| Play game (real session) | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| View own thinking profile | ❌ | ❌ | ❌ | ✅ | — | — | — | — | ✅ |
| View child dashboard | ❌ | 👁 syn | ❌ | ❌ | ✅ | — | — | — | ✅ |
| View class dashboard | ❌ | ❌ | 👁 syn | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| View school dashboard | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| View org dashboard | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Manage child profiles | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Manage class roster | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Manage teachers | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage schools | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Billing — family plan | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Billing — school / org | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| AI insights (opt-in) | ❌ | 👁 syn | 👁 syn | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| IEP evidence export | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Parent-facing progress reports | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Content management (question bank) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Feature flags per tenant | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Impersonate any user | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Delete tenants / orgs | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Access internal admin panel | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Convert to real account | ✅ | ✅ | ✅ | — | — | — | — | — | — |

---

## Key Boundaries

### OrgAdmin vs SystemAdmin

| Capability | OrgAdmin | SystemAdmin |
|---|:---:|:---:|
| See own org's schools | ✅ | ✅ |
| See other orgs' data | ❌ | ✅ |
| Impersonate users | ❌ | ✅ |
| Access internal admin panel | ❌ | ✅ |
| Manage platform content | ❌ | ✅ |
| Change pricing / plans | ❌ | ✅ |
| View error logs and platform analytics | ❌ | ✅ |
| Delete organisations | ❌ | ✅ |

### Child Profile Access

A `Child` profile can be owned by both a `Parent` and a `Teacher` simultaneously:
- Parent sees: thinking profile, conversation starters, session history
- Teacher sees: class-context performance, skill gaps, IEP evidence
- Neither can see the other's dashboard view of the same child (scoped by role)

### AI Features — Default State

| Role | AI Default | Who Can Change It |
|---|---|---|
| Child | ❌ Off | Parent must opt in |
| Parent | ❌ Off | Parent opts in in settings |
| Teacher | ✅ On | Teacher can disable |
| SchoolAdmin | ✅ On | SchoolAdmin can disable per class |
| OrgAdmin | ✅ On | OrgAdmin can disable per school |
| SystemAdmin | ✅ On | — |
| Demo (any) | 👁 syn only | Cannot enable real AI in demo |
