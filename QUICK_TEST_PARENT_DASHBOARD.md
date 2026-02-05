# 🧪 QUICK TEST GUIDE — Parent Dashboard Profile Editing

**Date:** February 4, 2026  
**Time to Test:** ~5 minutes  
**Status:** Ready for Testing ✅

---

## 🎯 WHAT TO TEST

You reported these issues. Let's verify they're all fixed:

### ❌ BEFORE (Issues)
1. Unable to edit child profile
2. Language selection not working
3. Settings popup not mobile-friendly
4. Can't change dropdown values
5. Settings not persisting

### ✅ AFTER (Expected)
1. Edit button opens modal smoothly
2. Language changes apply immediately
3. Mobile-responsive bottom sheet
4. All controls are easy to use
5. Settings save and persist

---

## 📱 TEST FLOW (5 Minutes)

### Step 1: Open Parent Dashboard
```
1. Navigate to http://localhost:8080
2. Login as parent (if not already)
3. Go to Parent Dashboard
   (You should see your child's profile with avatar)
```

### Step 2: Test Profile Editing
```
1. Click the "Edit" button (⚙️ gear icon next to child name)
   OR click Settings icon in header
   
Expected: Modal opens smoothly
✅ Check: Modal appears
✅ Check: Shows "Profile" and "Settings" tabs
```

### Step 3: Test Profile Tab
```
1. In "Profile" tab:
   - Change child name (type new name)
   - Click different avatar
   - Change age (click different number)

Expected: 
✅ Name input accepts text
✅ Avatars highlight when selected
✅ Age buttons toggle properly
✅ Large touch targets (easy to tap)
```

### Step 4: Test Settings Tab
```
1. Click "Settings" tab

2. Change Language:
   - Click "ES" (Spanish) or "HI" (Hindi)
   Expected: Button highlights

3. Change Time Limit:
   - Click "45 min"
   Expected: Button highlights

4. Change Difficulty:
   - Click "hard"
   Expected: Button highlights

5. Toggle Categories:
   - Click "Think & Feel" to toggle off
   - Click again to toggle on
   Expected: Checkmark appears/disappears

✅ All controls respond to clicks
✅ All buttons are large and easy to tap
✅ No scrolling issues on mobile
```

### Step 5: Save Changes
```
1. Click "Save Changes" button at bottom

Expected:
✅ Modal closes
✅ Success toast appears (green, top-right)
✅ Dashboard updates immediately
✅ If you changed language, UI switches language NOW
```

### Step 6: Verify Persistence
```
1. Refresh the page (F5)
2. Click "Edit" again

Expected:
✅ All your changes are still there
✅ Name, avatar, age are correct
✅ Settings tab shows your selections
```

### Step 7: Test Language Sync (CRITICAL)
```
1. In Settings tab, change language to Spanish (ES)
2. Save changes
3. Observe dashboard UI

Expected:
✅ UI switches to Spanish immediately
✅ No page reload needed
✅ All text is now in Spanish

4. Go to a game (Think & Feel)
Expected:
✅ Game is also in Spanish

5. Come back to Parent Dashboard
Expected:
✅ Still in Spanish
```

---

## 📱 MOBILE TESTING

### If You Have a Real Mobile Device:
```
1. Open on phone: http://<your-ip>:8080
2. Login as parent
3. Go to Parent Dashboard
4. Click "Edit"

Expected:
✅ Modal slides up from bottom (bottom sheet)
✅ Covers most of screen
✅ Easy to scroll
✅ "Save" button always visible at bottom
✅ Can dismiss by swiping down or tapping backdrop
```

### If Testing on Desktop:
```
1. Open Chrome DevTools (F12)
2. Click "Toggle Device Toolbar" (Ctrl+Shift+M)
3. Select "iPhone 12 Pro" or "Pixel 5"
4. Follow mobile testing steps above

Expected:
✅ Same mobile experience as real device
✅ Bottom sheet appears correctly
✅ Touch targets are large (min 48px)
```

---

## ❓ TROUBLESHOOTING

### Modal Doesn't Open?
- Check browser console (F12) for errors
- Try clicking the gear icon next to child name
- Try refreshing the page

### Can't Select Options?
- Make sure you're clicking on the buttons, not the labels
- Try clicking in the center of the button
- Check if buttons highlight on hover

### Language Doesn't Change?
- Make sure you clicked "Save Changes"
- Check if success toast appeared
- Try refreshing the page
- Check browser console for errors

### Settings Don't Persist?
- Make sure you clicked "Save Changes" (not Cancel)
- Check if success toast appeared ("Profile Updated")
- Wait a few seconds, then refresh
- Check browser console for errors

---

## 🎉 SUCCESS CRITERIA

You'll know it's working when:

✅ **Edit opens smoothly** — Modal appears in < 0.5 seconds  
✅ **All controls work** — Can change name, avatar, age, settings  
✅ **Large touch targets** — Easy to tap on mobile  
✅ **Language syncs** — UI switches language immediately after save  
✅ **Settings persist** — Refresh page and settings are still there  
✅ **Mobile-friendly** — Bottom sheet on mobile, no scrolling issues  
✅ **Visual feedback** — Success toast appears after save  

---

## 📸 SCREENSHOT CHECKLIST

Take screenshots of:
1. ✅ Modal open showing Profile tab
2. ✅ Modal showing Settings tab
3. ✅ Success toast after saving
4. ✅ Dashboard with updated profile
5. ✅ Mobile view (bottom sheet)

Share if you see any issues!

---

## 🐛 REPORT ISSUES

If something doesn't work:

**Format:**
```
Issue: [Brief description]
Steps to reproduce:
1. ...
2. ...
Expected: ...
Actual: ...
Browser: Chrome/Firefox/Safari
Device: Desktop/Mobile
Screenshot: [if applicable]
```

---

**Happy Testing! 🎉**

The implementation is complete and ready for your review.
Let me know if you encounter any issues!
