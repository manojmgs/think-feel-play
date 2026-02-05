# 📚 ADAPTIVE LEARNING SYSTEM — DOCUMENTATION INDEX

**Version:** 1.0  
**Date:** February 4, 2026  
**Status:** ✅ COMPLETE  
**Last Updated By:** GitHub Copilot

---

## 🎯 QUICK NAVIGATION

This index helps you quickly find the documentation you need for pequeMente's adaptive learning system.

---

## 📖 MAIN DOCUMENTATION

### 1. Reflection Gate System
**File:** [`REFLECTION_GATE_SPECIFICATION.md`](../docs/REFLECTION_GATE_SPECIFICATION.md)

**What it covers:**
- Meta-cognitive intervention component
- When and why it triggers (2-3 consecutive less-helpful choices)
- User experience flow (2-step reflection process)
- Data structures and implementation
- Age-specific adaptations
- Integration guidelines for game developers

**Read this if you need to:**
- Understand how reflection gates work
- Integrate reflection gates into a new game
- Customize reflection prompts
- Debug reflection gate issues
- Adapt for different age groups

**Key Sections:**
- 📍 [Trigger Conditions](#when--why-it-triggers) → Page 5
- 📍 [Component Architecture](#component-architecture) → Page 8
- 📍 [Integration Guide](#integration-guidelines) → Page 18
- 📍 [Analytics](#analytics--tracking) → Page 21

---

### 2. Skill Analysis & Rule Engine
**File:** [`SKILL_ANALYSIS_AND_RULE_ENGINE.md`](./SKILL_ANALYSIS_AND_RULE_ENGINE.md)

**What it covers:**
- Skill tracking and analysis algorithms
- ZPD-based difficulty adjustment
- Coverage balancing (ensuring all skills get attention)
- Mastery scoring system
- Rule engine architecture
- Parent/teacher dashboard insights

**Read this if you need to:**
- Understand how skills are tracked and analyzed
- Implement adaptive difficulty algorithms
- Calculate mastery scores
- Build analytics dashboards
- Create parent/teacher reports
- Understand the rule engine logic

**Key Sections:**
- 📍 [Skill Analysis Engine](#skill-analysis-engine) → Page 7
- 📍 [Rule Engine](#rule-engine) → Page 11
- 📍 [Difficulty Adjustment](#difficulty-adjustment-algorithm) → Page 15
- 📍 [Mastery Scoring](#mastery-scoring-system) → Page 18
- 📍 [Data Models](#data-models) → Page 24

---

## 🔗 RELATED DOCUMENTATION

### Core Framework Documents

| Document | Purpose | Key Topics |
|----------|---------|------------|
| **MASTER_DESIGN_FRAMEWORK.md** | Single source of truth for design principles | Pedagogy, age-specific rules, non-negotiables |
| **AGE_COGNITIVE_PROFILES.md** | Cognitive development by age | What children can/cannot do at each age |
| **SKILL_TAXONOMY_MASTER_CONFIG.ts** | Skill definitions and hierarchy | All skills, sub-skills, and relationships |
| **REAL_LIFE_SKILLS_TAXONOMY.md** | Real-world skill mapping | How games map to life skills |
| **ARCHITECT.md** | Technical architecture | System design, tech stack, patterns |

### Implementation Files

| File | Purpose |
|------|---------|
| `src/components/game/ReflectionGate.tsx` | Reflection Gate component implementation |
| `src/hooks/usePlayerProfile.ts` | Skill analysis implementation (getSkillAnalysis) |
| `src/config/skillsConfig.ts` | Skill taxonomy configuration |
| `src/services/storage/playerRepository.ts` | Data persistence layer |

---

## 🎯 USE CASE GUIDES

### I want to... → Read this:

#### Game Development
- **Add reflection gate to my game** → [Reflection Gate: Integration Guidelines](../docs/REFLECTION_GATE_SPECIFICATION.md#integration-guidelines)
- **Track skills in a new game** → [Skill Analysis: Data Models](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#data-models)
- **Adjust difficulty dynamically** → [Rule Engine: Difficulty Adjustment](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#difficulty-adjustment-algorithm)

#### Analytics & Dashboards
- **Build parent dashboard** → [Skill Analysis: Analytics & Reporting](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#analytics--reporting)
- **Calculate mastery levels** → [Mastery Scoring System](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#mastery-scoring-system)
- **Generate insights** → [Parent Dashboard Insights](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#parent-dashboard-insights)

#### Architecture & Design
- **Understand the system** → [System Architecture](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#system-architecture)
- **Extend the rule engine** → [Rule Engine](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#rule-engine)
- **Adapt for different ages** → Both docs have age-specific sections

#### QA & Testing
- **Test reflection gates** → [Reflection Gate: Testing Checklist](../docs/REFLECTION_GATE_SPECIFICATION.md#implementation-checklist)
- **Test skill tracking** → [Skill Analysis: Testing Checklist](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#implementation-checklist)
- **Verify algorithms** → Both docs have implementation examples

---

## 📊 SYSTEM OVERVIEW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                       CHILD PLAYS GAME                          │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                    SKILL TRACKING LAYER                         │
│  • Records each choice with skill tags                          │
│  • Tracks correct/incorrect, time, context                      │
│  • Stores in GameSession model                                  │
└─────────────────────────────────────────────────────────────────┘
                          ↓
         ┌────────────────┴───────────────┐
         ↓                                 ↓
┌────────────────────────┐    ┌───────────────────────────┐
│  REFLECTION GATE       │    │  SKILL ANALYSIS ENGINE    │
│  (Meta-Cognition)      │    │  (Performance Tracking)   │
├────────────────────────┤    ├───────────────────────────┤
│ Triggers after 2-3     │    │ Calculates mastery %      │
│ less-helpful choices   │    │ Identifies strengths      │
│                        │    │ Identifies weaknesses     │
│ 2-step reflection:     │    │ Tracks growth over time   │
│ 1. What did you notice?│    │                           │
│ 2. What could you try? │    │ Output: SkillProfile      │
│                        │    │                           │
│ Output: Reflection     │    │                           │
│         Response       │    │                           │
└────────────────────────┘    └───────────────────────────┘
         │                                 │
         └────────────────┬───────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│                        RULE ENGINE                              │
│  ┌──────────────┬──────────────┬──────────────┬─────────────┐  │
│  │ ZPD Rules    │ Coverage     │ Intervention │ Alert Rules │  │
│  │              │ Rules        │ Rules        │             │  │
│  ├──────────────┼──────────────┼──────────────┼─────────────┤  │
│  │ Adjust       │ Balance      │ Trigger      │ Notify      │  │
│  │ difficulty   │ skill focus  │ reflection   │ parents     │  │
│  │ based on     │ (no neglect) │ gates        │ of changes  │  │
│  │ mastery      │              │              │             │  │
│  └──────────────┴──────────────┴──────────────┴─────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                          ↓
         ┌────────────────┴───────────────┐
         ↓                                 ↓
┌────────────────────────┐    ┌───────────────────────────┐
│  ADAPTIVE RESPONSE     │    │  INSIGHTS & REPORTS       │
├────────────────────────┤    ├───────────────────────────┤
│ • Next question        │    │ • Parent Dashboard        │
│   difficulty           │    │ • Teacher Dashboard       │
│ • Next skill focus     │    │ • Progress charts         │
│ • Intervention trigger │    │ • Recommendations         │
│ • Celebration moment   │    │ • Alerts                  │
└────────────────────────┘    └───────────────────────────┘
```

---

## 🔍 KEY CONCEPTS

### Reflection Gate
**What:** Meta-cognitive intervention that pauses gameplay for self-reflection  
**When:** After 2-3 consecutive less-helpful choices  
**Why:** Builds thinking-about-thinking skills (metacognition)  
**Doc:** [REFLECTION_GATE_SPECIFICATION.md](../docs/REFLECTION_GATE_SPECIFICATION.md)

### Skill Analysis
**What:** System that tracks and analyzes performance across cognitive skills  
**When:** After every game session  
**Why:** Identifies strengths, weaknesses, and growth patterns  
**Doc:** [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#skill-analysis-engine)

### Rule Engine
**What:** Logic system that applies pedagogical rules to adapt learning  
**When:** Continuously, after each session  
**Why:** Ensures optimal challenge level (ZPD) and balanced practice  
**Doc:** [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#rule-engine)

### ZPD (Zone of Proximal Development)
**What:** The sweet spot between too easy and too hard  
**When:** Used for difficulty adjustment decisions  
**Why:** Maximizes learning effectiveness (Vygotsky's theory)  
**Doc:** [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#rule-engine)

### Mastery Scoring
**What:** System for measuring skill expertise (0-100%)  
**When:** Calculated after each session  
**Why:** Tracks progress and awards badges  
**Doc:** [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#mastery-scoring-system)

### Coverage Algorithm
**What:** Ensures all skills get balanced attention  
**When:** Used to select next skill for practice  
**Why:** Prevents skill neglect  
**Doc:** [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md#coverage-algorithm)

---

## 📈 METRICS & BENCHMARKS

### Reflection Gate Metrics
- **Trigger Rate:** 20-30% of sessions (target)
- **Skip Rate:** < 15% (target)
- **Meaningful Engagement:** > 70% (target)
- **Average Reflection Time:** 30-60 seconds

### Skill Analysis Metrics
- **Mastery Threshold:** 90% accuracy on 10+ questions
- **Strength Threshold:** 70% accuracy on 2+ questions
- **Weakness Threshold:** < 50% accuracy on 2+ questions
- **Minimum Sample Size:** 2 questions per skill

### Difficulty Adjustment Metrics
- **Easy → Medium:** 80%+ accuracy over 5 sessions
- **Medium → Hard:** 80%+ accuracy over 5 sessions
- **Downgrade Trigger:** < 40% accuracy in last 3 sessions
- **Stability Requirement:** Standard deviation < 0.15

---

## 🛠️ DEVELOPER QUICK REFERENCE

### Most Common Tasks

#### 1. Add Reflection Gate to Game
```typescript
import ReflectionGate from '@/components/game/ReflectionGate';

// In your game component:
{showReflectionGate && (
  <ReflectionGate
    recentChoices={recentChoices}
    onContinue={handleReflectionComplete}
    playerName={player.name}
    currentSkill="empathy"
  />
)}
```

#### 2. Get Skill Analysis
```typescript
import { usePlayerProfile } from '@/hooks/usePlayerProfile';

const { getSkillAnalysis } = usePlayerProfile();
const analysis = getSkillAnalysis(playerId);

// Returns: { analysis, strengths, weaknesses, totalGames, avgScore }
```

#### 3. Track Game Session
```typescript
const session: GameSession = {
  id: generateId(),
  playerId: player.id,
  playerName: player.name,
  date: new Date().toISOString(),
  difficulty: 'medium',
  score: 85,
  correctAnswers: 8,
  totalQuestions: 10,
  skills: { emotion: 6, logic: 2 },       // Correct per skill
  skillTotals: { emotion: 7, logic: 3 },  // Total per skill
};

await saveSession(session);
```

---

## 🎓 THEORETICAL FOUNDATIONS

### Pedagogical Theories

| Theory | Author | Application in System |
|--------|--------|----------------------|
| **Constructivism** | Piaget | Reflection gates enable self-discovery |
| **ZPD** | Vygotsky | Difficulty adjustment keeps challenge optimal |
| **Metacognition** | Flavell | Reflection prompts build thinking awareness |
| **Growth Mindset** | Dweck | Language focuses on effort, not ability |
| **Mastery Learning** | Bloom | Skill tracking ensures 80%+ before advancing |

### Research Evidence
- Schraw & Moshman (1995): Metacognitive awareness improves with explicit practice
- VanLehn (2011): Adaptive systems can match human tutoring effectiveness
- Zimmerman (2002): Self-regulation is teachable and critical for learning

---

## 🔄 UPDATE SCHEDULE

| Document | Update Frequency | Next Review |
|----------|------------------|-------------|
| REFLECTION_GATE_SPECIFICATION.md | Quarterly | May 1, 2026 |
| SKILL_ANALYSIS_AND_RULE_ENGINE.md | Monthly | March 1, 2026 |
| This Index | As needed | — |

**Change Log:**
- v1.0 (Feb 4, 2026): Initial documentation created

---

## 📞 SUPPORT

**Questions about:**
- **Reflection Gates:** Check [REFLECTION_GATE_SPECIFICATION.md](../docs/REFLECTION_GATE_SPECIFICATION.md) or contact Architecture Team
- **Skill Analysis:** Check [SKILL_ANALYSIS_AND_RULE_ENGINE.md](./SKILL_ANALYSIS_AND_RULE_ENGINE.md) or review `usePlayerProfile.ts`
- **General System:** Check [MASTER_DESIGN_FRAMEWORK.md](./MASTER_DESIGN_FRAMEWORK.md) for principles

**Found an issue?**
- Create a GitHub issue with label `documentation`
- Tag: `@architecture-team`

---

## ✅ DOCUMENTATION CHECKLIST

Use this to ensure you've read the right docs for your task:

### For Game Developers
- [ ] Read REFLECTION_GATE_SPECIFICATION.md (sections 4, 8)
- [ ] Read SKILL_ANALYSIS_AND_RULE_ENGINE.md (sections 9, 10)
- [ ] Review implementation examples
- [ ] Check age-specific adaptations for your target age
- [ ] Test integration with provided checklists

### For Data Scientists / Analysts
- [ ] Read SKILL_ANALYSIS_AND_RULE_ENGINE.md (all sections)
- [ ] Understand data models (section 9)
- [ ] Review analytics section (section 11)
- [ ] Check metrics and benchmarks (this index)

### For Product Managers
- [ ] Read both docs (executive summaries)
- [ ] Understand key concepts (this index)
- [ ] Review metrics and benchmarks
- [ ] Check theoretical foundations

### For QA Engineers
- [ ] Read implementation checklists in both docs
- [ ] Understand success criteria
- [ ] Review edge cases in each section
- [ ] Test with different age groups

---

**🎯 Remember: These systems work together to create an adaptive learning experience that meets each child where they are and guides them to where they can be.**

---

**Documentation Maintained By:** Architecture Team  
**Last Updated:** February 4, 2026  
**Version:** 1.0
