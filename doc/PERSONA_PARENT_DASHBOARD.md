# 👨‍👧‍👦 PERSONA: PARENT DASHBOARD
## Think-Feel-Play — Thinking OS
**Persona:** Laura — Parent of two children at different age bands
**Version:** 2.0 | May 2026
**Status:** Binding for all parent-facing UI development
**Lenses applied:** Parent · Brain Trainer · Child Psychologist

---

## WHO IS THIS PERSON

**Name:** Laura
**Children:** Mia, age 5 (Early Explorer) · Daniel, age 11 (Preteen)
**Context:** Working parent, ~15 min/day to check in on her children's learning
**Emotional state when opening the app:** Curious, time-pressured, occasionally anxious
**Primary fear:** "I won't notice a problem until it's too late."
**Primary hope:** "I want to be part of my children's cognitive and emotional growth — even when I'm not in the room."

> She is NOT a data analyst. She needs signals, not spreadsheets.
> She is NOT a therapist. She needs conversation starters, not clinical reports.
> She IS her children's first advocate. She needs evidence to trust the product deeply enough to integrate it into real family life.

---

## GOVERNING PRINCIPLES — BRAIN TRAINER + CHILD PSYCHOLOGIST LENS

These are not features. They constrain every feature below.

**Brain trainer:**
- A parent who understands *why* a skill matters will reinforce it at home. Explanation is not decoration — it is the mechanism by which the app extends beyond the screen.
- Spaced repetition works across environments. If Daniel practises conflict resolution in the app on Monday and Laura asks him about it at dinner on Tuesday, that second exposure is a genuine neurological consolidation event. The Conversation Starter feature exists for this reason alone.
- Never show raw frequency data without context. "Mia triggered the Reflection Gate 4 times" is noise. "Mia is working hard on sharing — here is what happened and what it means" is actionable.

**Child psychologist:**
- A child who senses their parent is monitoring their performance will perform, not explore. This dashboard must never feed back into the child's session in a way that makes the child feel observed or assessed.
- Shame is contagious. If a parent reads "struggling" or "below average", they will communicate that anxiety to the child. Every word on this dashboard is a word that may reach the child's ears.
- The parent-child relationship is the most powerful developmental lever available. Any feature that helps Laura connect with Mia or Daniel about their inner world is worth ten features that simply display metrics.
- Regulation before relation applies to parents too. A parent opening the dashboard in a moment of anxiety must be oriented and calmed before they encounter anything requiring interpretation.

---

## FULL FUNCTIONALITY LIST

### 1. MULTI-CHILD SWITCHER
- Toggle between Mia (5) and Daniel (11) with a single tap — no re-login, no page navigation
- Each child has a persistent visual identity: avatar initial + name + age band label ("Early Explorer" / "Preteen")
- "Last active" timestamp shown on each tab so Laura knows who played today without digging
- Unread insight badge on the inactive child tab when new data has arrived since last visit
- **Psychologist lens:** Each child deserves their own private space on the dashboard. Mia's data must never visually bleed into Daniel's view. Siblings should not be implicitly compared through interface design, even accidentally.

### 2. DAILY SNAPSHOT — "HOW WAS TODAY?"
- One card generated after each completed session
- Contains: skills practised · emotional tone of choices made · whether the Reflection Gate fired · confirmation that the mindfulness anchor opened the session (Regulate Before Relate — parents see this is always followed)
- Written in plain language — never system language: not "APPLY-level EQ_EMPATHY event" but "Mia practised understanding how a friend might feel"
- Age-differentiated framing: Mia (age 5) gets character-led warmth ("Bear worked on sharing today") · Daniel (age 11) gets social-reality framing ("Daniel explored what loyalty means when friendships get complicated")
- Tap to expand → full session detail in a slide-up panel — the top card must be fully readable without expanding
- **Brain trainer lens:** The snapshot is a retrieval prompt for the parent. She reads it; she mentions it at dinner — that second exposure is the learning event that makes this more than a child's app.

