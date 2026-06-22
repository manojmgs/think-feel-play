# Parent & Teacher Ecosystem Audit

## Part of: PequeMente Platform Intelligence Report  
**Date:** May 27, 2026

---

## 1. PARENT JOURNEY ANALYSIS

### Journey Map

```
ACQUISITION:
Demo Mode (7 days) → "Wow Moment" → Sign Up → FTUE → Active Parent

FTUE FLOW (Cloud-First):
1. GDPR layered consent (3 layers — progressive disclosure)
2. Supabase account creation
3. PIN setup (4-digit, bcrypt hashed, server-side)
4. Child profile creation (age, name → auto age-band)
5. First session guided walkthrough
6. Dashboard reveal ("This is what you'll see after each session")

RETENTION LOOP:
Session Complete → Push insight to parent → Conversation starter → Family reflection
```

### Value Propositions for Parents

| Value | Strength | Monetization Potential |
|-------|:--------:|:---------------------:|
| "Window into child's mind" | ★★★★★ | HIGH — premium insights |
| Developmental milestone tracking | ★★★★☆ | HIGH — long-term retention |
| Conversation starters (game→family) | ★★★★☆ | MEDIUM — engagement driver |
| No-screen-guilt (clinical grade) | ★★★★★ | HIGH — differentiation |
| Growth without comparison | ★★★★☆ | MEDIUM — trust builder |
| Teacher alignment visibility | ★★★☆☆ | MEDIUM — school partnerships |

### Parent Dashboard Assessment

**Design Quality: 9/10**

The 3-layer temporal layout (Today → This Week → Long-Term) is exceptional:
- **Today:** Last session summary with effort attribution and wow moments
- **This Week:** Per-module coverage bars with identity-safe language
- **Long-Term:** Quality trend lines labeled "thoughtfulness" (not "score")

**What's Exceptional:**
- Language discipline: "Thoughtful → Learning → Exploring" scale (never percentiles)
- Wow moments: Celebrate milestones without gamifying
- Conversation starters: Bridge game learning to family dialogue
- Growth narrative: AI-generated 2-sentence summary with deterministic fallback

**What's Missing:**
- Real-time notifications when child completes session (push/SMS)
- Intervention suggestions when concerning patterns detected
- Comparison to developmental norms (opt-in, carefully framed)
- Export/share capability for family members (grandparents, co-parents)
- Weekly email digest option

### Retention Risk Assessment

| Risk | Severity | Current Mitigation | Needed |
|------|----------|-------------------|--------|
| Parent doesn't check dashboard | HIGH | Conversation starters | Push notifications |
| Parent doesn't understand insights | MEDIUM | Human-readable language | Onboarding tour |
| Free tier too limited | HIGH | 30 min/day cap | Clear value demonstration |
| No "aha moment" before paywall | MEDIUM | Demo mode wow moment | More free trial depth |
| Parent loses trust (data privacy) | HIGH | GDPR compliance, transparency | Trust center page |

---

## 2. TEACHER JOURNEY ANALYSIS

### Journey Map

```
ACQUISITION:
School partnership OR independent signup → Role selection → FTUE → Active Teacher

FTUE FLOW:
1. Role path selection (school-affiliated vs independent)
2. School code join OR direct signup
3. Class creation (import students or manual)
4. Heatmap wow moment ("See all 30 students at once")
5. First assignment creation
6. Results review walkthrough

DAILY USE:
Login → Class heatmap → Identify struggling students → Create targeted assignments → Review results
```

### Value Propositions for Teachers

| Value | Strength | B2B Potential |
|-------|:--------:|:-------------:|
| 30-student cognitive heatmap | ★★★★★ | CRITICAL — key selling point |
| IEP evidence export | ★★★★★ | CRITICAL — saves hours of documentation |
| Targeted assignment system | ★★★★☆ | HIGH — differentiated instruction |
| Struggling student alerts | ★★★★☆ | HIGH — early intervention |
| Class-wide gap identification | ★★★★☆ | HIGH — curriculum planning |
| Growth trajectory per student | ★★★★☆ | MEDIUM — parent conferences |

