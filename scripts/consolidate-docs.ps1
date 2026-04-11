#!/usr/bin/env pwsh
# consolidate-docs.ps1
# Consolidates ALL documentation into doc/ (the single source of truth)
# Archives obsolete/historical docs to doc/archive/
# Eliminates docs/ directory

$root = "C:\Users\Manoj.Singh\IdeaProjects\pequeMente"
$docDir = "$root\doc"
$archiveDir = "$root\doc\archive"

# ── Setup ──────────────────────────────────────────────────────────────────
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
Write-Host "`n=== PequeMente Doc Consolidation ===" -ForegroundColor Cyan
Write-Host "Target: $docDir"
Write-Host "Archive: $archiveDir`n"

function Move-ToDoc($src) {
    if (Test-Path $src) {
        $name = Split-Path $src -Leaf
        $dest = "$docDir\$name"
        if (Test-Path $dest) {
            # Conflict — archive the incoming one with a prefix
            $archDest = "$archiveDir\DUP_$name"
            Move-Item -Force -Path $src -Destination $archDest
            Write-Host "  [DUP→archive] $name" -ForegroundColor Yellow
        } else {
            Move-Item -Force -Path $src -Destination $dest
            Write-Host "  [→doc/] $name" -ForegroundColor Green
        }
    }
}

function Move-ToArchive($src) {
    if (Test-Path $src) {
        $name = Split-Path $src -Leaf
        $dest = "$archiveDir\$name"
        if (Test-Path $dest) {
            $dest = "$archiveDir\DUP2_$name"
        }
        Move-Item -Force -Path $src -Destination $dest
        Write-Host "  [→archive] $name" -ForegroundColor DarkGray
    }
}

# ── STEP 1: Archive root-level fix/status/phase-complete docs ─────────────
Write-Host "--- Step 1: Archive obsolete root-level docs ---" -ForegroundColor Magenta

$rootArchive = @(
    # Bug-fix write-ups (one-time, done)
    "API_LOOP_FIX.md", "FINAL_API_LOOP_FIX.md", "DEMO_KID_FIX.md",
    "EMAIL_ALREADY_IN_USE_FIX.md", "FIRESTORE_USER_DOC_FIX.md", "FIX_SUMMARY.md",
    "STARTUP_REFRESH_FIX.md", "DEMO_PROFILE_FIX_SUMMARY.md",
    # Implementation/status summaries
    "IMPLEMENTATION_SUMMARY.md", "EXECUTIVE_REFACTORING_SUMMARY.md", "EXECUTIVE_SUMMARY.md",
    "SESSION_SUMMARY.md", "SOLUTION_COMPLETE.md", "FINAL_STATUS.md",
    # Completed redesigns
    "CHILD_SETTINGS_REDESIGN_COMPLETE.md", "CONFIGURATION_CENTRALIZATION_COMPLETE.md",
    "SANTA_MOBILE_ENHANCEMENTS_COMPLETE.md", "SANTA_TIMER_IMPLEMENTATION.md",
    "TEACHER_DASHBOARD_COMPLETE.md", "TEACHER_QUESTION_FRAMEWORK_COMPLETE.md",
    # Phased delivery docs (phases done)
    "PHASE1-parent-ftue.md", "PHASE2-kid-profiles.md", "PHASE3-teacher-ftue.md",
    "PHASE4-compliance.md", "PHASE5-mobile-sync.md", "STAGE_1_PROGRESS.md",
    "PRODUCTION_RELEASE_v1.md",
    # Forgot-pin one-off
    "FORGOT_PIN_ARCHITECTURE_DIAGRAMS.md", "FORGOT_PIN_IMPLEMENTATION.md",
    "FORGOT_PIN_QUICK_REFERENCE.md", "FORGOT_PIN_SUMMARY.md",
    # FTUE versioned drafts
    "FTUE-FLOW-VISUAL.md", "FTUE-JOURNEY-CORRECTED.md", "FTUE-plan.md", "FTUE-UPDATE-SUMMARY.md",
    # Doc-about-docs (meta, not engineering)
    "DOCUMENTATION_CREATION_SUMMARY.md", "DOCUMENTATION_INDEX.md", "DOCUMENTATION_VISUAL_OVERVIEW.md",
    # QA one-offs
    "PROFILE_LIFECYCLE_E2E_TEST.md", "QA_DUPLICATE_PROFILE_FIX.md",
    # Config change tracking (done)
    "CONFIGURATION_MANAGEMENT.md", "CLOCK_MODULE_MERGE_PLAN.md",
    # Testing superseded by TEST_BIBLE
    "TESTING_INSTRUCTIONS.md", "TESTING_INSTRUCTIONS_FINAL.md", "TECHNICAL_DOCS.md",
    # Root-level DUPLICATES of doc/ files (doc/ version is authoritative)
    "MASTER_DESIGN_FRAMEWORK.md", "SELF_COMPARISON_SYSTEM.md", "ARCHITECT.md"
)