### 3. QUESTION SET PROGRESS — "WHERE ARE THEY IN THEIR JOURNEY?"
- Each sub-skill is built from themed question sets of 5, scaffolded from concrete to abstract (§27 of ARCHITECT.md — already implemented)
- Dashboard shows: current active set name · set theme · questions completed in set · total sets completed in this sub-skill
- Session continuity visible: "Mia picked up where she left off — Set 2 of Friendship, question 3 of 5"
- When a set completes: "Mia finished a full Friendship journey — 5 questions, one theme, done 🎉" with a plain-language description of the cognitive work covered
- Progress ring per skill bubble: thin arc filling with each completed set — the ring becomes whole when all sets in a sub-skill are complete
- **Psychologist lens:** Showing parents the set architecture — the fact that their child is on a structured, scaffolded journey and not being randomly assessed — is a primary trust-building mechanism. Parents who understand the methodology become advocates for it.

### 4. SKILL GROWTH TRACKER — "WHAT'S GETTING STRONGER?"
- Visual map of EQ topic areas each child has touched, sized by recency and engagement
- Language: "Emerging → Growing → Strong" — never "Struggling", never a percentage score, never a number
- Week-over-week delta highlighted in the child's accent colour: "Empathy has grown this week — 2 more sessions, a new depth reached"
- Tap any skill bubble → shows: sets completed in this sub-skill · active set · Bloom depth in human language · next milestone
- Cross-skill insight where relevant: "Mia is working on both Sharing and Listening this week — these two skills reinforce each other in the brain"
- **Brain trainer lens:** Showing skill intersections helps Laura understand her child is building a connected network of abilities. The brain grows through connected learning, not isolated repetition.

