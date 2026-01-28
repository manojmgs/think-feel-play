# Screenshot Test Verification Guide

**Test Subject**: Emma Johnson (Age 6, Parent: Sarah, Teacher: Ms. Anderson)  
**Date**: January 26, 2026  
**Purpose**: Visual verification of E2E flow across Kid, Parent, and Teacher dashboards

---

## Test Data Summary

### Emma Johnson Profile
| Field | Value |
|-------|-------|
| Name | Emma Johnson |
| Age | 6 years |
| Age Group | 6-9 |
| Avatar | 🦄 |
| Parent | Sarah Johnson (sarah.johnson@test.com) |
| Teacher | Ms. Anderson (teacher.anderson@school.com) |
| Games Played | 5 |
| Total XP | 150 |
| Skills | Emotion: 45%, Empathy: 52%, Logic: 30%, Problem-Solving: 38% |
| Patterns | Empathetic Helper, Creative Thinker |

---

## PART 1: Kid Flow Screenshots

### Screenshot 1.1: App Loading Screen
**URL**: `http://localhost:8080/`
**Action**: Fresh page load
**Expected**: Animated loading screen with sparkles and game feel
**Screenshot Name**: `01_loading_screen.png`

```
What to capture:
- Animated loading animation
- pequeMente branding
- Loading progress indicator
```

---

### Screenshot 1.2: FTUE Role Selection
**URL**: `http://localhost:8080/` (after loading)
**Action**: Wait for FTUE to appear (first-time user)
**Expected**: Role selection screen with Kid/Parent/Teacher options
**Screenshot Name**: `02_role_selection.png`

```
What to capture:
- Three role cards (Kid, Parent, Teacher)
- Colorful, child-friendly UI
- Language switcher
```

---

### Screenshot 1.3: Profile Selection
**URL**: Main app after FTUE completion
**Action**: Navigate to profile screen
**Expected**: Profile cards with Emma visible
**Screenshot Name**: `03_profile_selection.png`

```
What to capture:
- Emma's profile card with 🦄 avatar
- "Welcome back" message
- Create new profile option
```

---

### Screenshot 1.4: Emma's Welcome Screen
**Action**: Click on Emma's profile
**Expected**: Welcome message with Emma's name and avatar
**Screenshot Name**: `04_emma_welcome.png`

```
What to capture:
- "Welcome Emma!" message
- 🦄 avatar displayed
- XP and level indicators
- Game options visible
```

---

### Screenshot 1.5: Game Mode Selection
**Action**: Navigate to game selection
**Expected**: Age-appropriate games for 6-9 age group
**Screenshot Name**: `05_game_mode_select.png`

```
What to capture:
- Think & Feel game card
- Logic Detectives card (if visible for age)
- Clock Quest, Spanish Sudoku options
- Age-appropriate filtering applied
```

---

### Screenshot 1.6: Difficulty Selection (Think & Feel)
**Action**: Click "Think & Feel" game
**Expected**: Difficulty selection with Easy highlighted/recommended
**Screenshot Name**: `06_difficulty_select.png`

```
What to capture:
- Easy, Medium, Hard options
- Easy should be recommended for age 6
- Game description
- Player name "Emma" visible
```

---

### Screenshot 1.7: Question Display
**Action**: Select Easy difficulty, start game
**Expected**: First consequence question with scenario and 4 choices
**Screenshot Name**: `07_question_display.png`

```
What to capture:
- Scenario text (age-appropriate)
- 4 choice buttons with emojis
- Timer (if enabled)
- Emma's avatar/name in header
```

---

### Screenshot 1.8: Answer Feedback
**Action**: Select an answer
**Expected**: Consequence feedback with helpfulness indicator
**Screenshot Name**: `08_answer_feedback.png`

```
What to capture:
- Consequence explanation
- Helpfulness emoji (😊/😐/😢)
- "Next Question" or "Continue" button
- Score/progress indicator
```

---

### Screenshot 1.9: Results Screen
**Action**: Complete 5 questions
**Expected**: Score summary with thinking patterns
**Screenshot Name**: `09_results_screen.png`

```
What to capture:
- Total score/XP earned
- Thinking patterns identified
- Helpful choices count
- "Finish" or "Play Again" buttons
```

---

### Screenshot 1.10: Skill Analysis
**Action**: Click "View Skills" or navigate to skills
**Expected**: Cognitive skill breakdown
**Screenshot Name**: `10_skill_analysis.png`

```
What to capture:
- Emotion progress bar
- Empathy progress bar
- Logic progress bar
- Problem-Solving progress bar
- Visual charts/graphs
```

---

## PART 2: Parent Dashboard Screenshots

### Screenshot 2.1: Parent Dashboard Home
**URL**: `http://localhost:8080/parent`
**Action**: Navigate to parent dashboard
**Expected**: Week highlights and child cards
**Screenshot Name**: `11_parent_dashboard_home.png`