### Teacher Dashboard Assessment

**Design Quality: 8/10**

**Core Components:**
1. Class heatmap (30 students × 6 pillars, color-coded mastery)
2. Student detail view (full profile, recent sessions, teacher notes)
3. Assignment system (individual/group, skill-targeted, due dates)
4. 6-type alert system (struggling, ready-for-more, inactive, outlier, class-wide gap, engagement red flag)
5. IEP evidence export (PDF/Excel with growth charts)
6. Class progress reports (distribution curves, skill gap analysis)

**What's Exceptional:**
- Alert system is actionable (not just informational)
- IEP evidence export is a genuine time-saver for special education
- Heatmap provides instant class overview (cognitive load reduction for teachers)
- Assignment tracking with per-student qualityRank detail

**What's Missing:**
- Lesson planning integration (link assignments to curriculum standards)
- Real-time classroom orchestration (during class session management)
- Parent communication channel (teacher→parent messaging)
- Substitute teacher handoff (class status summary for subs)
- Academic calendar integration (assignment scheduling aligned to school calendar)
- Professional development insights ("Your students struggle with X — here's a strategy")

---

## 3. PARENT-TEACHER ALIGNMENT

### Current Integration Points

```
SHARED:
├── Conversation starters (same suggestions to parent + teacher)
├── Growth data (teacher sees same non-comparative trajectory)
├── Wow moments (both personas see milestones)
└── Skill coverage (aligned vocabulary across dashboards)

SEPARATE:
├── Parent: emotional insight focus, family context
├── Teacher: academic coverage focus, class context
├── Parent: individual child view only
└── Teacher: class-wide + individual views
```

### Gap: No Cross-Persona Communication

**Current:** Parent and teacher see the SAME child data but cannot communicate through the platform.

**Needed:**
- Teacher→Parent: "Notice Maya is struggling with empathy — here's a home activity"
- Parent→Teacher: "Maya had a tough week at home — please be gentle today"
- Shared progress conference view (parent + teacher see same dashboard together)

---

## 4. MONETIZATION ANALYSIS

### Current Tier Structure

| Feature | Free | Premium | School |
|---------|:----:|:-------:|:------:|
| Session time | 30 min/day | Unlimited | Unlimited |
| Modules | EQ + LOGIC | All 4 pillars | All 4 + assignments |
| Reflection stages | NOTICE + STRATEGY | + TRANSFER | + TRANSFER |
| AI insights | Deterministic only | LLM-powered | LLM-powered |
| Dashboard depth | Today only | Full 3-layer | Full + class view |
| Languages | 2 | 6 | 6 + custom |
| Export | None | PDF | PDF + Excel + API |
| Profiles | 2 children | 10 children | Class-level |

### Revenue Model Assessment

**Strengths:**
- Clear value escalation (free→premium→school)
- Free tier provides genuine value (not crippled trial)
- School tier has institutional buying signals (IEP export, bulk management)
- Transfer stage as premium differentiator is smart (highest-value metacognitive step)

**Risks:**
- 30 min/day free may be too generous (child gets full benefit without paying)
- Premium-to-School upgrade path unclear for individual teachers
- No family plan (multiple children discount)
- No annual subscription incentive documented

**Pricing Recommendations:**
| Tier | Suggested Price | Rationale |
|------|:--------------:|-----------|
| Free | $0 | Acquisition + habit formation |
| Premium (Family) | $9.99/mo or $79.99/yr | 1-10 children, all features |
| School (per student) | $5-8/student/yr | Institutional value (IEP export alone justifies) |
| District | Custom | Volume + compliance + support |

---

## 5. WOW MOMENT ARCHITECTURE

### Per-Persona Wow Moments