### 5. BLOOM DEPTH INDICATOR — "HOW DEEPLY ARE THEY THINKING?"
- For each active sub-skill: which cognitive depth the child is currently working at, expressed in human language only
  - REMEMBER → "Recognising feelings"
  - UNDERSTAND → "Understanding why feelings happen"
  - APPLY → "Choosing how to respond" (maximum for age 5 — age-gated per BLOOM_TAXONOMY_LAYER.md)
  - ANALYZE → "Comparing different perspectives" (Daniel, age 11, can reach this)
  - EVALUATE → "Judging the best response and explaining why" (Daniel's current ceiling)
- When a child advances a Bloom depth: WOW MOMENT card generated
- "What does this mean?" tooltip on each depth label → 2-sentence plain-language explanation
- **Psychologist lens:** Many parents undervalue emotional thinking because it is invisible. Showing Bloom depth levels normalises the idea that emotional cognition has its own sophistication — it is not a soft skill, it is a hard developmental achievement.

### 6. ADAPTIVE BAND INDICATOR — "IS THE CHALLENGE CALIBRATED?"
- Shows current age band: whether the child is working at, above, or below default band
- Language is always directional, never evaluative:
  - Band-up: "Daniel is being stretched with more complex questions this week"
  - At-band: "Mia is exploring ideas that are just right for where she is"
  - Band-down (§7 of THINKING_OS_DESIGN_MASTER.md): "Mia is approaching this topic from a new angle" — never "easier"
- 30-day band movement graph available as an expandable view
- Parent cannot override the band directly — they can tap "I have a concern about the level" → generates a review note
- **Psychologist lens:** The word "easier" is a shame signal that crosses from the screen into family conversation. The framing "different angle" is not a euphemism — it is clinically accurate. A band-down child IS approaching the concept from a new direction. The language must protect the child's sense of themselves as a thinker.

### 7. EMOTIONAL PROXIMITY MAP — "HOW CLOSE TO HOME ARE THEY GOING?"
- Visual per EQ topic showing which proximity level the child is working at:
  Stranger → Friend → Family → Self
- One-line explanation on the map: "Questions move from safe emotional distance to personal experience as your child builds confidence"
- First-time 'Self' proximity alert: "Mia answered a question about her own feelings for the first time in this topic — that takes real courage"
- **Psychologist lens:** This is the most clinically significant signal on the dashboard. A child moving to Self proximity on topics like Boundaries or Emotional Triggers is doing deeply activating work. The parent needs warm, specific language — not an alarm, a recognition.

### 8. REFLECTION GATE LOG — "WHERE DID THEY PAUSE, AND WHAT HAPPENED?"
- Lists every Reflection Gate event from the current week
- Each entry: skill name · the type of question that triggered it · which exit the child chose (retry / micro-lesson / course)
- Outcome always shown:
  - "Mia tried again after a hint and chose a more helpful response ✓"
  - "Daniel went through the micro-lesson — we will see how he responds when he returns to this question"
  - "Mia completed the Sharing course and came back to the same question — her response shifted ✓" (the return loop — the most important learning data point in the engine)
- Section title: "Where Mia is working through something" — never "wrong answers" or "failures"
- One-tap on any entry → generates a Conversation Starter for that specific skill
- **Brain trainer lens:** The post-course return to the same question is retrieval practice made visible. Showing parents this moment proves to them that the engine does not just present content — it measures whether learning has transferred. That is the difference between a quiz app and a learning system.

### 9. CUSTOM QUESTION UPLOAD — "I WANT TO ADD MY OWN"
Laura can author and submit her own questions for Mia or Daniel within the EQ, Logic Detectives, or LanguageBee modules.

**Submission flow:**
1. "Add a question" → select module (EQ / Logic Detectives / LanguageBee)
2. Select sub-skill or topic from a filtered list — only topics age-appropriate for that child are shown
3. Fill in the platform's structured template for that module:
   - **EQ template:** scenario setup · character + emotion · 3 choices with consequences and helpfulness ratings · thinkingPattern labels
   - **Logic Detectives template:** puzzle premise · clue structure · 2–3 solution paths · reasoning pattern tag
   - **LanguageBee template:** word or phrase · context sentence · comprehension question · 2–3 distractor options · difficulty indicator
4. Preview rendered exactly as the child will see it — including TTS audio preview for Mia (age ≤ 7)
5. Submit → platform reviews within 24h for content safety and age-appropriateness
6. Approved → enters child's session pool tagged `source: 'parent'` with a small house icon visible to the child ("A question from your family 🏠")
7. Rejected → specific feedback provided; Laura can edit and resubmit

**Downloadable template:** CSV/XLSX pre-formatted template available for bulk submission (useful for home educators, or parents working with a family therapist who wants to author a set of related questions).

**Parent question management panel:** list view of all submitted questions with status badges (Pending / In Review / Approved / In Rotation / Rejected) · edit · withdraw at any time (immediately removed from session pool).

**Psychologist lens:** Parental co-creation of content is one of the highest developmental-trust signals available. When a child encounters a scenario clearly drawn from their own family life — a familiar situation, a real relationship — the emotional activation is qualitatively different. This is also a legitimate therapeutic tool: a family therapist can author questions through this channel with the parent's submission account.

**Brain trainer lens:** Custom questions break the fourth wall of the app in the best possible way. The child's real world is now inside the training environment. This is transfer-of-learning in action — the boundary between practice and life becomes permeable.

### 10. GAME LEVEL ASSIGNMENT — "I WANT THEM ON A SPECIFIC CHALLENGE"
Laura can manually assign a specific game level to either child, overriding the adaptive engine for a defined window.

**Supported games (as implemented):** Tower of Hanoi (disk count 2–7) · Santa Delivery (route complexity 1–5) · all other game modules as added.

**Assignment flow:**
1. Child profile → "Set a game challenge"
2. Select game from age-eligible options for that child
3. Select level — each level shown with a visual representation (e.g. actual disk count for Hanoi) and a one-line cognitive description: "5 disks — requires holding 5 sequential steps in working memory simultaneously"
4. Select duration: [Next session only] [This week] [Until I change it]
5. Confirm → engine receives `AdaptiveOverride` for that child + game combination

**Override rules (non-negotiable — enforced by engine, not UI alone):**
- Cannot assign a level outside the child's age-eligible range (age gating per `SUBSKILL_MIN_AGE`)
- Cannot disable the mindfulness anchor — every session still opens with regulation
- Cannot suppress the Reflection Gate
- Cannot bypass the set continuity system — the child still resumes their active set

**Override visibility:** shown as a banner on the child's dashboard section: "Tower of Hanoi — Level 5 · Set by you · Active until Sunday · [Cancel]"

**Post-session impact always shown:** "Daniel played Tower of Hanoi Level 5 (parent-assigned) · 14 moves · Planning time: 47 seconds · Previous personal best at Level 4: 18 moves"

**Brain trainer lens:** Level assignment is powerful when a parent has context the engine cannot see — "Daniel told me Hanoi is boring, let's challenge him" or "Mia had a really hard day, I want gentle tonight." The adaptive engine is excellent at what it measures. It cannot measure what happened in the car on the way home.

**Psychologist lens:** Giving parents meaningful control prevents the helplessness of "the app just does whatever it wants." But the clinical architecture must be inviolable — the override is a lane change, not a bypass. Regulation before relation always. Gate always. Age bounds always.

### 11. CONVERSATION STARTERS — "WHAT DO I SAY TONIGHT?"
- Auto-generated from session data — maximum one per child per day
- Age-appropriate, concrete, conversational:
  - Mia (5): "I heard you were thinking about what happens when someone takes your toy — what did you think about that?"
  - Daniel (11): "What do you think makes someone stay loyal to a friend when things get really difficult?"
- When generated from a Reflection Gate event: specifically tied to that skill — "Mia was working on Sharing today — you could ask her about it"
- When generated from a custom question Laura submitted: flagged as "From a question you created"
- Actions: [Save for later] [Dismiss] [We talked about it ✓] — the "We talked about it" action feeds back into suggestion engine weighting
- Premium feature — requires AI Insights toggle to be explicitly enabled per child; all outputs pass `childSafetyFilter()`; child's name never included in the AI prompt
- **Brain trainer lens:** The 24–48 hour window between a learning event and a related real-world conversation is the optimal spacing interval for consolidation in children this age. This is not a nice-to-have — it is the consolidation mechanism that makes the app extend beyond itself.

### 12. SESSION HISTORY TIMELINE
- Full chronological list per child: date · duration · module · skills touched · regulation anchor used · gate events
- Every entry confirms the mindfulness anchor opened the session — this builds parental confidence in the methodology
- Filterable by: pillar · date range · module · gate events only
- Export as PDF for sharing with a family therapist, GP, or school — includes an explicit consent step before export, and is formatted in professional plain language suitable as a clinical document

### 13. WEEKLY REPORT — "THE BIG PICTURE"
- Auto-generated every Monday
- Per child: sessions completed · skills touched · Bloom depth advanced · Reflection Gate events and outcomes · top WOW moment of the week
- "Real-world connections" section: 1–2 offline activity suggestions from `SKILL_TO_REALLIFE_MAP` tied to the child's active sub-skills
- Shareable card (image) for co-parents, grandparents, or the child's therapist — narrative only, no raw data, no scores
- **Brain trainer lens:** The weekly report is compound interest. A parent who reads it every Monday begins to see patterns invisible day-to-day. That is their own cognitive growth as a developmental observer of their child.

### 14. SETTINGS & CONTROLS
- Session length cap per child (can reduce below default; cannot exceed age-band maximum from THINKING_OS_DESIGN_MASTER §6)
- Time-of-day scheduling: "Allow sessions only between 4pm–8pm on school days"
- Topic sensitivity controls: toggle specific EQ topics on/off per child — e.g. disable Romantic Relationships topic for a younger child if the older child's session appears on a shared device
- Language preference per child
- TTS voice preference: free tier = Web Speech API · premium = ElevenLabs child voice
- AI Insights toggle: off by default · must be explicitly enabled per child · full explanation shown before toggle is accessible · two-step confirmation
- Notification preferences: instant WOW moments · daily digest · weekly report · Reflection Gate alerts · silence window (10pm–7am default)
- Data export and deletion: COPPA/GDPR compliant · deletion completed within 30 days guaranteed

### 15. SUBSCRIPTION & BILLING
- Current plan with per-child breakdown of what is and is not unlocked
- Upgrade prompt shown contextually when Laura taps a locked feature — never as a persistent banner
- Invoice history · cancel flow with data export offer presented before final confirmation

---

## UI / UX DESIGN SPECIFICATION

### Design Philosophy
> **Warm Editorial.** Not clinical. Not gamified. Not corporate.
> Laura should feel like she is reading a thoughtful letter from someone who genuinely knows her children.
> The dashboard is a window into her children's inner world — it should feel like looking through glass, not at a spreadsheet.

### Visual Language

| Token | Value | Rationale |
|---|---|---|
| Primary display font | **Fraunces** (serif) | Warmth, intelligence, editorial character — feels like a trusted publication |
| Body font | **DM Sans** | Clean, accessible, never sterile |
| Background | Warm cream `#FAF7F2` | Reduces clinical coldness; this is a home, not a hospital |
| Mia accent | Soft amber `#F5A623` | Young, warm, hopeful |
| Daniel accent | Slate blue `#3B5F8A` | Mature, considered, trustworthy |
| Alert tone | Terracotta `#C0533A` (never red) | Draws attention without triggering alarm |
| Growth tone | Sage `#6A9E7F` | Calm directional growth — not celebration, orientation |
| Card shadow | `0 4px 24px rgba(0,0,0,0.06)` | Depth without heaviness |

### Layout Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│  HEADER                                                           │
│  [Logo]    [MIA ●]  [DANIEL ●]              [Notifications ▾]    │
├──────────────────────────────────────────────────────────────────┤
│  CONTEXT BAR                                                      │
│  "Mia · Age 5 · Early Explorer · Last active: today, 4:12pm"    │
├────────────────────┬─────────────────────────────────────────────┤
│  TODAY             │  SKILL GROWTH MAP                           │
│  ───────────────   │  ─────────────────────────────────────────  │
│  Session snapshot  │  Skill bubbles — sized by recency           │
│  card              │  Set progress ring inside each bubble       │
│                    │  Tap any bubble to expand detail            │
│  Reflection Gate   ├─────────────────────────────────────────────┤
│  log (if any)      │  CONVERSATION STARTER                       │
│                    │  "Tonight, ask Mia…"                        │
│  Custom question   │  [Save] [Dismiss] [We talked about it ✓]   │
│  status badges     │                                             │
├────────────────────┴─────────────────────────────────────────────┤
│  WEEK IN REVIEW  (collapsed by default, one-tap to expand)       │
│  3 sessions · 4 skills · Set 2 of Friendship complete · 🌟       │
├──────────────────────────────────────────────────────────────────┤
│  QUICK SETTINGS                                                   │
│  [Session limits] [Topics] [Game level] [Add a question]         │
└──────────────────────────────────────────────────────────────────┘
```

### Child Switcher
- Tab navigation in header — both children always visible simultaneously, never in a dropdown
- Active child: full name, avatar initial, accent-coloured underline border
- Inactive child: greyed name, small avatar, orange unread dot if new insights exist
- Switching is instant — no loading state, no page transition, no animation delay

### Snapshot Card
- Maximum 4 lines — never scrollable
- One character icon representing emotional tone: Bear for Mia · human silhouette for Daniel
- Sub-line: "2 EQ skills · 1 Mindfulness anchor · 6 min"
- If Reflection Gate fired: terracotta left border + one sentence of warm framing
- Tap → full session detail in slide-up panel, no navigation away from dashboard

### Set Progress Ring
- Thin arc inside each skill bubble on the growth map
- Filled proportionally to sets completed within that sub-skill
- On full set completion: single pulse animation, ring fills, WOW moment card queued
- Accessible: aria-label "Mia, Empathy skill, Set 2 of 5 complete, currently in Set 3"

### Custom Question Upload UI
- Entry: "+ Add a question" in skill sections and in Settings
- Step 1: Module picker — EQ / Logic Detectives / LanguageBee — large icons, brief description of each
- Step 2: Sub-skill picker — filtered to age-appropriate options for this child only
- Step 3: Template form — field-level help text for every input
  - EQ form: includes live consequence preview renderer so Laura sees how Mia will experience her text
  - LanguageBee form: includes readability indicator ("This word is typically understood at age 5–6")
- Step 4: TTS audio preview for children ≤ age 7 — Laura hears the question before submitting
- Step 5: Submit → status tracker visible in the custom questions panel
- Submitted questions panel: list with status badges, edit button, withdraw button
- Withdraw = immediate removal from pool, no wait for review

### Game Level Assignment Panel
- Entry: child profile → "Set a game challenge" button
- Game cards: icon · game name · brief cognitive description · age eligibility confirmation
- Level selector: visual representation (actual disk art for Hanoi, route diagram for Santa Delivery) + one-line working memory description
- Duration radio: [Next session only] [This week] [Until I change it]
- Active override shown as a dismissible banner on child's section of dashboard
- Impact card shown after the session completes: moves · planning time · comparison to previous

### WOW Moment Card
- Full-bleed gradient in child's accent colour
- Large Fraunces display text: "Mia reached a new depth on Empathy 🌟"
- 2-sentence plain-language body explaining what the milestone means developmentally
- Share → generates a clean image, no child photo, no identifiable full name, no app logo visible that could identify the child to third parties
- Dismiss always visible — forced interactions are forbidden

### Notification Copy Style
- **WOW Moment:** "🌟 Daniel just hit a new milestone in Conflict Resolution — tap to see it"
- **Daily Digest (7pm):** "Today: Mia did 1 session · Daniel did 1 session · 2 new insights waiting"
- **Set Completed:** "Mia finished her first full Friendship journey — 5 questions, one theme, complete"
- **Reflection Gate:** "Mia paused on Sharing today — she worked through it. Here is what happened."
- **Custom question approved:** "Your question about the playground situation has been approved — Mia will see it in her next session"
- **Custom question appeared in session:** "The question you created came up in Daniel's session today"
- No notification uses urgency language · no notification implies the child did something wrong

### Accessibility
- All text WCAG 2.1 AA contrast minimum (≥ 4.5:1)
- All interactive elements ≥ 44×44px touch target
- VoiceOver / TalkBack fully labelled throughout including progress rings and skill bubbles
- No information conveyed by colour alone — always paired with text or icon
- Reduced motion mode: disables card transitions, pulse animations, WOW entrance effects
- RTL layout fully supported for Arabic locale

### Responsive Behaviour
- Mobile (primary use): single column · child switcher sticky in header
- Tablet: snapshot and growth map side by side
- Desktop: three columns — timeline left · main content centre · quick settings right

---

## WHAT LAURA MUST NEVER SEE

| Forbidden | Reason |
|---|---|
| Raw Bloom codes (APPLY, ANALYZE, EVALUATE) | Jargon — always translate to human descriptions |
| "Wrong answer" / "incorrect" / "failed" | Zero-shame is platform law — non-negotiable |
| Any comparison between Mia and Daniel | Siblings must never be ranked against each other, even implicitly |
| Score numbers (7/10, 85%, stars) | Violates Commandment #6 — self-comparison only |
| "Struggling" as a label | Replace with "working through" or "exploring from a new angle" |
| AI content without Premium + consent gate active | Trust and COPPA compliance |
| "Try again" without reflection framing | Anxiety-inducing when stripped of context |
| Custom questions in a child's session before content review completes | Child safety is non-negotiable even for parent-authored content |
| Game level assignment outside age-eligible range | Clinical safety — engine bounds hold regardless of UI |

---

## SUCCESS METRICS

| Metric | Target |
|---|---|
| Dashboard opens per week per active parent | ≥ 3 |
| Conversation Starters "We talked about it ✓" | ≥ 25% |
| Custom questions submitted per active parent per month | ≥ 1 |
| Game level assignments used per active parent per month | ≥ 2 |
| WOW Moment shared | ≥ 15% of generated moments |
| Weekly report opened | ≥ 60% open rate |
| Subscription upgrade from dashboard | Primary conversion surface |

---

*Version 2.0 | Persona: Parent — Two children, different age bands*
*Lenses: Parent · Brain Trainer · Child Psychologist*
*Pair with: PERSONA_TEACHER_DASHBOARD.md · THINKING_OS_DESIGN_MASTER.md · ARCHITECT.md §27 · BLOOM_TAXONOMY_LAYER.md*