foreach ($f in $rootArchive) { Move-ToArchive "$root\$f" }

# ── STEP 2: Move active root docs → doc/ ──────────────────────────────────
Write-Host "`n--- Step 2: Move active root docs → doc/ ---" -ForegroundColor Magenta

$rootToDoc = @(
    "DESIGN_SYSTEM.md",
    "LANGUAGEBEE_ARCHITECTURE.md",
    "MULTI_PROFILE_ADAPTIVE_SYSTEM.md",
    "SKILL_BASED_QUESTION_SYSTEM.md",
    "SQL_ARCHITECTURE_REVIEW.md",
    "ADMIN_CONTENT_GUIDE.md",
    "QUESTION_BANK_GUIDE.md",
    "COMPLETE_TESTING_GUIDE.md",
    "E2E_QA_TEST_PLAN.md",
    "QA_TESTING_CHECKLIST.md",
    "TESTING_PLAN.md",
    "USER_GUIDE.md",
    "TEACHER_QUESTION_CREATION_GUIDE.md",
    "DEPLOYMENT_CHECKLIST.md",
    "DOCKER-EMULATOR-README.md",
    "MASTER_VERIFICATION_CHECKLIST.md"
)

foreach ($f in $rootToDoc) { Move-ToDoc "$root\$f" }

# ── STEP 3: Move root misc reference files → doc/ ─────────────────────────
Write-Host "`n--- Step 3: Move root misc reference files → doc/ ---" -ForegroundColor Magenta

$rootMiscToDoc = @(
    "Age Based Skills and Desgin.txt",
    "Complete Age-Specific Design Rules (Ages 3-17)",
    "Complete Technical Data Models (All Storage Schemas)",
    "FAQ for Your Team",
    "Marketing Playbook (Messaging by Audience)",
    "Monetization Strategy (All Tiers Defined)",
    "Rule Engine Algorithms (with Working Pseudocode)",
    "UX Design Specification.txt",
    "UX Design Specification2.txt"
)

foreach ($f in $rootMiscToDoc) { Move-ToDoc "$root\$f" }

# Archive old design review files and santa game assets
Move-ToArchive "$root\master desgin review 25 jan.txt"
Move-ToArchive "$root\santa"
Move-ToArchive "$root\santa rule"

# ── STEP 4: Move docs/ active files → doc/ ────────────────────────────────
Write-Host "`n--- Step 4: Move docs/ active files → doc/ ---" -ForegroundColor Magenta

