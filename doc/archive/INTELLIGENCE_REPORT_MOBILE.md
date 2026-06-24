# Mobile Readiness Audit

## Part of: PequeMente Platform Intelligence Report  
**Date:** May 27, 2026

---

## 1. MOBILE-FIRST ASSESSMENT

### Architecture Review

| Factor | Status | Score | Notes |
|--------|--------|:-----:|-------|
| Responsive Design | ✅ Designed | 6/10 | Tailwind + age-adaptive sizing, but not battle-tested |
| Touch Targets | ✅ Specified | 8/10 | 60px (ages 3-5), 48px (ages 5-7), standard 44px (8+) |
| Offline-First | ✅ Implemented | 9/10 | localStorage→IndexedDB→SyncQueue — production-grade |
| TTS Integration | ✅ Implemented | 7/10 | Web Speech API — device-dependent quality |
| Bundle Size | ⚠️ Unknown | 4/10 | Single SPA with all modules — no lazy loading strategy documented |
| Animation Performance | ⚠️ Unknown | 5/10 | AnimatePresence (Framer Motion) — heavy for low-end devices |
| Low-End Android | ⚠️ Not tested | 3/10 | No performance budget defined |
| PWA Support | ⚠️ Partial | 5/10 | Offline works, but no service worker, manifest, or install prompt |
| Battery Impact | 🚫 Not measured | 2/10 | TTS + animations + IndexedDB writes unknown |
| Memory Usage | 🚫 Not measured | 3/10 | React SPA with state across 6+ contexts |

**Overall Mobile Readiness Score: 5.2/10**

---

## 2. TOUCH & INTERACTION ANALYSIS

### Touch Target Compliance

```
AGE 3-5 (Fat Fingers):
├── Required: 60×60px minimum ✅ (documented in MODULE_BIBLE)
├── Spacing: 12px between targets (prevents accidental taps)
├── Drag-drop: Simple, large zones
├── Gestures: Tap only (no swipe, pinch, long-press)
└── Risk: Actual implementation may not enforce pixel minimums

AGE 5-7 (Developing Fine Motor):
├── Required: 48×48px minimum ✅
├── Spacing: 8px between targets
├── Drag-drop: More precise zones allowed
├── Gestures: Tap + simple drag
└── Risk: Sentence building in LanguageBee may have small targets

AGE 8-10 (Standard Touch):
├── Required: 44×44px (WCAG standard)
├── Gestures: Full tap, drag, scroll
├── Text input: Short responses
└── Risk: Multi-step interactions may be complex on phone

AGE 11-17 (Adult-Like):
├── Standard mobile interaction patterns
├── Full keyboard input
├── Complex UI navigation
└── Risk: Desktop-designed dashboards on mobile
```

### Thumb Zone Analysis

```
Portrait Mode — Thumb Reach Zones:
┌─────────────────────┐
│                     │  ← HARD to reach (avoid primary actions)
│   Status / Info     │
│                     │
├─────────────────────┤
│                     │  ← MODERATE reach
│   Content Display   │
│   (Questions/       │
│    Scenarios)       │
│                     │
├─────────────────────┤
│                     │  ← EASY reach (primary actions HERE)
│   Choice Buttons    │
│   Navigation        │
│   Next/Continue     │
└─────────────────────┘
```

**Assessment:**
- Question display at top, choices at bottom = CORRECT for thumb ergonomics
- Navigation and action buttons should be in lower 40% of screen
- Reflection gate stages should stack vertically with actions at bottom
- **Gap:** No documentation of thumb-zone awareness in component design guidelines

---

## 3. PERFORMANCE RISK ANALYSIS

### Bundle Size Concerns

```
CURRENT ARCHITECTURE:
apps/web/ (single Vite build)
├── 6 game modules (only 3 active, but all bundled?)
├── 40+ FTUE components
├── Parent dashboard (charts, visualizations)
├── Teacher dashboard (heatmaps, tables)
├── Admin panel
├── Auth flows
├── Framer Motion (animation library ~15KB gzipped)
├── Supabase client (~8KB gzipped)
├── i18n strings (6 languages × N keys)
└── All shared packages

ESTIMATED UNOPTIMIZED BUNDLE: 500KB-1MB+ (gzipped)
TARGET FOR MOBILE: <200KB initial, <400KB total
```