| Persona | Trigger | Experience |
|---------|---------|------------|
| **Child** | First sub-skill mastery | Identity statement: "You ARE an emotion detective!" |
| **Child** | Quality leap (20%+ improvement) | Animated growth visualization |
| **Child** | Age-band promotion | New world/environment unlocked |
| **Parent** | First session complete | Insight card: "Today [name] showed empathy for a stranger" |
| **Parent** | Quality trend up | "This week, more thoughtful than ever" narrative |
| **Parent** | Conversation starter success | "You talked about today's challenge together!" |
| **Teacher** | First class heatmap load | "See all 30 students' cognitive profiles at once" |
| **Teacher** | IEP evidence export | "Done. Ready for the meeting." |
| **Teacher** | Class-wide improvement | "72% of your class improved in logic this month" |

### Assessment

**Commandment 9: "Create wow moments — child / parent / teacher each get one per session"**

**Current Implementation:**
- Child wow moments: ★★★★☆ (identity statements work well, but need more variety)
- Parent wow moments: ★★★★★ (insight cards are genuinely delightful)
- Teacher wow moments: ★★★☆☆ (heatmap is impressive, but day-to-day wow is weak)

---

## 6. EMOTIONAL INTELLIGENCE OF THE ECOSYSTEM

### Trust Architecture

```
PARENT TRUST SIGNALS:
├── GDPR compliance visible (consent layers)
├── No data sold (privacy policy)
├── Child cannot access internet/chat (safety)
├── No advertising to children (ethical)
├── PIN-gated parent access (child can't modify settings)
├── Data deletion on request (right to erasure)
└── Transparent insight explanations (not black-box)

TEACHER TRUST SIGNALS:
├── Tenant isolation (can't see other schools)
├── FERPA-ready data handling
├── IEP evidence is factual (not AI-generated opinions)
├── Student data stays in institution boundary
├── Audit logs for admin actions
└── Role-based access control (teacher ≠ admin)
```

### Emotional Design Quality

| Persona | Emotional Need | How Platform Meets It | Score |
|---------|---------------|----------------------|:-----:|
| Parent | "Am I a good parent?" | Shows effort + growth, never judgment | ★★★★★ |
| Parent | "Is screen time harming my child?" | Clinical-grade → screen time is productive | ★★★★★ |
| Parent | "What's happening in their head?" | Cognitive window with human-readable insights | ★★★★☆ |
| Teacher | "Am I reaching every student?" | Heatmap reveals blind spots instantly | ★★★★☆ |
| Teacher | "How do I differentiate?" | Targeted assignments by skill/level | ★★★★☆ |
| Teacher | "Documentation is drowning me" | IEP export with one click | ★★★★★ |
| Child | "Am I good enough?" | Always — identity-first, growth-focused | ★★★★★ |

---

## 7. RECOMMENDATIONS

### For Parents (0-6 months)

1. **Push Notifications:** "Session complete — see what [name] discovered today"
2. **Weekly Digest Email:** Curated highlights + conversation starters
3. **Multi-Guardian Support:** Two parents see same dashboard independently
4. **Parent Learning Resources:** "Why we don't use points" educational content
5. **Progress Sharing:** Shareable (anonymized) milestones for family celebrations

### For Teachers (0-6 months)

6. **Real-Time Class Mode:** Teacher controls session start/stop for whole class
7. **Quick Assignment Templates:** Pre-built assignment sets for common skill gaps
8. **Substitute Teacher View:** Simplified class status summary
9. **Curriculum Mapping:** Link pillar sub-skills to national curriculum standards
10. **Professional Development:** "Your students struggle with X — research says try Y"

### For Ecosystem (6-12 months)

11. **Parent-Teacher Messaging:** In-platform communication about student progress
12. **School-Wide Reports:** Principal-level view across all classes
13. **Community Features:** Anonymous parent forums (moderated) for sharing strategies
14. **Therapist Portal:** Read-only access for child's therapist/psychologist
15. **Research Partner Mode:** Anonymized aggregate data for academic researchers

---

*Continue to: [Testing & Quality Audit](INTELLIGENCE_REPORT_TESTING.md)*