$docsToDoc = @(
    "ARCHITECTURE_MODULAR.md",
    "CHILD_SAFETY_POLICY.md",
    "CONSEQUENCE_QUESTIONS_TECHNICAL.md",
    "DEPLOYMENT_GUIDE_NETLIFY_HOSTINGER.md",
    "FEATURE_TO_DOMAIN_WEIGHT_MATRIX.md",
    "FIREBASE_READ_WRITE_AUDIT.md",
    "FTUE_ROUTING_ARCHITECTURE.md",
    "HOSTINGER_DEPLOYMENT.md",
    "HOSTINGER_WEB_PREMIUM_NODE_DEPLOYMENT.md",
    "KID_THEMES.md",
    "LOGIC_DETECTIVES_SCENARIOQUESTIONS_PLAN.md",
    "PARENT_DASHBOARD_GAME_SKILL_MAPPING.md",
    "PEQUEMENTE_ARCHITECTURE_DIAGRAMS.md",
    "PREMIUM_GAME_UI_STRATEGY.md",
    "REPO_STRUCTURE_AND_CLEAN_ARCHITECTURE.md",
    "SCENARIOQUESTIONS_TECHNICAL.md",
    "STUDENT_PERFORMANCE_PATTERNS.md",
    "UX_SPEC_IMPLEMENTATION_NOTES.md"
)

foreach ($f in $docsToDoc) { Move-ToDoc "$root\docs\$f" }

# ── STEP 5: Archive docs/ stale files ─────────────────────────────────────
Write-Host "`n--- Step 5: Archive docs/ stale files ---" -ForegroundColor Magenta

$docsToArchive = @(
    # Santa game (holiday one-off)
    "SANTA_DELIVERY_GAME_DESIGN.md",
    "SANTA_GAME_OVERVIEW.md",
    "SANTA_GAME_RULE_ENGINE_AUDIT.md",
    "SANTA_PRD_ALIGNMENT_REPORT.md",
    # Teacher dashboard tracking (done, superseded by code)
    "TEACHER_DASHBOARD_IMPLEMENTATION_STATUS.md",
    "TEACHER_DASHBOARD_PLAN.md",
    "TEACHER_DASHBOARD_QA_REPORT.md",
    "TEACHER_DASHBOARD_QUICK_SUMMARY.md",
    # ThinkFeel modularization (phase complete)
    "THINKFEEL_MODULARIZATION_CHECKLIST.md",
    "MODULARIZATION_CHECKLIST_THINKFEEL.md",
    # Worklog/progress (historical)
    "translation-uploader-worklog.md",
    "dev-progress.md",
    # Superseded by newer version in doc/
    "PHASE_3_CONSEQUENCE_QUESTIONS.md",
    "REFLECTION_GATE_SPECIFICATION.md"
)

foreach ($f in $docsToArchive) { Move-ToArchive "$root\docs\$f" }

# Move the old docs/archive/ARCHIVE_INDEX.md
Move-ToArchive "$root\docs\archive\ARCHIVE_INDEX.md"

# ── STEP 6: Remove empty docs/ directory ──────────────────────────────────
Write-Host "`n--- Step 6: Remove docs/ ---" -ForegroundColor Magenta

$remainingInDocs = Get-ChildItem -Path "$root\docs" -Recurse -File -ErrorAction SilentlyContinue
if ($remainingInDocs) {
    Write-Host "  [WARN] docs/ still has files — NOT removing:" -ForegroundColor Yellow
    $remainingInDocs | ForEach-Object { Write-Host "    $_" -ForegroundColor Yellow }
} else {
    Remove-Item -Recurse -Force "$root\docs"
    Write-Host "  [✓] docs/ removed" -ForegroundColor Green
}

# ── Summary ────────────────────────────────────────────────────────────────
Write-Host "`n=== Done ===" -ForegroundColor Cyan
Write-Host "doc/        → $(( Get-ChildItem -Path $docDir -File | Measure-Object).Count) files"
Write-Host "doc/archive → $(( Get-ChildItem -Path $archiveDir -File | Measure-Object).Count) files"
$remainingRootMd = Get-ChildItem -Path $root -MaxDepth 1 -Filter "*.md" | Where-Object { $_.Name -ne "README.md" }
if ($remainingRootMd) {
    Write-Host "`n[WARN] Remaining root .md (not moved):" -ForegroundColor Yellow
    $remainingRootMd | ForEach-Object { Write-Host "  $($_.Name)" }
}