```
What to capture:
- Week highlights (Sessions, Play Time, Skills)
- Emma's profile card with recent activity
- Lucas and Mia cards (if multi-child view)
- Navigation tabs
```

---

### Screenshot 2.2: Emma's Analytics
**Action**: Click on Emma's card
**Expected**: Detailed analytics for Emma
**Screenshot Name**: `12_emma_analytics.png`

```
What to capture:
- Cognitive Development section with 4 skill bars
- Thinking Patterns (Empathetic Helper, Creative Thinker)
- Recent Sessions list
- Age-appropriate metrics (no planning time for age 6)
```

---

### Screenshot 2.3: Thinking Patterns
**Action**: Scroll to Thinking Patterns section
**Expected**: Pattern cards with descriptions
**Screenshot Name**: `13_thinking_patterns.png`

```
What to capture:
- "Empathetic Helper" pattern card
- "Creative Thinker" pattern card
- Pattern descriptions
- Trend indicators (improving/stable)
```

---

### Screenshot 2.4: Conversation Starters
**Action**: View Conversation Starters section
**Expected**: AI-generated prompts for parent-child discussion
**Screenshot Name**: `14_conversation_starters.png`

```
What to capture:
- 2-3 conversation prompts
- Age-appropriate language
- Based on Emma's gameplay patterns
```

---

### Screenshot 2.5: Parent Controls
**Action**: Navigate to Settings/Controls
**Expected**: Screen time and game library controls
**Screenshot Name**: `15_parent_controls.png`

```
What to capture:
- Screen time limit setting (30 min for Emma)
- Game library enable/disable toggles
- Content filter options
- Save button
```

---

### Screenshot 2.6: Teacher Connections
**Action**: View Teacher Connections section
**Expected**: Ms. Anderson connection visible
**Screenshot Name**: `16_teacher_connections.png`

```
What to capture:
- Ms. Anderson's card
- "Connected" status badge
- Subject: "EQ & Social-Emotional"
- Assignments from teacher
```

---

### Screenshot 2.7: Report Download
**Action**: Click "Download Report" for Emma
**Expected**: Report generation/download dialog
**Screenshot Name**: `17_report_download.png`

```
What to capture:
- Report preview (if available)
- Download button (PDF/CSV options)
- Date range selector
```

---

## PART 3: Teacher Dashboard Screenshots

### Screenshot 3.1: Teacher Dashboard Home
**URL**: `http://localhost:8080/teacher`
**Action**: Navigate to teacher dashboard
**Expected**: Class pulse metrics and student grid
**Screenshot Name**: `18_teacher_dashboard_home.png`

```
What to capture:
- Class Pulse metrics (struggling, excelling, avg time)
- Student count (5 students)
- Filter/sort options
- Tabs (Students, Assignments, Analytics, Reports)
```

---

### Screenshot 3.2: Student Roster
**Action**: View Students tab
**Expected**: Grid of 5 student cards including Emma
**Screenshot Name**: `19_student_roster.png`

```
What to capture:
- Emma (6) card with 🦄 avatar
- Lucas (9), Mia (13), Noah (7), Olivia (11)
- Status badges (on-track, expert, at-risk)
- Last activity indicators
```

---

### Screenshot 3.3: Emma's Student Card
**Action**: Focus on Emma's card
**Expected**: Detailed student metrics
**Screenshot Name**: `20_emma_student_card.png`

```
What to capture:
- Emma Johnson, age 6, 🦄
- Cognitive score
- EQ score
- Recent activity date
- Status badge
```

---

### Screenshot 3.4: Emma's Detailed Analytics (Teacher View)
**Action**: Click on Emma's card for details
**Expected**: Teacher view of Emma's progress
**Screenshot Name**: `21_emma_teacher_analytics.png`

```
What to capture:
- Cognitive development scores
- Session history
- Assignment completion status
- Performance trends
```

---

### Screenshot 3.5: Assignment Creation
**Action**: Navigate to Assignments tab → Create Assignment
**Expected**: Assignment creation form
**Screenshot Name**: `22_assignment_creation.png`

```
What to capture:
- Title field
- Game selection dropdown
- Question count
- Due date picker
- Student selection (Emma checked)
```

---

### Screenshot 3.6: Active Assignments
**Action**: View Assignments list
**Expected**: List of active assignments
**Screenshot Name**: `23_active_assignments.png`

```
What to capture:
- "Weekly Empathy Challenge" card
- "Ms. Anderson's Special Questions" card
- Due dates
- Completion progress (e.g., 4/5 submitted)
```

---

### Screenshot 3.7: Emma's Submission View
**Action**: Click on "Weekly Empathy Challenge" → Emma's submission
**Expected**: Detailed submission review
**Screenshot Name**: `24_emma_submission.png`