**Critical Actions Needed:**
1. Route-based code splitting (React.lazy + Suspense)
2. Module-level lazy loading (only load game engine when entering game)
3. i18n split by language (load only active language)
4. Dashboard components deferred (parent/teacher views load on demand)
5. Tree-shaking audit (ensure dead code elimination)

### Animation Performance

```
FRAMER MOTION USAGE:
├── AnimatePresence for page transitions
├── Motion components in game UI
├── Feedback animations (celebrations, consequence visualizations)
└── Dashboard charts

RISK ON LOW-END DEVICES:
├── 60fps target unreachable on Android Go / 2GB RAM devices
├── AnimatePresence initial={false} bug already caught (blank screen)
├── Multiple simultaneous animations may cause frame drops
├── CSS animations preferred over JS-driven animations for mobile
└── Will-change property may cause GPU memory issues on low-end
```

**Recommendation:** Implement `prefers-reduced-motion` support AND a "performance mode" that disables non-essential animations.

### Memory Pressure

```
SOURCES OF MEMORY CONSUMPTION:
├── React component tree (40+ contexts, 6 game modules)
├── IndexedDB stores (multiple databases open)
├── localStorage (FTUE state, auth tokens, sync queue)
├── TTS audio buffers
├── Image assets (emotion faces, game visuals)
├── Framer Motion animation state
└── Supabase realtime subscriptions (if any)

RISK: On 2GB RAM Android devices:
├── Background tabs may be killed
├── Service workers compete for memory
├── IndexedDB operations may stall
└── React re-renders with deep context trees may GC heavily
```

---

## 4. DEVICE READINESS SCORES

### Mobile Readiness Score: 5.2/10

| Dimension | Score | Blocker? |
|-----------|:-----:|:--------:|
| Touch interaction design | 8/10 | No |
| Offline functionality | 9/10 | No |
| Bundle optimization | 3/10 | YES |
| Animation performance | 4/10 | YES |
| Low-end device support | 2/10 | YES |
| TTS reliability | 6/10 | No |
| Battery efficiency | 3/10 | No |
| PWA completeness | 4/10 | No |

### Tablet Readiness Score: 6.5/10

| Dimension | Score | Notes |
|-----------|:-----:|-------|
| Layout adaptation | 6/10 | Responsive but not tablet-optimized layouts |
| Touch targets | 9/10 | Generous sizing |
| Split-view support | 3/10 | Not designed for iPad multitasking |
| Pencil/stylus | 2/10 | No stylus interactions for creative modules |
| Landscape mode | 4/10 | Likely portrait-focused design |

### Classroom Device Score: 5.8/10

| Dimension | Score | Notes |
|-----------|:-----:|-------|
| Shared device support | 4/10 | No fast-switch between student profiles |
| Kiosk mode readiness | 3/10 | No locked-down mode for school tablets |
| Network resilience | 9/10 | Offline-first handles school WiFi issues |
| MDM compatibility | 2/10 | Not tested with school MDM systems |
| Deployment simplicity | 7/10 | Web-based, no app store needed |

---

## 5. OPTIMIZATION ROADMAP

### Phase 1: Critical (0-2 months)

1. **Route-Based Code Splitting**
   ```typescript
   // Replace static imports with lazy loading
   const ThinkFeelGame = React.lazy(() => import('./components/game/think-feel'));
   const LogicDetectives = React.lazy(() => import('./components/game/logic-detectives'));
   const ParentDashboard = React.lazy(() => import('./components/dashboard/parent'));
   ```

2. **Performance Budget**
   - Initial JS: <150KB gzipped
   - First Contentful Paint: <2s on 4G
   - Time to Interactive: <4s on 4G
   - Largest Contentful Paint: <3s

3. **Animation Audit**
   - Replace JS animations with CSS transitions where possible
   - Implement `prefers-reduced-motion` media query
   - Add `will-change` only on animation start, remove on end

4. **i18n Optimization**
   - Split language files by module
   - Lazy-load non-active languages
   - Compress translation bundles

### Phase 2: Important (2-4 months)

5. **PWA Enhancement**
   - Service worker for asset caching
   - App manifest with proper icons
   - Install prompt for returning users
   - Background sync for SyncQueue

