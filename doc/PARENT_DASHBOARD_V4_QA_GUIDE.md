# 🧪 Parent Dashboard V4 QA Guide

**Version:** 4.0 (Mobile-First Redesign)
**Date:** Feb 5, 2026

---

## 🏗️ What We Changed
1. **Clean Architecture**: Profile ID is now consistent across all games (`pequemente_current_profile_id`).
2. **Review Real Data**: Removed all "Level 5 Explorer" and fake data.
3. **New UI Components**:
   - **Child Story Bubbles**: Top bar for child switching (Instagram-style).
   - **Progress Rings**: Visual rings for pillars instead of text %.
   - **Contextual Conversation**: Pills embedded in session cards.
   - **Sticky Bottom Nav**: Persistent navigation.

---

## 📋 Manual Verification Steps

### 1. Zero State (New User)
1. Delete `pequemente_*` keys from Application > Local Storage.
2. Reload page.
3. Complete FTUE (Create a child named "Test Kid").
4. **Verify**: `pequemente_current_profile_id` is set in Local Storage.
5. Go to Parent Dashboard.
6. **Verify**:
   - "Recent Activity" says "No activity yet today".
   - "Growth Areas" rings are empty (0%).
   - No fake "Level 5" badges.

### 2. Game Session Tracking
1. Go to Home.
2. Play **Tower of Hanoi** (Win 1 game).
3. Go to Parent Dashboard.
4. **Verify**:
   - Recent Activity shows "Tower of Hanoi".
   - Conversation Pill appears: "How did you figure out which ring to move first?".
   - Child bubble for "Test Kid" shows active ring (colored border).

### 3. Profile Switching
1. Create a second child profile (via Settings > Add Child, or just simulate multiple childs if easier).
2. Switch child in Dashboard using top bubbles.
3. **Verify**:
   - Recent activity list updates.
   - Focus mode cards update.
   - Growth Rings update.

### 4. Conversation Pills
1. Expand "Recent Activity".
2. Find the Tower of Hanoi card.
3. Click "Ask Now" on the conversation pill.
4. **Verify**: It transforms to "Great conversation starter!" (Green check).

### 5. Mobile Layout
1. Open DevTools > Device Toolbar (mobile view).
2. **Verify**:
   - Child bubbles scroll horizontally.
   - Bottom nav is sticky at bottom.
   - Layout is single column.

---

## 🐞 Troubleshooting
**Issue: "No activity" after playing.**
- Check `console.log` for `[UnifiedSessionService] Saved session`.
- Ensure `profileId` in log matches the one in `ChildStoryBubbles`.

**Issue: Rings are all 0%.**
- Only completed sessions count.
- Check if Pillars map correctly in `SkillMappingService`.

**Issue: Profile ID Mismatch.**
- Open Application > Local Storage.
- Check `pequemente_current_profile_id`.
- Ensure games use `getCurrentProfileId()`.

---
**Enjoy the new V4 Dashboard! 🚀**
