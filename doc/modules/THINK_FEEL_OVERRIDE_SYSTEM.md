# Think-Feel EQ — Question Set Override System

> How teacher and parent-created question sets override system content.

---

## 🎯 Priority Order

| Source | Priority | Auto-approved? | Notes |
|--------|----------|----------------|-------|
| **Teacher** | 3 (highest) | ✅ Yes | Teachers are trusted content creators |
| **Parent** | 2 | ❌ Needs teacher/admin approval | Safety check before serving to child |
| **System** | 1 (default) | ✅ Built-in | Auto-generated from `eqDimensionedQuestions.ts` |

When a teacher or parent uploads a set for a specific **sub-skill + age-band + setIndex**, it **overrides** the system set. The system still auto-generates missing sets.

---

## 📐 Set Slot Model

Every question set occupies a **slot**:

```
Slot = subSkillId : ageBand : setIndex
```

Example: `EQ_EMPATHY:5-7:0` — Empathy skill, ages 5-7, first set.

Each slot can have at most one active set. When multiple candidates exist for the same slot, the highest-priority source wins:

```
Teacher set for EQ_EMPATHY:5-7:0 → WINS
Parent set for EQ_EMPATHY:5-7:0 → Loses to teacher
System set for EQ_EMPATHY:5-7:0 → Loses to both
```

---

## 🔄 How Override Works

### At Session Boot

1. Load all **system sets** from `QUESTION_SET_DEFINITIONS` (static, 300 sets)
2. Fetch **custom sets** from API: `GET /api/v1/question-sets/for-module?module_id=think-feel&age_band=5-7`
3. Merge: `mergeSystemAndCustomSets(systemSets, customSets)`
4. Resolve: `resolveSetPriority(merged)` — picks winner per slot
5. Select next: `selectNextSet(resolved, completedSetIds, ageBand)` — breadth-first

### Priority Resolution Algorithm

```typescript
// For each slot (subSkillId:ageBand:setIndex):
//   1. Group all candidates by slot key
//   2. Sort by effective priority (descending)
//   3. Pick the highest
//   4. Remove any set whose ID appears in overridesSetId
```

### Example Flow

```
System ships:  EQ_EMPATHY:5-7:0 (5 questions)
Teacher uploads: EQ_EMPATHY:5-7:0:teacher (5 custom questions)

→ resolveSetPriority picks the teacher's version
→ Kid plays the teacher's questions for that slot
→ System set is excluded
```

---

## 📁 File Architecture

```
apps/web/src/components/game/think-feel/
  engine/
    questionSetPriority.ts    ← Pure priority resolution engine
    sessionContinuity.ts      ← Session persistence (unchanged)
  data/
    sets/index.ts             ← System set definitions
    eqDimensionedQuestions.ts  ← System question content

apps/web/src/components/dashboard/question-sets/
  QuestionSetUploadForm.tsx   ← Parent/teacher form
  QuestionSetList.tsx         ← List of their sets
  QuestionSetPreview.tsx      ← Kid-facing preview

apps/api/src/
  models/CustomQuestionSet.ts ← DB model
  services/questionSetService.ts ← CRUD + priority logic
  routes/questionSets.ts      ← REST API
```

---

## 🌐 API Endpoints

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/v1/question-sets` | Auth | List user's custom sets |
| GET | `/api/v1/question-sets/for-module` | Auth | Active sets for gameplay |
| POST | `/api/v1/question-sets` | Teacher/Parent | Create custom set |
| PUT | `/api/v1/question-sets/:id` | Owner | Update set |
| DELETE | `/api/v1/question-sets/:id` | Owner | Archive set |
| POST | `/api/v1/question-sets/:id/approve` | Teacher/Admin | Approve parent set |

### POST Body Example

```json
{
  "module_id": "think-feel",
  "sub_skill_id": "EQ_EMPATHY",
  "age_band": "5-7",
  "difficulty": "easy",
  "set_index": 0,
  "theme": "Playground Feelings",
  "cognitive_objective": "Practice recognising emotions in playground situations",
  "questions_data": [
    {
      "scenario": { "text": { "en": "Luna sees...", "hi": "...", "es": "..." } },
      "choices": [
        { "id": "c1", "action": { "en": "..." }, "qualityRank": 0, "outcome": { "text": { "en": "..." } } },
        { "id": "c2", "action": { "en": "..." }, "qualityRank": 1, "outcome": { "text": { "en": "..." } } },
        { "id": "c3", "action": { "en": "..." }, "qualityRank": 2, "outcome": { "text": { "en": "..." } } },
        { "id": "c4", "action": { "en": "..." }, "qualityRank": 3, "outcome": { "text": { "en": "..." } } }
      ]
    }
  ],
  "pedagogy_tags": ["empathy", "playground", "age-5-7"]
}
```

---

## ✅ Validation Rules (enforced on upload)

1. **Exactly 5 questions per set**
2. **Choice count**: 3-5 band → max 3 choices; others → max 4; never > 6
3. **Quality rank spread**: must include rank 0 (most helpful) and rank 3 (needs growth)
4. **Sub-skill**: must be a valid `EQ_*` identifier
5. **Age band**: must be one of `3-5, 5-7, 8-10, 11-13, 14-17`
6. **Set index**: 0-5 (set 5 = Bloom Climax Set)
7. **No banned words**: "wrong", "incorrect", "game over" — never in feedback

---

## 🧪 Testing

Tests in `__tests__/questionSetPriority.test.ts`:
- Priority resolution (teacher > parent > system)
- Override exclusion via `overridesSetId`
- Breadth-first set selection
- Validation rules
- Integration: parent uploads → kid plays the new set

---

## 🔮 Adding New EQ Sub-Skills

1. Add the sub-skill ID to `EQ_SUB_SKILLS` in `types/dimensions.ts`
2. Add topics to `SUBSKILL_TOPICS_BY_BAND` in `eqDimensionedQuestions.ts`
3. Add choice templates to `CHOICE_TEMPLATES`
4. The system auto-generates 6 sets × 5 bands = 30 new sets
5. Parents/teachers can override any of these via the dashboard

---

*Document created May 2026. Update when architecture changes.*