```
What to capture:
- Emma's answers to each question
- Helpfulness ratings
- Time spent per question
- Thinking pattern: "Empathetic Helper"
- Score: 85
```

---

### Screenshot 3.8: Teacher Feedback
**Action**: View/add feedback on Emma's submission
**Expected**: Feedback section with teacher's comments
**Screenshot Name**: `25_teacher_feedback.png`

```
What to capture:
- Feedback text: "Great job, Emma!"
- Emoji: ⭐
- Timestamp
- Edit/delete options
```

---

### Screenshot 3.9: Class Report
**Action**: Navigate to Reports tab → Generate Report
**Expected**: Class performance report
**Screenshot Name**: `26_class_report.png`

```
What to capture:
- Class summary (5/5 = 100% completion)
- Average score
- Top performers (Mia, Lucas, Emma)
- Skill breakdown chart
- Emma's individual section
```

---

### Screenshot 3.10: Report with Emma Highlighted
**Action**: Scroll to Emma's section in report
**Expected**: Emma's individual performance summary
**Screenshot Name**: `27_emma_report_section.png`

```
What to capture:
- Emma Johnson - Score: 85
- Thinking Pattern: Empathetic Helper
- Teacher Feedback: ⭐ "Great job, Emma!"
- Skills demonstrated
```

---

## Screenshot Capture Instructions

### Using Browser DevTools (Chrome/Edge)

1. **Open DevTools**: Press `F12` or `Ctrl+Shift+I`
2. **Open Device Toolbar**: Press `Ctrl+Shift+M`
3. **Set viewport**: 1920x1080 (Desktop) or 375x667 (Mobile)
4. **Capture**: Press `Ctrl+Shift+P` → type "screenshot" → Select "Capture full size screenshot"

### Using Playwright (Automated)

```bash
# Run this command to capture all screenshots automatically
npx playwright test tests/e2e/screenshot-capture.spec.ts
```

### Manual Capture (Windows)

1. Navigate to the page
2. Press `Win + Shift + S` for Snip & Sketch
3. Select area to capture
4. Save to `screenshots/` folder with naming convention

---

## Screenshot Storage Structure

```
pequeMente/
└── screenshots/
    └── 2026-01-26/
        ├── 01_kid_flow/
        │   ├── 01_loading_screen.png
        │   ├── 02_role_selection.png
        │   ├── 03_profile_selection.png
        │   ├── 04_emma_welcome.png
        │   ├── 05_game_mode_select.png
        │   ├── 06_difficulty_select.png
        │   ├── 07_question_display.png
        │   ├── 08_answer_feedback.png
        │   ├── 09_results_screen.png
        │   └── 10_skill_analysis.png
        ├── 02_parent_dashboard/
        │   ├── 11_parent_dashboard_home.png
        │   ├── 12_emma_analytics.png
        │   ├── 13_thinking_patterns.png
        │   ├── 14_conversation_starters.png
        │   ├── 15_parent_controls.png
        │   ├── 16_teacher_connections.png
        │   └── 17_report_download.png
        └── 03_teacher_dashboard/
            ├── 18_teacher_dashboard_home.png
            ├── 19_student_roster.png
            ├── 20_emma_student_card.png
            ├── 21_emma_teacher_analytics.png
            ├── 22_assignment_creation.png
            ├── 23_active_assignments.png
            ├── 24_emma_submission.png
            ├── 25_teacher_feedback.png
            ├── 26_class_report.png
            └── 27_emma_report_section.png
```

---

## Verification Checklist

### Emma's Data Consistency Across Dashboards

| Data Point | Kid View | Parent View | Teacher View | Match? |
|------------|----------|-------------|--------------|--------|
| Name | Emma | Emma Johnson | Emma Johnson | ☐ |
| Age | 6 | 6 years | 6 | ☐ |
| Avatar | 🦄 | 🦄 | 🦄 | ☐ |
| Games Played | 5 | 5 sessions | 5 | ☐ |
| Total XP | 150 | 150 XP | - | ☐ |
| Empathy Score | - | 52% | Cognitive: varies | ☐ |
| Thinking Pattern | "Empathetic Helper" | "Empathetic Helper" | "Empathetic Helper" | ☐ |
| Last Assignment | - | Weekly Empathy | Weekly Empathy | ☐ |
| Assignment Score | 85 | 85 | 85 | ☐ |
| Teacher Feedback | - | ⭐ "Great job!" | ⭐ "Great job!" | ☐ |

---

## Sign-Off

| Role | Name | Screenshots Verified | Date |
|------|------|---------------------|------|
| QA | | ☐ All 27 screenshots captured | |
| Dev | | ☐ Data consistency verified | |
| PO | | ☐ UI approved for release | |

---

**Document End**
