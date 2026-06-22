# Project Folder Structure

Below is the current project folder structure based on the workspace snapshot.

```
think-feel-play/
├─ INTELLIGENCE_REPORT_AGE_BANDS.md
├─ INTELLIGENCE_REPORT_AI_CONTENT_GENERATION.md
├─ INTELLIGENCE_REPORT_AI_READINESS.md
├─ INTELLIGENCE_REPORT_ECOSYSTEM.md
├─ INTELLIGENCE_REPORT_EXECUTIVE_SUMMARY.md
├─ INTELLIGENCE_REPORT_LANGUAGEBEE.md
├─ INTELLIGENCE_REPORT_MOBILE.md
├─ INTELLIGENCE_REPORT_MODULES.md
# Project Folder Structure

This file shows the current project folder structure with expanded folders you requested.

```
think-feel-play/
├─ INTELLIGENCE_REPORT_AGE_BANDS.md
├─ INTELLIGENCE_REPORT_AI_CONTENT_GENERATION.md
├─ INTELLIGENCE_REPORT_AI_READINESS.md
├─ INTELLIGENCE_REPORT_ECOSYSTEM.md
├─ INTELLIGENCE_REPORT_EXECUTIVE_SUMMARY.md
├─ INTELLIGENCE_REPORT_LANGUAGEBEE.md
├─ INTELLIGENCE_REPORT_MOBILE.md
├─ INTELLIGENCE_REPORT_MODULES.md
├─ INTELLIGENCE_REPORT_REFLECTION.md
├─ INTELLIGENCE_REPORT_SANTA_DELIVERY.md
├─ INTELLIGENCE_REPORT_STRATEGY.md
├─ INTELLIGENCE_REPORT_TESTING.md
├─ INTELLIGENCE_REPORT_TOWER_HANOI.md
├─ INTELLIGENCE_REPORT_YOGA_REGULATION.md
├─ README.md
├─ package.json
├─ playwright.config.ts
├─ pnpm-workspace.yaml
├─ tsconfig.json
├─ vercel.json
├─ vitest.config.ts
├─ STEP_0_AUDIT_FINAL_REPORT.md
├─ STEP_0_AUDIT_REPORT.md
├─ api/
│  ├─ admin-audit-log.ts
│  ├─ admin-feature-flags.ts
│  ├─ admin-orgs.ts
│  ├─ admin-schools.ts
│  ├─ admin-users.ts
│  ├─ analytics-reads.ts
│  ├─ assignments.ts
│  ├─ classes-reads.ts
│  ├─ consent-accept.ts
│  ├─ consent-pending.ts
│  ├─ dashboard-eq.ts
│  ├─ demo-analytics-event.ts
│  ├─ demo-session-convert.ts
│  ├─ demo-session-lookup.ts
│  ├─ demo-session-start.ts
│  ├─ demo-session-update.ts
│  ├─ eq-questions.ts
│  ├─ ftue-kid.ts
│  ├─ ftue-parent.ts
│  ├─ ftue-sync.ts
│  ├─ ftue-teacher.ts
│  ├─ languagebee-assignments.ts
│  ├─ languagebee-custom-words.ts
│  ├─ languagebee-schedules.ts
│  ├─ languagebee-sessions.ts
│  ├─ mastery-child.ts
│  ├─ mastery-class.ts
│  ├─ orgs-reads.ts
│  ├─ parent-consent.ts
│  ├─ parent-pin.ts
│  ├─ profiles-create.ts
│  ├─ profiles-stats.ts
│  ├─ question-sets.ts
│  ├─ questions-custom.ts
│  ├─ questions-pool.ts
│  ├─ README.md
│  ├─ register-session.ts
│  ├─ schools-reads.ts
│  ├─ session-end.ts
│  ├─ session-heartbeat.ts
│  ├─ translate.ts
│  ├─ user-preferences.ts
│  ├─ users-analytics.ts
│  └─ _lib/
├─ apps/
│  └─ web/
│     ├─ components.json
│     ├─ eslint.config.js
│     ├─ index.html
│     ├─ package-lock.json
│     ├─ package.json
│     ├─ postcss.config.js
│     ├─ public/
│     │  ├─ assets/
│     │  ├─ embedded-games/
│     │  ├─ favicon.ico
│     │  ├─ kid-thinking-os.html
│     │  ├─ manifest.json
│     │  ├─ modules-guide.html
│     │  ├─ placeholder.svg
│     │  ├─ robots.txt
│     │  ├─ sitemap.xml
│     │  ├─ sw.js
│     │  └─ _redirects
│     ├─ src/
│     │  ├─ api/
│     │  ├─ App.css
│     │  ├─ App.tsx
│     │  ├─ bootstrap.ts
│     │  ├─ components/
│     │  │  ├─ admin/
│     │  │  ├─ auth/
│     │  │  ├─ dashboard/
│     │  │  ├─ debug/
│     │  │  ├─ demo/
│     │  │  ├─ ftue/
│     │  │  ├─ game/
│     │  │  │  ├─ buildThinkFeelShellProps.tsx
│     │  │  │  ├─ ChildFirstSessionFlow.tsx
│     │  │  │  ├─ ChildProfileSelector.tsx
│     │  │  │  ├─ clock-master/
│     │  │  │  ├─ ComingSoonCard.tsx
│     │  │  │  ├─ Confetti.tsx
│     │  │  │  ├─ ConsequenceCard.tsx
│     │  │  │  ├─ ContactWall.tsx
│     │  │  │  ├─ creative-lab/
│     │  │  │  ├─ DifficultySelect.tsx
│     │  │  │  ├─ domain/
│     │  │  │  ├─ FeedbackOverlay.tsx
│     │  │  │  ├─ FloatingElements.tsx
│     │  │  │  ├─ focus-arena/
│     │  │  │  ├─ game-results/
│     │  │  │  ├─ GameControls.tsx
│     │  │  │  ├─ GameLoadingScreen.tsx
│     │  │  │  ├─ GameModeSelect.tsx
│     │  │  │  ├─ GameNavigation.tsx
│     │  │  │  ├─ GameResults.tsx
│     │  │  │  ├─ hooks/
│     │  │  │  ├─ hora-espanola/
│     │  │  │  ├─ infra/
│     │  │  │  ├─ languagebee/
│     │  │  │  ├─ LanguageSelector.tsx
│     │  │  │  ├─ LanguageSwitcherFloat.tsx
│     │  │  │  ├─ Leaderboard.tsx
│     │  │  │  ├─ LearningHistoryPanel.tsx
│     │  │  │  ├─ lego/
│     │  │  │  ├─ logic-detectives/
│     │  │  │  ├─ ParentInsightsCard.tsx
│     │  │  │  ├─ player/
│     │  │  │  ├─ PlayerProfile.tsx
│     │  │  │  ├─ PuzzleCompletionReflection.tsx
│     │  │  │  ├─ quest-builder/
│     │  │  │  ├─ QuestionCard.tsx
│     │  │  │  ├─ RealWorldActivityBridge.tsx
│     │  │  │  ├─ reflection/
│     │  │  │  ├─ ReflectionGate.tsx
│     │  │  │  ├─ regulation/
│     │  │  │  ├─ renderThinkFeelGuardView.tsx
│     │  │  │  ├─ RoundReview.tsx
│     │  │  │  ├─ routes/
│     │  │  │  ├─ santa-delivery/
│     │  │  │  ├─ ScenarioCard.tsx
│     │  │  │  ├─ ScoreBoard.tsx
│     │  │  │  ├─ SessionPauseScreen.tsx
│     │  │  │  ├─ SkillAnalysis.tsx
│     │  │  │  ├─ SkillTree.tsx
│     │  │  │  ├─ SoundOnboardingDialog.tsx
│     │  │  │  ├─ Sparkles.tsx
│     │  │  │  ├─ SuccessAnimation.tsx
│     │  │  │  ├─ sudoku/
│     │  │  │  ├─ SudokuGame.tsx
│     │  │  │  ├─ SudokuResults.tsx
│     │  │  │  ├─ think-feel/
│     │  │  │  ├─ thinkFeelGame.constants.ts
│     │  │  │  ├─ ThinkFeelGame.tsx
│     │  │  │  ├─ ThinkFeelGameChrome.tsx
│     │  │  │  ├─ ThinkFeelGameShell.tsx
│     │  │  │  ├─ ThinkFeelGameView.tsx
│     │  │  │  ├─ time-quest/
│     │  │  │  ├─ tower-hanoi/
│     │  │  │  ├─ UnifiedDifficultySelect.tsx
│     │  │  │  ├─ VoiceButton.tsx
│     │  │  │  ├─ WelcomeScreen.tsx
│     │  │  │  ├─ yoga/
│     │  │  │  ├─ YogaGame.tsx
│     │  │  │  ├─ _platform/
│     │  │  │  └─ __tests__/
│     │  ├─ config/
│     │  ├─ constants/
│     │  ├─ content/
│     │  ├─ contexts/
│     │  ├─ data/
│     │  ├─ hooks/
│     │  ├─ i18n/
│     │  ├─ index.css
│     │  ├─ infra/
│     │  ├─ lib/
│     │  ├─ locales/
│     │  ├─ main.tsx
│     │  ├─ modules/
│     │  │  └─ kid-theme/
│     │  ├─ pages/
│     │  │  ├─ AppDemo.tsx
│     │  │  ├─ AuthCallbackCard.tsx
│     │  │  ├─ AuthCallbackPage.tsx
│     │  │  ├─ BillingPage.tsx
│     │  │  ├─ BillingSuccessPage.tsx
│     │  │  ├─ ClockTestHarness.tsx
│     │  │  ├─ FTUE.tsx
│     │  │  ├─ FTUEDemo.tsx
│     │  │  ├─ Index.tsx
│     │  │  ├─ LoginPage.tsx
│     │  │  ├─ NotFound.tsx
│     │  │  ├─ OrgAdminPage.tsx
│     │  │  ├─ ParentEQUploadPage.tsx
│     │  │  ├─ PrivacyDemo.tsx
│     │  │  ├─ SharedGamePage.tsx
│     │  │  ├─ SharedGamesHub.tsx
│     │  │  ├─ SkillTreeDemo.tsx
│     │  │  ├─ SystemAdminPage.tsx
│     │  │  ├─ ThemeShowcase.tsx
│     │  │  ├─ VerifyParentPage.tsx
│     │  │  └─ __tests__/
│     │  ├─ services/
│     │  ├─ styles/
│     │  └─ utils/
│     ├─ tailwind.config.ts
│     ├─ tsconfig.app.json
│     ├─ tsconfig.json
│     ├─ tsconfig.node.json
│     ├─ vite.config.ts
│     ├─ vitest.config.ts
│     └─ vitest.setup.ts
├─ doc/
│  ├─ AGE_COGNITIVE_PROFILES.md
│  ├─ ARCHITECT.md
│  ├─ BLOOM_TAXONOMY_LAYER.md
│  ├─ CLOUD_FIRST_FTUE_ARCHITECTURE.md
│  ├─ DOMAIN_CONSTANTS_ARCHITECTURE.md
│  ├─ EQ_CONTENT_GENERATION_GUIDE.md
│  ├─ EQ_QUESTION_UPLOAD_ARCHITECTURE.md
│  ├─ FRONTEND_BACKEND_COMMUNICATION.md
│  ├─ INDEX.md
│  ├─ PARENT_DASHBOARD_SPEC.md
│  ├─ PEDAGOGY_REFERENCE.md
│  ├─ PERSONA_PARENT_DASHBOARD.md
│  ├─ PERSONA_TEACHER_DASHBOARD.md
│  ├─ PLATFORM_OVERVIEW.md
│  ├─ QUESTION_SET_ARCHITECTURE.md
│  └─ ...
├─ e2e/
│  └─ demo-migration.spec.ts
├─ packages/
│  ├─ analytics/
│  ├─ config/
│  ├─ content/
│  ├─ pedagogy/
│  │  ├─ package.json
│  │  ├─ src/
│  │  ├─ tsconfig.json
│  │  └─ vitest.config.ts
│  └─ shared/
│     ├─ package.json
│     ├─ src/
│     │  ├─ decorators/
│     │  ├─ di/
│     │  ├─ index.ts
│     │  ├─ infra/
│     │  ├─ ports/
│     │  ├─ repositories/
│     │  ├─ schemas/
│     │  ├─ tenant/
│     │  ├─ testing/
│     │  └─ types/
│     ├─ tsconfig.json
│     └─ vitest.config.ts
├─ scripts/
├─ src/
│  └─ config/
├─ supabase/
└─ (other files/folders may exist)
```

If you want a further expansion (for example `apps/web/src/components/game/think-feel` or `packages/shared/src/ports`), tell me which folder to expand next and I'll add it.
│     │  │  │  ├─ domain/
│     │  │  │  ├─ FeedbackOverlay.tsx
│     │  │  │  ├─ FloatingElements.tsx
│     │  │  │  ├─ focus-arena/
│     │  │  │  ├─ game-results/
│     │  │  │  ├─ GameControls.tsx
│     │  │  │  ├─ GameLoadingScreen.tsx
│     │  │  │  ├─ GameModeSelect.tsx
│     │  │  │  ├─ GameNavigation.tsx
│     │  │  │  ├─ GameResults.tsx
│     │  │  │  ├─ hooks/
│     │  │  │  ├─ hora-espanola/
│     │  │  │  ├─ infra/
│     │  │  │  ├─ languagebee/
│     │  │  │  ├─ LanguageSelector.tsx
│     │  │  │  ├─ LanguageSwitcherFloat.tsx
│     │  │  │  ├─ Leaderboard.tsx
│     │  │  │  ├─ LearningHistoryPanel.tsx
│     │  │  │  ├─ lego/
│     │  │  │  ├─ logic-detectives/
│     │  │  │  ├─ ParentInsightsCard.tsx
│     │  │  │  ├─ player/
│     │  │  │  ├─ PlayerProfile.tsx
│     │  │  │  ├─ PuzzleCompletionReflection.tsx
│     │  │  │  ├─ quest-builder/
│     │  │  │  ├─ QuestionCard.tsx
│     │  │  │  ├─ RealWorldActivityBridge.tsx
│     │  │  │  ├─ reflection/
│     │  │  │  ├─ ReflectionGate.tsx
│     │  │  │  ├─ regulation/
│     │  │  │  ├─ renderThinkFeelGuardView.tsx
│     │  │  │  ├─ RoundReview.tsx
│     │  │  │  ├─ routes/
│     │  │  │  ├─ santa-delivery/
│     │  │  │  ├─ ScenarioCard.tsx
│     │  │  │  ├─ ScoreBoard.tsx
│     │  │  │  ├─ SessionPauseScreen.tsx
│     │  │  │  ├─ SkillAnalysis.tsx
│     │  │  │  ├─ SkillTree.tsx
│     │  │  │  ├─ SoundOnboardingDialog.tsx
│     │  │  │  ├─ Sparkles.tsx
│     │  │  │  ├─ SuccessAnimation.tsx
│     │  │  │  ├─ sudoku/
│     │  │  │  ├─ SudokuGame.tsx
│     │  │  │  ├─ SudokuResults.tsx
│     │  │  │  ├─ think-feel/
│     │  │  │  ├─ thinkFeelGame.constants.ts
│     │  │  │  ├─ ThinkFeelGame.tsx
│     │  │  │  ├─ ThinkFeelGameChrome.tsx
│     │  │  │  ├─ ThinkFeelGameShell.tsx
│     │  │  │  ├─ ThinkFeelGameView.tsx
│     │  │  │  ├─ time-quest/
│     │  │  │  ├─ tower-hanoi/
│     │  │  │  ├─ UnifiedDifficultySelect.tsx
│     │  │  │  ├─ VoiceButton.tsx
│     │  │  │  ├─ WelcomeScreen.tsx
│     │  │  │  ├─ yoga/
│     │  │  │  ├─ YogaGame.tsx
│     │  │  │  ├─ _platform/
│     │  │  │  └─ __tests__/
│     │  ├─ config/
│     │  ├─ constants/
│     │  ├─ content/
│     │  ├─ contexts/
│     │  ├─ data/
│     │  ├─ hooks/
│     │  ├─ i18n/
│     │  ├─ index.css
│     │  ├─ infra/
│     │  ├─ lib/
│     │  ├─ locales/
│     │  ├─ main.tsx
│     │  ├─ modules/
│     │  │  └─ kid-theme/
│     │  ├─ pages/
│     │  │  ├─ AppDemo.tsx
│     │  │  ├─ AuthCallbackCard.tsx
│     │  │  ├─ AuthCallbackPage.tsx
│     │  │  ├─ BillingPage.tsx
│     │  │  ├─ BillingSuccessPage.tsx
│     │  │  ├─ ClockTestHarness.tsx
│     │  │  ├─ FTUE.tsx
│     │  │  ├─ FTUEDemo.tsx
│     │  │  ├─ Index.tsx
│     │  │  ├─ LoginPage.tsx
│     │  │  ├─ NotFound.tsx
│     │  │  ├─ OrgAdminPage.tsx
│     │  │  ├─ ParentEQUploadPage.tsx
│     │  │  ├─ PrivacyDemo.tsx
│     │  │  ├─ SharedGamePage.tsx
│     │  │  ├─ SharedGamesHub.tsx
│     │  │  ├─ SkillTreeDemo.tsx
│     │  │  ├─ SystemAdminPage.tsx
│     │  │  ├─ ThemeShowcase.tsx
│     │  │  ├─ VerifyParentPage.tsx
│     │  │  └─ __tests__/
│     │  ├─ services/
│     │  ├─ styles/
│     │  └─ utils/
│     ├─ tailwind.config.ts
│     ├─ tsconfig.app.json
│     ├─ tsconfig.json
│     ├─ tsconfig.node.json
│     ├─ vite.config.ts
│     ├─ vitest.config.ts
│     └─ vitest.setup.ts
├─ doc/
│  ├─ AGE_COGNITIVE_PROFILES.md
│  ├─ ARCHITECT.md
│  ├─ BLOOM_TAXONOMY_LAYER.md
│  ├─ CLOUD_FIRST_FTUE_ARCHITECTURE.md
│  ├─ DOMAIN_CONSTANTS_ARCHITECTURE.md
│  ├─ EQ_CONTENT_GENERATION_GUIDE.md
│  ├─ EQ_QUESTION_UPLOAD_ARCHITECTURE.md
│  ├─ FRONTEND_BACKEND_COMMUNICATION.md
│  ├─ INDEX.md
│  ├─ PARENT_DASHBOARD_SPEC.md
│  ├─ PEDAGOGY_REFERENCE.md
│  ├─ PERSONA_PARENT_DASHBOARD.md
│  ├─ PERSONA_TEACHER_DASHBOARD.md
│  ├─ PLATFORM_OVERVIEW.md
│  ├─ QUESTION_SET_ARCHITECTURE.md
│  └─ ...
├─ e2e/
│  └─ demo-migration.spec.ts
├─ packages/
│  ├─ analytics/
│  ├─ config/
│  ├─ content/
│  ├─ pedagogy/
│  │  ├─ package.json
│  │  ├─ src/
│  │  ├─ tsconfig.json
│  │  └─ vitest.config.ts
│  └─ shared/
│     ├─ package.json
│     ├─ src/
│     │  ├─ decorators/
│     │  ├─ di/
│     │  ├─ index.ts
│     │  ├─ infra/
│     │  ├─ ports/
│     │  ├─ repositories/
│     │  ├─ schemas/
│     │  ├─ tenant/
│     │  ├─ testing/
│     │  └─ types/
│     ├─ tsconfig.json
│     └─ vitest.config.ts
├─ scripts/
├─ src/
│  └─ config/
├─ supabase/
└─ (other files/folders may exist)
```

If you want a more detailed tree (including contents of `apps/web`, `packages`, or `src`), tell me which folders to expand and I'll add them.
