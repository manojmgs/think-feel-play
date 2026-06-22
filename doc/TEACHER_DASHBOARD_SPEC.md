# 👩‍🏫 TEACHER DASHBOARD SPECIFICATION

**Version:** 1.0 | **Created:** Feb 1, 2026 | **Layer 5 — Doc #13**

Complete teacher dashboard spec for class-level cognitive insights, assignments, and IEP evidence.

**KEY COMPONENTS:**
- Class Heatmap: 30 students × 6 pillars, color-coded (🟢 mastered, 🟡 in-progress, 🔴 struggling)
- Student Detail View: Full profile, pillar breakdown, recent activity, teacher notes
- Assignment System: Create targeted assignments for individuals or groups, track completion
- Teacher Alerts: 6 alert types (struggling, ready-for-more, inactive, outliers, class-wide gaps)
- IEP Evidence Export: PDF/Excel reports with growth charts, mastered skills, recommendations
- Class Progress Reports: Aggregate view, distribution (excelling/on-track/needs-support)
- Comparison Tools: Class vs national average (Premium feature)

**ALERT TYPES:**
- Struggling: < 40% mastery for 3+ sessions → Assign remedial challenges
- Ready for More: ≥ 90% mastery → Assign advanced challenges
- Inactive: No session in 7+ days → Send parent reminder
- Outlier (Low/High): 2 std dev from class avg → Schedule check-in or enrichment
- Class-Wide Gap: 70%+ struggling with same sub-skill → Plan whole-class lesson

**ASSIGNMENT WORKFLOW:**
1. Select students (individual or group)
2. Choose game mode + sub-skills + difficulty
3. Set due date
4. Track completion (completed/in-progress)
5. View detailed results per student

For complete implementation details, reference this doc + ARCHITECT.md v3.0.