6. **Image Optimization**
   - WebP/AVIF format with PNG fallback
   - Responsive images (srcset) for different densities
   - Lazy loading for below-fold images
   - Sprite sheets for small icons

7. **React Performance**
   - React.memo on heavy components
   - useMemo/useCallback for expensive computations
   - Virtual scrolling for long lists (teacher dashboard)
   - State partitioning to prevent unnecessary re-renders

### Phase 3: Advanced (4-8 months)

8. **Low-End Device Strategy**
   - Device capability detection (RAM, CPU cores)
   - Automatic "lite mode" for <3GB RAM devices
   - Reduced animation, simplified visuals, deferred non-critical features
   - Testing on $100 Android devices

9. **Rendering Strategy**
   - Consider partial pre-rendering (static shell + dynamic content)
   - Edge-side rendering for SEO pages (marketing, auth)
   - Client-only rendering for game modules (correct current approach)

10. **Future: React Native Consideration**
    - Current architecture IS portable (pure engines, port-driven I/O)
    - Engines (packages/pedagogy, packages/content) require ZERO changes
    - Only UI layer and infrastructure adapters need rewrite
    - Estimated effort: 4-6 months for core gameplay, 8-12 months for full feature parity

---

## 6. CRITICAL MOBILE GAPS

### Gap 1: No Performance Monitoring
**Issue:** No real-user monitoring (RUM) for mobile performance  
**Impact:** Can't detect performance regressions, slow devices, or problem areas  
**Fix:** Add Vercel Analytics or similar lightweight RUM

### Gap 2: No Device Testing Matrix
**Issue:** No documented test devices or automated mobile testing  
**Impact:** Bugs discovered by users, not QA  
**Fix:** Define minimum device matrix:
- iOS: iPhone SE (2020), iPad 9th gen
- Android: Samsung A14 (low-end), Pixel 6a (mid), Samsung S24 (high)
- Tablet: iPad Air, Samsung Tab A8

### Gap 3: No Gesture System
**Issue:** Only tap and simple drag — no swipe navigation, pinch zoom, long-press  
**Impact:** Misses natural mobile interactions  
**Fix:** Add age-appropriate gestures:
- Ages 8+: Swipe between questions
- Ages 11+: Long-press for hints
- All ages: Pull-to-refresh for sync

### Gap 4: No Haptic Feedback
**Issue:** Zero tactile response to interactions  
**Impact:** Reduced engagement, especially for younger children  
**Fix:** Add subtle haptic on:
- Button tap (light)
- Correct choice (success pattern)
- Reflection gate activation (attention pattern)
- Session complete (celebration pattern)

### Gap 5: Portrait/Landscape Handling
**Issue:** No documented landscape support  
**Impact:** Tablet users may expect landscape; classroom projectors need it  
**Fix:** Design landscape layouts for:
- Game screens (content left, choices right)
- Teacher dashboard (full heatmap visibility)
- Lock portrait for ages 3-7 (cognitive simplicity)

---

## 7. REACT NATIVE MIGRATION READINESS

### Architecture Portability Assessment

| Layer | Portable? | Effort | Notes |
|-------|:---------:|:------:|-------|
| packages/pedagogy | ✅ 100% | 0 | Pure TS, no browser APIs |
| packages/content | ✅ 100% | 0 | Pure TS, no browser APIs |
| packages/config | ✅ 100% | 0 | Constants only |
| packages/shared (ports) | ✅ 100% | 0 | Interfaces only |
| packages/analytics | ✅ 95% | Low | May need adapter swap |
| Engine files (all modules) | ✅ 100% | 0 | Pure functions, tested |
| Storage adapters | ⚠️ Rewrite | Medium | AsyncStorage vs IndexedDB |
| Auth adapter | ⚠️ Rewrite | Medium | Supabase RN client |
| UI components | ❌ Full rewrite | High | React → React Native |
| TTS adapter | ⚠️ Rewrite | Medium | expo-speech vs Web Speech |
| Navigation | ❌ Full rewrite | Medium | React Router → React Navigation |

**Total Migration Readiness: 7/10** — The port-driven architecture makes this significantly easier than typical web→native migrations. Business logic is 100% reusable.

---

*Continue to: [Parent & Teacher Ecosystem Audit](INTELLIGENCE_REPORT_ECOSYSTEM.md)*
